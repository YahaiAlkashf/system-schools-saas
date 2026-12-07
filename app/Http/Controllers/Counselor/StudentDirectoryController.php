<?php

namespace App\Http\Controllers\Counselor;

use App\Http\Controllers\Controller;
use App\Models\Student;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StudentDirectoryController extends Controller
{
    public function index(Request $request): Response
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
                'health_status',
                'transport_type',
                'nationality',
                'address',
            ]);

        return Inertia::render('Counselor/Students', [
            'students' => $students,
        ]);
    }
}
