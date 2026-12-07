<?php

namespace App\Http\Controllers\VicePrincipal;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StaffDirectoryController extends Controller
{
    public function teachers(Request $request): Response
    {
        $schoolId = $request->user()->school_id;

        $teachers = User::query()
            ->with('teacher')
            ->where('school_id', $schoolId)
            ->where('role', UserRole::TEACHER->value)
            ->orderBy('name')
            ->get()
            ->map(fn (User $u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'phone' => $u->phone ?? '',
                'subject' => $u->teacher?->subject ?? '',
                'specialty' => $u->teacher?->specialty ?? '',
                'rank_level' => $u->teacher?->rank_level ?? '',
                'weekly_quota' => (int) ($u->teacher?->weekly_quota ?? 24),
                'job_number' => $u->teacher?->job_number ?? '',
                'national_id' => $u->teacher?->national_id ?? '',
            ])
            ->values();

        return Inertia::render('VicePrincipal/Teachers', [
            'teachers' => $teachers,
        ]);
    }

    public function students(Request $request): Response
    {
        $schoolId = $request->user()->school_id;

        $students = Student::query()
            ->where('school_id', $schoolId)
            ->orderBy('classroom')
            ->orderBy('name')
            ->get()
            ->map(fn (Student $s) => [
                'id' => $s->id,
                'name' => $s->name,
                'national_id' => $s->national_id ?? '',
                'grade' => $s->grade ?? '',
                'classroom' => $s->classroom ?? '',
                'guardian_name' => $s->guardian_name ?? '',
                'parent_phone' => $s->parent_phone ?? '',
                'emergency_phone' => $s->emergency_phone ?? '',
                'health_status' => $s->health_status ?? '',
                'transport_type' => $s->transport_type ?? '',
            ])
            ->values();

        return Inertia::render('VicePrincipal/Students', [
            'students' => $students,
        ]);
    }
}
