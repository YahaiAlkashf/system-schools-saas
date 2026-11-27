<?php

namespace App\Http\Controllers\Principal;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Counselor;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CounselorController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        if (! $request->wantsJson()) {
            return Inertia::render('Principal/SchoolStaff/Counselors');
        }

        $schoolId = $request->user()->school_id;

        $query = User::query()
            ->where('school_id', $schoolId)
            ->where('role', UserRole::COUNSELOR->value);

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        $total = User::where('school_id', $schoolId)
            ->where('role', UserRole::COUNSELOR->value)
            ->count();

        $items = $query->latest()->get()->map(fn (User $u) => [
            'id' => $u->id,
            'initial' => mb_substr(preg_replace('/^(أ\.|د\.|م\.)\s*/u', '', $u->name), 0, 1, 'UTF-8') ?: 'م',
            'name' => $u->name,
            'title' => 'مرشد طلابي',
            'email' => $u->email,
            'phone' => $u->phone ?: '—',
        ]);

        return response()->json([
            'items' => $items,
            'total' => $total,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $schoolId = $request->user()->school_id;

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:25'],
            'password' => ['required', 'string', 'min:6'],
        ], [
            'name.required' => 'اسم المرشد الطلابي مطلوب.',
            'email.required' => 'البريد الإلكتروني مطلوب.',
            'email.unique' => 'البريد الإلكتروني مسجل مسبقاً.',
            'password.required' => 'كلمة المرور مطلوبة.',
            'password.min' => 'كلمة المرور يجب ألا تقل عن 6 خانات.',
        ]);

        $user = DB::transaction(function () use ($validated, $schoolId) {
            $user = User::create([
                'school_id' => $schoolId,
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'password' => Hash::make($validated['password']),
                'role' => UserRole::COUNSELOR,
            ]);

            Counselor::create([
                'user_id' => $user->id,
                'school_id' => $schoolId,
            ]);

            return $user;
        });

        return response()->json([
            'message' => 'تم إضافة المرشد الطلابي بنجاح.',
            'item' => $user,
        ], 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        if ($user->school_id !== $request->user()->school_id || ! $user->isCounselor()) {
            abort(403, 'غير مصرح لك بتعديل هذا الحساب.');
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'max:25'],
            'password' => ['nullable', 'string', 'min:6'],
        ], [
            'name.required' => 'اسم المرشد الطلابي مطلوب.',
            'email.required' => 'البريد الإلكتروني مطلوب.',
            'email.unique' => 'البريد الإلكتروني مسجل لمستخدم آخر.',
            'password.min' => 'كلمة المرور يجب ألا تقل عن 6 خانات.',
        ]);

        $data = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
        ];

        if (! empty($validated['password'])) {
            $data['password'] = Hash::make($validated['password']);
        }

        $user->update($data);

        return response()->json([
            'message' => 'تم تحديث بيانات المرشد الطلابي بنجاح.',
            'item' => $user,
        ]);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        if ($user->school_id !== $request->user()->school_id || ! $user->isCounselor()) {
            abort(403, 'غير مصرح لك بحذف هذا الحساب.');
        }

        DB::transaction(function () use ($user) {
            $user->counselor()?->delete();
            $user->delete();
        });

        return response()->json([
            'message' => 'تم حذف حساب المرشد الطلابي بنجاح.',
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $users = User::where('school_id', $request->user()->school_id)
            ->where('role', UserRole::COUNSELOR->value)
            ->latest()
            ->get();

        return response()->stream(function () use ($users) {
            $handle = fopen('php://output', 'w');
            fwrite($handle, "\xEF\xBB\xBF");
            fputcsv($handle, ['الاسم', 'البريد الإلكتروني', 'رقم الجوال', 'تاريخ الإضافة']);
            foreach ($users as $u) {
                fputcsv($handle, [$u->name, $u->email, $u->phone ?? '—', $u->created_at?->format('Y-m-d') ?? '']);
            }
            fclose($handle);
        }, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="counselors_' . date('Y-m-d') . '.csv"',
        ]);
    }
}
