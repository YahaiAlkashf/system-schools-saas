<?php

use App\Http\Controllers\Principal\AcademicCalendarController;
use App\Http\Controllers\Principal\AdminStaffController;
use App\Http\Controllers\Principal\ApprovalController as PrincipalApprovalController;
use App\Http\Controllers\Principal\ArchiveController as PrincipalArchiveController;
use App\Http\Controllers\Principal\AssignmentRecordController;
use App\Http\Controllers\Principal\CircularController;
use App\Http\Controllers\Principal\ClassroomController;
use App\Http\Controllers\Principal\CommitteeRecordController;
use App\Http\Controllers\Principal\CounselorController;
use App\Http\Controllers\Principal\CustomFormTemplateController;
use App\Http\Controllers\Principal\DashboardController as PrincipalDashboardController;
use App\Http\Controllers\Principal\IhsanController;
use App\Http\Controllers\Principal\OperationalPlanController;
use App\Http\Controllers\Principal\SchoolFormRecordController;
use App\Http\Controllers\Principal\SettingsController;
use App\Http\Controllers\Principal\StudentController;
use App\Http\Controllers\Principal\TeacherController;
use App\Http\Controllers\Principal\TimetableController;
use App\Http\Controllers\Principal\VicePrincipalController;
use App\Http\Controllers\Principal\WaitingAssignmentController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Public\DocumentVerificationController;
use App\Http\Controllers\Public\SignatureLinkController;
use App\Http\Controllers\SuperAdmin\DashboardController;
use App\Http\Controllers\SuperAdmin\SchoolController;
use App\Http\Controllers\SuperAdmin\SchoolStudentController;
use App\Http\Controllers\SuperAdmin\SchoolUserController;
use App\Http\Controllers\SuperAdmin\SubscriptionController;
use App\Http\Controllers\SuperAdmin\TrialSchoolController;
use App\Http\Controllers\VicePrincipal\ApprovalController as VicePrincipalApprovalController;
use App\Http\Controllers\VicePrincipal\ArchiveController as VicePrincipalArchiveController;
use App\Http\Controllers\VicePrincipal\DashboardController as VicePrincipalDashboardController;
use App\Http\Controllers\VicePrincipal\FormRecordController as VicePrincipalFormRecordController;
use App\Http\Controllers\VicePrincipal\TimetableController as VicePrincipalTimetableController;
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

// Public Read-Only Ihsan Transparency Board (لوحة الشفافية العامة لمنصة إحسان - للاطلاع فقط)
Route::get('/ihsan/{publicToken}', [IhsanController::class, 'publicBoard'])->name('ihsan.public-board');

// External signature link (رابط التوقيع الخارجي - بدون تسجيل دخول، ويشاركه الوكيل بنفسه)
Route::get('/sign/{token}', [SignatureLinkController::class, 'show'])->name('signature-links.show');
Route::post('/sign/{token}', [SignatureLinkController::class, 'sign'])->middleware('throttle:20,1')->name('signature-links.sign');

// Verification page behind the printed QR code (صفحة التحقق من صحة المستند)
Route::get('/verify/{token}', [DocumentVerificationController::class, 'show'])->name('documents.verify');

Route::get('/dashboard', function () {
    if (auth()->user()?->isSuperAdmin()) {
        return redirect()->route('super-admin.dashboard');
    }

    if (auth()->user()?->isPrincipal()) {
        return redirect()->route('principal.dashboard');
    }

    if (auth()->user()?->isVicePrincipal()) {
        return redirect()->route('vice-principal.dashboard');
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

    // Subscriptions Management (إدارة الاشتراكات السنوية)
    Route::prefix('subscriptions')->name('subscriptions.')->group(function () {
        Route::get('/', [SubscriptionController::class, 'index'])->name('index');
        Route::put('/default-price', [SubscriptionController::class, 'updateDefaultPrice'])->name('default-price');
        Route::put('/{school}', [SubscriptionController::class, 'updateSchool'])->name('update');
        Route::post('/{school}/renew', [SubscriptionController::class, 'renewYear'])->name('renew');
        Route::patch('/{school}/toggle', [SubscriptionController::class, 'toggle'])->name('toggle');
    });

    // Trial / Demo Schools Management (إدارة الحسابات التجريبية)
    Route::prefix('trials')->name('trials.')->group(function () {
        Route::get('/', [TrialSchoolController::class, 'index'])->name('index');
        Route::post('/', [TrialSchoolController::class, 'store'])->name('store');
        Route::put('/{school}/extend', [TrialSchoolController::class, 'extend'])->name('extend');
        Route::post('/{school}/convert', [TrialSchoolController::class, 'convertToPaid'])->name('convert');
        Route::delete('/{school}', [TrialSchoolController::class, 'destroy'])->name('destroy');
    });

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
    Route::get('/dashboard', [PrincipalDashboardController::class, 'index'])->name('dashboard');

    // Principal Settings (إعدادات الختم المدرسي والتوقيع اليدوي)
    Route::prefix('settings')->name('settings.')->group(function () {
        Route::get('/', [SettingsController::class, 'index'])->name('index');
        Route::put('/header', [SettingsController::class, 'updateHeader'])->name('header.update');
        Route::get('/stamp', [SettingsController::class, 'showStamp'])->name('stamp');
        Route::post('/stamp', [SettingsController::class, 'uploadStamp'])->name('stamp.upload');
        Route::delete('/stamp', [SettingsController::class, 'deleteStamp'])->name('stamp.delete');
        Route::post('/signature', [SettingsController::class, 'updateSignature'])->name('signature.update');
        Route::delete('/signature', [SettingsController::class, 'deleteSignature'])->name('signature.delete');
    });

    // Academic Calendar (التقويم الدراسي والمزامنة من fawazhs.sa)
    Route::prefix('calendar')->name('calendar.')->group(function () {
        Route::get('/', [AcademicCalendarController::class, 'index'])->name('index');
        Route::get('/summary', [AcademicCalendarController::class, 'summary'])->name('summary');
        Route::post('/sync', [AcademicCalendarController::class, 'sync'])->name('sync');
        Route::put('/region', [AcademicCalendarController::class, 'updateRegion'])->name('region');
        Route::post('/events', [AcademicCalendarController::class, 'storeEvent'])->name('events.store');
        Route::delete('/events/{event}', [AcademicCalendarController::class, 'destroyEvent'])->name('events.destroy');
    });

    // Interactive School Timetable & Smart Waiting System (الجدول المدرسي التفاعلي وحصص الانتظار)
    Route::prefix('timetable')->name('timetable.')->group(function () {
        Route::get('/', [TimetableController::class, 'index'])->name('index');
        Route::post('/entries', [TimetableController::class, 'saveEntry'])->name('entries.save');
        Route::delete('/entries/{entry}', [TimetableController::class, 'deleteEntry'])->name('entries.destroy');

        Route::post('/classrooms/sync-from-students', [ClassroomController::class, 'syncFromStudents'])->name('classrooms.sync');
        Route::post('/classrooms', [ClassroomController::class, 'store'])->name('classrooms.store');
        Route::delete('/classrooms/{classroom}', [ClassroomController::class, 'destroy'])->name('classrooms.destroy');

        Route::get('/waiting/suggestions', [WaitingAssignmentController::class, 'suggestions'])->name('waiting.suggestions');
        Route::post('/waiting', [WaitingAssignmentController::class, 'store'])->name('waiting.store');
        Route::delete('/waiting/{waiting}', [WaitingAssignmentController::class, 'destroy'])->name('waiting.destroy');
    });

    // Approval Cycle (معاملات الاعتماد: اعتماد أو إعادة أو إغلاق أو إحالة لإدارة التعليم)
    Route::prefix('approvals')->name('approvals.')->group(function () {
        Route::get('/', [PrincipalApprovalController::class, 'index'])->name('index');
        Route::post('/{schoolFormRecord}/approve', [PrincipalApprovalController::class, 'approve'])->name('approve');
        Route::post('/{schoolFormRecord}/return', [PrincipalApprovalController::class, 'return'])->name('return');
        Route::post('/{schoolFormRecord}/close', [PrincipalApprovalController::class, 'close'])->name('close');
        Route::post('/{schoolFormRecord}/refer', [PrincipalApprovalController::class, 'refer'])->name('refer');
        Route::post('/{schoolFormRecord}/archive', [PrincipalApprovalController::class, 'archive'])->name('records.archive');
    });

    // Archive and printing (الأرشيف والطباعة الرسمية)
    Route::get('/archive', [PrincipalArchiveController::class, 'index'])->name('archive');
    Route::get('/documents/{schoolFormRecord}/print', [PrincipalArchiveController::class, 'printDocument'])->name('documents.print');

    // School Ihsan Solidarity Platform (منصة إحسان المدرسية)
    Route::prefix('ihsan')->name('ihsan.')->group(function () {
        Route::get('/', [IhsanController::class, 'index'])->name('index');
        Route::post('/campaigns', [IhsanController::class, 'storeCampaign'])->name('campaigns.store');
        Route::put('/campaigns/{campaign}', [IhsanController::class, 'updateCampaign'])->name('campaigns.update');
        Route::delete('/campaigns/{campaign}', [IhsanController::class, 'destroyCampaign'])->name('campaigns.destroy');
        Route::post('/donations', [IhsanController::class, 'storeDonation'])->name('donations.store');
        Route::delete('/donations/{donation}', [IhsanController::class, 'destroyDonation'])->name('donations.destroy');
        Route::get('/campaigns/{campaign}/export', [IhsanController::class, 'exportLedger'])->name('campaigns.export');
    });

    // Task Assignments (توزيع المهام والتكاليف - Inertia + Axios JSON)
    Route::get('/task-assignments/staff', [AssignmentRecordController::class, 'staffOptions'])->name('task-assignments.staff');
    Route::get('/task-assignments', [AssignmentRecordController::class, 'index'])->name('task-assignments');
    Route::post('/task-assignments', [AssignmentRecordController::class, 'store'])->name('task-assignments.store');
    Route::get('/task-assignments/{assignmentRecord}', [AssignmentRecordController::class, 'show'])->name('task-assignments.show');
    Route::put('/task-assignments/{assignmentRecord}', [AssignmentRecordController::class, 'update'])->name('task-assignments.update');
    Route::delete('/task-assignments/{assignmentRecord}', [AssignmentRecordController::class, 'destroy'])->name('task-assignments.destroy');

    // Unified School Forms Engine API (محرك الاستمارات والنماذج المدرسية - Axios JSON)
    Route::prefix('forms')->name('forms.')->group(function () {
        Route::get('/people', [SchoolFormRecordController::class, 'peopleOptions'])->name('people');
        Route::get('/records', [SchoolFormRecordController::class, 'index'])->name('records.index');
        Route::post('/records', [SchoolFormRecordController::class, 'store'])->name('records.store');
        Route::get('/records/{schoolFormRecord}', [SchoolFormRecordController::class, 'show'])->name('records.show');
        Route::put('/records/{schoolFormRecord}', [SchoolFormRecordController::class, 'update'])->name('records.update');
        Route::delete('/records/{schoolFormRecord}', [SchoolFormRecordController::class, 'destroy'])->name('records.destroy');
    });

    // Custom Form Templates Builder (إدارة وإنشاء المسودات المخصصة للمدرسة)
    Route::prefix('custom-forms')->name('custom-forms.')->group(function () {
        Route::get('/', [CustomFormTemplateController::class, 'index'])->name('index');
        Route::post('/templates', [CustomFormTemplateController::class, 'store'])->name('templates.store');
        Route::put('/templates/{customFormTemplate}', [CustomFormTemplateController::class, 'update'])->name('templates.update');
        Route::delete('/templates/{customFormTemplate}', [CustomFormTemplateController::class, 'destroy'])->name('templates.destroy');
    });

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

        // Meetings & Self-Evaluation (محاضر الاجتماعات والتقويم الذاتي - 5 Forms)
        Route::get('/meetings-quality', fn () => Inertia::render('Principal/PlanningGovernance/MeetingsQuality'))->name('meetings-quality');
    });

    // Teaching & Learning (التعليم والتعلم - 3 Sub-pages / 12 Forms)
    Route::prefix('teaching-learning')->name('teaching-learning.')->group(function () {
        Route::get('/timetable-waiting', fn () => Inertia::render('Principal/TeachingLearning/TimetableWaiting'))->name('timetable-waiting');
        Route::get('/curriculum-resources', fn () => Inertia::render('Principal/TeachingLearning/CurriculumResources'))->name('curriculum-resources');
        Route::get('/achievement-exams', fn () => Inertia::render('Principal/TeachingLearning/AchievementExams'))->name('achievement-exams');
    });

    // Human Resources & Development (الموارد البشرية والتطوير - 3 Sub-pages / 12 Forms)
    Route::prefix('human-resources')->name('human-resources.')->group(function () {
        Route::get('/performance-visits', fn () => Inertia::render('Principal/HumanResources/PerformanceVisits'))->name('performance-visits');
        Route::get('/training-plc', fn () => Inertia::render('Principal/HumanResources/TrainingPlc'))->name('training-plc');
        Route::get('/staff-affairs', fn () => Inertia::render('Principal/HumanResources/StaffAffairs'))->name('staff-affairs');
    });

    // Finance & Facilities (الشؤون المالية والمرافق - 4 Sub-pages / 13 Forms)
    Route::prefix('finance-facilities')->name('finance-facilities.')->group(function () {
        Route::get('/budget-custody', fn () => Inertia::render('Principal/FinanceFacilities/BudgetCustody'))->name('budget-custody');
        Route::get('/building-maintenance', fn () => Inertia::render('Principal/FinanceFacilities/BuildingMaintenance'))->name('building-maintenance');
        Route::get('/safety-emergency', fn () => Inertia::render('Principal/FinanceFacilities/SafetyEmergency'))->name('safety-emergency');
        Route::get('/canteen', fn () => Inertia::render('Principal/FinanceFacilities/Canteen'))->name('canteen');
    });

    // Student Affairs & Activities (شؤون الطلاب والأنشطة - 4 Sub-pages / 19 Forms)
    Route::prefix('student-affairs')->name('student-affairs.')->group(function () {
        Route::get('/behavior-attendance', fn () => Inertia::render('Principal/StudentAffairs/BehaviorAttendance'))->name('behavior-attendance');
        Route::get('/guidance-care', fn () => Inertia::render('Principal/StudentAffairs/GuidanceCare'))->name('guidance-care');
        Route::get('/activities', fn () => Inertia::render('Principal/StudentAffairs/Activities'))->name('activities');
        Route::get('/community-partnership', fn () => Inertia::render('Principal/StudentAffairs/CommunityPartnership'))->name('community-partnership');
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

        // Students (الطلاب - بيانات فقط + استيراد ذكي من منصة نور)
        Route::get('/students/export', [StudentController::class, 'export'])->name('students.export');
        Route::get('/students/import-template', [StudentController::class, 'downloadImportTemplate'])->name('students.import-template');
        Route::post('/students/import', [StudentController::class, 'import'])->name('students.import');
        Route::get('/students', [StudentController::class, 'index'])->name('students');
        Route::post('/students', [StudentController::class, 'store'])->name('students.store');
        Route::put('/students/{student}', [StudentController::class, 'update'])->name('students.update');
        Route::delete('/students/{student}', [StudentController::class, 'destroy'])->name('students.destroy');
    });
});

// Vice Principal Dashboard (لوحة تحكم وكيل المدرسة)
Route::middleware(['auth', 'vice_principal'])->prefix('vice-principal')->name('vice-principal.')->group(function () {
    // Pages whose module lands in a later phase open a working placeholder page for now,
    // so every menu item leads somewhere real instead of a 404.
    $placeholder = fn (string $title, string $description, string $icon) => Inertia::render('VicePrincipal/Placeholder', [
        'title' => $title,
        'description' => $description,
        'icon' => $icon,
    ]);

    // الرئيسية
    Route::get('/dashboard', [VicePrincipalDashboardController::class, 'index'])->name('dashboard');

    // الجدول المدرسي وحصص الانتظار
    Route::get('/timetable', [VicePrincipalTimetableController::class, 'index'])->name('timetable');

    Route::prefix('timetable')->name('timetable.')->group(function () {
        // غياب وتأخر المعلمين
        Route::post('/absences', [VicePrincipalTimetableController::class, 'storeAbsence'])->name('absences.store');
        Route::delete('/absences/{absence}', [VicePrincipalTimetableController::class, 'destroyAbsence'])->name('absences.destroy');

        // حصص الانتظار: الاقتراحات والإسناد والإلغاء
        Route::get('/waiting/suggestions', [VicePrincipalTimetableController::class, 'suggestions'])->name('waiting.suggestions');
        Route::post('/waiting', [VicePrincipalTimetableController::class, 'storeWaiting'])->name('waiting.store');
        Route::delete('/waiting/{waiting}', [VicePrincipalTimetableController::class, 'destroyWaiting'])->name('waiting.destroy');
    });

    // التقويم الدراسي
    Route::get('/calendar', fn () => $placeholder(
        'التقويم الدراسي',
        'متابعة الأسابيع الدراسية والإجازات والاختبارات وفعاليات المدرسة المرتبطة بتقويم المدرسة.',
        'calendar_month',
    ))->name('calendar');

    // معاملات الاعتماد
    Route::prefix('approvals')->name('approvals.')->group(function () {
        Route::post('/{schoolFormRecord}/submit', [VicePrincipalApprovalController::class, 'submit'])->name('submit');
        Route::post('/{schoolFormRecord}/archive', [VicePrincipalApprovalController::class, 'archive'])->name('records.archive');
        Route::post('/{schoolFormRecord}/signature-links', [VicePrincipalApprovalController::class, 'storeLink'])->name('links.store');
        Route::delete('/signature-links/{link}', [VicePrincipalApprovalController::class, 'revokeLink'])->name('links.destroy');
    });
    Route::get('/approvals', [VicePrincipalApprovalController::class, 'index'])->name('approvals');

    // المعلمون والطلاب
    Route::get('/staff', fn () => $placeholder(
        'المعلمون والطلاب',
        'استعراض بيانات المعلمين والطلاب للبحث السريع ومتابعة أرقام أولياء الأمور وطباعة الكشوف وتصديرها، بدون صلاحيات الحذف أو الصلاحيات المالية.',
        'groups',
    ))->name('staff');

    // الإعدادات والتوقيع
    Route::get('/settings', fn () => $placeholder(
        'الإعدادات والتوقيع اليدوي',
        'حفظ توقيعك اليدوي ليُدرج تلقائياً في خانة توقيع الوكيل المختص بكل نموذج ترفعه أو تصدره.',
        'settings',
    ))->name('settings');

    // المحور ١: الشؤون التعليمية والاختبارات
    Route::get('/educational/classroom-follow-up', [VicePrincipalFormRecordController::class, 'page'])->defaults('pageKey', 'educational.classroom-follow-up')->name('educational.classroom-follow-up');

    Route::get('/educational/exams-control', [VicePrincipalFormRecordController::class, 'page'])->defaults('pageKey', 'educational.exams-control')->name('educational.exams-control');

    // المحور ٢: الشؤون المدرسية والعُهد
    Route::get('/school-affairs/attendance-discipline', [VicePrincipalFormRecordController::class, 'page'])->defaults('pageKey', 'school-affairs.attendance-discipline')->name('school-affairs.attendance-discipline');

    Route::get('/school-affairs/custody-facilities', [VicePrincipalFormRecordController::class, 'page'])->defaults('pageKey', 'school-affairs.custody-facilities')->name('school-affairs.custody-facilities');

    // المحور ٣: شؤون الطلاب والنشاط
    Route::get('/student-affairs/behavior-attendance', [VicePrincipalFormRecordController::class, 'page'])->defaults('pageKey', 'student-affairs.behavior-attendance')->name('student-affairs.behavior-attendance');

    Route::get('/student-affairs/excellence-clubs', [VicePrincipalFormRecordController::class, 'page'])->defaults('pageKey', 'student-affairs.excellence-clubs')->name('student-affairs.excellence-clubs');

    // المحور ٤: الخطط والتعاميم والبرامج
    Route::get('/plans/school-improvement', [VicePrincipalFormRecordController::class, 'page'])->defaults('pageKey', 'plans.school-improvement')->name('plans.school-improvement');

    Route::get('/plans/circulars-programs', [VicePrincipalFormRecordController::class, 'page'])->defaults('pageKey', 'plans.circulars-programs')->name('plans.circulars-programs');

    // الأرشيف والطباعة الرسمية
    Route::get('/archive', [VicePrincipalArchiveController::class, 'index'])->name('archive');
    Route::get('/documents/{schoolFormRecord}/print', [VicePrincipalArchiveController::class, 'printDocument'])->name('documents.print');

    // نموذج واحد بعينه (تفتحه اختصارات الصفحة الرئيسية)
    Route::get('/forms/{formKey}', [VicePrincipalFormRecordController::class, 'form'])
        ->where('formKey', '[a-z0-9_]+')->name('forms.show');

    // واجهة سجلات النماذج (Axios JSON) المرتبطة بمدرسة الوكيل
    Route::prefix('forms-api')->name('forms-api.')->group(function () {
        Route::get('/people', [VicePrincipalFormRecordController::class, 'peopleOptions'])->name('people');
        Route::get('/records', [VicePrincipalFormRecordController::class, 'index'])->name('records.index');
        Route::post('/records', [VicePrincipalFormRecordController::class, 'store'])->name('records.store');
        Route::get('/records/{schoolFormRecord}', [VicePrincipalFormRecordController::class, 'show'])->name('records.show');
        Route::put('/records/{schoolFormRecord}', [VicePrincipalFormRecordController::class, 'update'])->name('records.update');
        Route::delete('/records/{schoolFormRecord}', [VicePrincipalFormRecordController::class, 'destroy'])->name('records.destroy');
    });
});

require __DIR__.'/auth.php';
