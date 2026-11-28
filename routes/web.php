<?php

use App\Http\Controllers\Principal\AdminStaffController;
use App\Http\Controllers\Principal\AssignmentRecordController;
use App\Http\Controllers\Principal\CircularController;
use App\Http\Controllers\Principal\CommitteeRecordController;
use App\Http\Controllers\Principal\CounselorController;
use App\Http\Controllers\Principal\OperationalPlanController;
use App\Http\Controllers\Principal\StudentController;
use App\Http\Controllers\Principal\TeacherController;
use App\Http\Controllers\Principal\VicePrincipalController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SuperAdmin\DashboardController;
use App\Http\Controllers\SuperAdmin\SchoolController;
use App\Http\Controllers\SuperAdmin\SchoolStudentController;
use App\Http\Controllers\SuperAdmin\SchoolUserController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function () {
    if (auth()->user()?->isSuperAdmin()) {
        return redirect()->route('super-admin.dashboard');
    }

    if (auth()->user()?->isPrincipal()) {
        return redirect()->route('principal.dashboard');
    }

    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::middleware(['auth', 'super_admin'])->prefix('super-admin')->name('super-admin.')->group(function () {
    // Dashboard & Live Axios Data
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/dashboard/data', [DashboardController::class, 'data'])->name('dashboard.data');
    Route::get('/api/dashboard-data', [DashboardController::class, 'data'])->name('api.dashboard-data');

    // Schools Export (Excel/CSV)
    Route::get('/schools/export', [SchoolController::class, 'export'])->name('schools.export');

    // Schools Management (supports both Inertia and Axios JSON)
    Route::get('/schools', [SchoolController::class, 'index'])->name('schools');
    Route::post('/schools', [SchoolController::class, 'store'])->name('schools.store');
    Route::get('/schools/{school}', [SchoolController::class, 'show'])->name('schools.show');
    Route::put('/schools/{school}', [SchoolController::class, 'update'])->name('schools.update');
    Route::delete('/schools/{school}', [SchoolController::class, 'destroy'])->name('schools.destroy');
    Route::patch('/schools/{school}/toggle-status', [SchoolController::class, 'toggleStatus'])->name('schools.toggle-status');

    // School Users Management (supports both Inertia and Axios JSON)
    Route::get('/schools/{school}/users/export', [SchoolUserController::class, 'export'])->name('schools.users.export');
    Route::get('/schools/{school}/users', [SchoolUserController::class, 'index'])->name('schools.users');
    Route::post('/schools/{school}/users', [SchoolUserController::class, 'store'])->name('schools.users.store');
    Route::get('/users', [SchoolUserController::class, 'index'])->name('users');
    Route::post('/users', [SchoolUserController::class, 'store'])->name('users.store');
    Route::put('/users/{user}', [SchoolUserController::class, 'update'])->name('users.update');
    Route::delete('/users/{user}', [SchoolUserController::class, 'destroy'])->name('users.destroy');

    // School Students Management (Data only - no user account)
    Route::get('/schools/{school}/students/export', [SchoolStudentController::class, 'export'])->name('schools.students.export');
    Route::get('/schools/{school}/students', [SchoolStudentController::class, 'index'])->name('schools.students');
    Route::post('/schools/{school}/students', [SchoolStudentController::class, 'store'])->name('schools.students.store');
    Route::put('/students/{student}', [SchoolStudentController::class, 'update'])->name('students.update');
    Route::delete('/students/{student}', [SchoolStudentController::class, 'destroy'])->name('students.destroy');
});

// Principal Dashboard
Route::middleware(['auth', 'principal'])->prefix('principal')->name('principal.')->group(function () {
    Route::get('/dashboard', fn () => Inertia::render('Principal/Dashboard'))->name('dashboard');

    // Task Assignments (توزيع المهام والتكاليف - Inertia + Axios JSON)
    Route::get('/task-assignments/staff', [AssignmentRecordController::class, 'staffOptions'])->name('task-assignments.staff');
    Route::get('/task-assignments', [AssignmentRecordController::class, 'index'])->name('task-assignments');
    Route::post('/task-assignments', [AssignmentRecordController::class, 'store'])->name('task-assignments.store');
    Route::get('/task-assignments/{assignmentRecord}', [AssignmentRecordController::class, 'show'])->name('task-assignments.show');
    Route::put('/task-assignments/{assignmentRecord}', [AssignmentRecordController::class, 'update'])->name('task-assignments.update');
    Route::delete('/task-assignments/{assignmentRecord}', [AssignmentRecordController::class, 'destroy'])->name('task-assignments.destroy');

    // Planning & Governance (التخطيط والحوكمة)
    Route::prefix('planning-governance')->name('planning-governance.')->group(function () {
        // Operational Plan (الخطة التشغيلية - Inertia + Axios JSON)
        Route::get('/operational-plan/defaults', [OperationalPlanController::class, 'defaults'])->name('operational-plan.defaults');
        Route::get('/operational-plan/staff', [OperationalPlanController::class, 'staffOptions'])->name('operational-plan.staff');
        Route::get('/operational-plan', [OperationalPlanController::class, 'index'])->name('operational-plan');
        Route::post('/operational-plan', [OperationalPlanController::class, 'store'])->name('operational-plan.store');
        Route::get('/operational-plan/{operationalPlan}', [OperationalPlanController::class, 'show'])->name('operational-plan.show');
        Route::put('/operational-plan/{operationalPlan}', [OperationalPlanController::class, 'update'])->name('operational-plan.update');
        Route::delete('/operational-plan/{operationalPlan}', [OperationalPlanController::class, 'destroy'])->name('operational-plan.destroy');

        // Councils & Committees (المجالس واللجان - Inertia + Axios JSON)
        Route::get('/councils-committees/staff', [CommitteeRecordController::class, 'staffOptions'])->name('councils-committees.staff');
        Route::get('/councils-committees', [CommitteeRecordController::class, 'index'])->name('councils-committees');
        Route::post('/councils-committees', [CommitteeRecordController::class, 'store'])->name('councils-committees.store');
        Route::get('/councils-committees/{committeeRecord}', [CommitteeRecordController::class, 'show'])->name('councils-committees.show');
        Route::put('/councils-committees/{committeeRecord}', [CommitteeRecordController::class, 'update'])->name('councils-committees.update');
        Route::delete('/councils-committees/{committeeRecord}', [CommitteeRecordController::class, 'destroy'])->name('councils-committees.destroy');

        // Circulars & Regulations (التعاميم واللوائح - Inertia + Axios JSON + File Storage)
        Route::get('/circulars-regulations/attachments/{attachment}/download', [CircularController::class, 'downloadAttachment'])->name('circulars-regulations.attachments.download');
        Route::get('/circulars-regulations', [CircularController::class, 'index'])->name('circulars-regulations');
        Route::post('/circulars-regulations', [CircularController::class, 'store'])->name('circulars-regulations.store');
        Route::put('/circulars-regulations/{circular}', [CircularController::class, 'update'])->name('circulars-regulations.update');
        Route::delete('/circulars-regulations/{circular}', [CircularController::class, 'destroy'])->name('circulars-regulations.destroy');
    });

    Route::prefix('staff')->name('staff.')->group(function () {
        // Vice Principals (الوكلاء)
        Route::get('/vice-principals/export', [VicePrincipalController::class, 'export'])->name('vice-principals.export');
        Route::get('/vice-principals', [VicePrincipalController::class, 'index'])->name('vice-principals');
        Route::post('/vice-principals', [VicePrincipalController::class, 'store'])->name('vice-principals.store');
        Route::put('/vice-principals/{user}', [VicePrincipalController::class, 'update'])->name('vice-principals.update');
        Route::delete('/vice-principals/{user}', [VicePrincipalController::class, 'destroy'])->name('vice-principals.destroy');

        // Counselors (المرشدون الطلابيون)
        Route::get('/counselors/export', [CounselorController::class, 'export'])->name('counselors.export');
        Route::get('/counselors', [CounselorController::class, 'index'])->name('counselors');
        Route::post('/counselors', [CounselorController::class, 'store'])->name('counselors.store');
        Route::put('/counselors/{user}', [CounselorController::class, 'update'])->name('counselors.update');
        Route::delete('/counselors/{user}', [CounselorController::class, 'destroy'])->name('counselors.destroy');

        // Admin Staff (الإداريون)
        Route::get('/admin-staff/export', [AdminStaffController::class, 'export'])->name('admin-staff.export');
        Route::get('/admin-staff', [AdminStaffController::class, 'index'])->name('admin-staff');
        Route::post('/admin-staff', [AdminStaffController::class, 'store'])->name('admin-staff.store');
        Route::put('/admin-staff/{user}', [AdminStaffController::class, 'update'])->name('admin-staff.update');
        Route::delete('/admin-staff/{user}', [AdminStaffController::class, 'destroy'])->name('admin-staff.destroy');

        // Teachers (المعلمون)
        Route::get('/teachers/export', [TeacherController::class, 'export'])->name('teachers.export');
        Route::get('/teachers', [TeacherController::class, 'index'])->name('teachers');
        Route::post('/teachers', [TeacherController::class, 'store'])->name('teachers.store');
        Route::put('/teachers/{user}', [TeacherController::class, 'update'])->name('teachers.update');
        Route::delete('/teachers/{user}', [TeacherController::class, 'destroy'])->name('teachers.destroy');

        // Students (الطلاب - بيانات فقط)
        Route::get('/students/export', [StudentController::class, 'export'])->name('students.export');
        Route::get('/students', [StudentController::class, 'index'])->name('students');
        Route::post('/students', [StudentController::class, 'store'])->name('students.store');
        Route::put('/students/{student}', [StudentController::class, 'update'])->name('students.update');
        Route::delete('/students/{student}', [StudentController::class, 'destroy'])->name('students.destroy');
    });
});

require __DIR__.'/auth.php';
