<?php

namespace App\Http\Controllers\AdminStaff;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DirectoryController extends Controller
{
    public function staff(Request $request): Response
    {
        $schoolId = $request->user()->school_id;

        $staff = User::query()
            ->where('school_id', $schoolId)
            ->whereIn('role', [
                UserRole::PRINCIPAL->value,
                UserRole::VICE_PRINCIPAL->value,
                UserRole::COUNSELOR->value,
                UserRole::TEACHER->value,
                UserRole::ADMIN_STAFF->value,
            ])
            ->with([
                'teacher:id,user_id,subject,national_id,job_number',
                'administrativeStaff:id,user_id,job_title,job_number,department',
                'counselor:id,user_id,specialty,job_number',
            ])
            ->orderBy('name')
            ->get(['id', 'name', 'email', 'phone', 'role'])
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'phone' => $u->phone ?? '',
                'role' => $u->role instanceof UserRole ? $u->role->value : (string) $u->role,
                'role_label' => $u->role instanceof UserRole ? $u->role->label() : (string) $u->role,
                'specialty' => $u->teacher?->subject
                    ?? $u->administrativeStaff?->job_title
                    ?? $u->counselor?->specialty
                    ?? '',
                'job_number' => $u->teacher?->job_number
                    ?? $u->administrativeStaff?->job_number
                    ?? $u->counselor?->job_number
                    ?? '',
            ]);

        return Inertia::render('AdminStaff/StaffDirectory', [
            'staff' => $staff,
        ]);
    }

    public function students(Request $request): Response
    {
        $schoolId = $request->user()->school_id;

        $students = Student::query()
            ->where('school_id', $schoolId)
            ->orderBy('grade')
            ->orderBy('classroom')
            ->orderBy('name')
            ->get([
                'id',
                'name',
                'national_id',
                'grade',
                'classroom',
                'guardian_name',
                'parent_phone',
                'emergency_phone',
                'nationality',
                'transport_type',
            ]);

        return Inertia::render('AdminStaff/StudentsDirectory', [
            'students' => $students,
        ]);
    }
}
