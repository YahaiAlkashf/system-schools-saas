<?php

use App\Http\Controllers\AdminStaff\AdminTicketController as AdminStaffTicketController;
use App\Http\Controllers\AdminStaff\ApprovalController as AdminStaffApprovalController;
use App\Http\Controllers\AdminStaff\CalendarController as AdminStaffCalendarController;
use App\Http\Controllers\AdminStaff\DashboardController as AdminStaffDashboardController;
use App\Http\Controllers\AdminStaff\DirectoryController as AdminStaffDirectoryController;
use App\Http\Controllers\AdminStaff\FormRecordController as AdminStaffFormRecordController;
use App\Http\Controllers\AdminStaff\OperationalTaskController as AdminStaffOperationalTaskController;
use App\Http\Controllers\AdminStaff\SettingsController as AdminStaffSettingsController;
use App\Http\Controllers\Counselor\ApprovalController as CounselorApprovalController;
use App\Http\Controllers\Counselor\CalendarController as CounselorCalendarController;
use App\Http\Controllers\Counselor\CounselingCaseController as CounselorCaseController;
use App\Http\Controllers\Counselor\DashboardController as CounselorDashboardController;
use App\Http\Controllers\Counselor\FormRecordController as CounselorFormRecordController;
use App\Http\Controllers\Counselor\SettingsController as CounselorSettingsController;
use App\Http\Controllers\Counselor\StudentDirectoryController as CounselorStudentDirectoryController;
use App\Http\Controllers\Counselor\StudentIntakeController as CounselorStudentIntakeController;
use App\Http\Controllers\Principal\AcademicCalendarController;
use App\Http\Controllers\Principal\AdminStaffController;
use App\Http\Controllers\Principal\AiAssistantController;
use App\Http\Controllers\Principal\ApprovalController as PrincipalApprovalController;
use App\Http\Controllers\Principal\AssignmentRecordController;
use App\Http\Controllers\Principal\CircularController;
use App\Http\Controllers\Principal\ClassroomController;
use App\Http\Controllers\Principal\CommitteeRecordController;
use App\Http\Controllers\Principal\CounselorController;
use App\Http\Controllers\Principal\CurriculumPortalController;
use App\Http\Controllers\Principal\CustomFormTemplateController;
use App\Http\Controllers\Principal\DailyDutyController;
use App\Http\Controllers\Principal\DashboardController as PrincipalDashboardController;
use App\Http\Controllers\Principal\FinanceOperationsController;
use App\Http\Controllers\Principal\HrPayrollController;
use App\Http\Controllers\Principal\IhsanController;
use App\Http\Controllers\Principal\MeetingRoomController;
use App\Http\Controllers\Principal\OperationalPlanController;
use App\Http\Controllers\Principal\PlatformsHubController;
use App\Http\Controllers\Principal\ResourceBookingController;
use App\Http\Controllers\Principal\SchoolAssetController;
use App\Http\Controllers\Principal\SchoolExcellenceController;
use App\Http\Controllers\Principal\SchoolFormRecordController;
use App\Http\Controllers\Principal\SchoolRadioController;
use App\Http\Controllers\Principal\SettingsController;
use App\Http\Controllers\Principal\SmartExamController;
use App\Http\Controllers\Principal\StudentCareController;
use App\Http\Controllers\Principal\StudentController;
use App\Http\Controllers\Principal\TeacherController;
use App\Http\Controllers\Principal\TimetableController;
use App\Http\Controllers\Principal\TrainingHallController;
use App\Http\Controllers\Principal\VicePrincipalController;
use App\Http\Controllers\Principal\WaitingAssignmentController;
use App\Http\Controllers\Principal\WhatsAppHubController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Public\ExternalWhatsAppPortalController;
use App\Http\Controllers\Public\StudentIntakePublicController;
use App\Http\Controllers\SuperAdmin\CommerceController;
use App\Http\Controllers\SuperAdmin\DashboardController;
use App\Http\Controllers\SuperAdmin\SchoolController;
use App\Http\Controllers\SuperAdmin\SchoolStudentController;
use App\Http\Controllers\SuperAdmin\SchoolUserController;
use App\Http\Controllers\SuperAdmin\SubscriptionController;
use App\Http\Controllers\SuperAdmin\TrialSchoolController;
use App\Http\Controllers\VicePrincipal\ApprovalController as VicePrincipalApprovalController;
use App\Http\Controllers\VicePrincipal\CalendarController as VicePrincipalCalendarController;
use App\Http\Controllers\VicePrincipal\DashboardController as VicePrincipalDashboardController;
use App\Http\Controllers\VicePrincipal\FormRecordController as VicePrincipalFormRecordController;
use App\Http\Controllers\VicePrincipal\SettingsController as VicePrincipalSettingsController;
use App\Http\Controllers\VicePrincipal\StaffDirectoryController as VicePrincipalStaffDirectoryController;
use App\Http\Controllers\VicePrincipal\TimetableController as VicePrincipalTimetableController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    $plans = \Illuminate\Support\Facades\Schema::hasTable('subscription_plans')
        ? \App\Models\SubscriptionPlan::where('is_active', true)
            ->orderByDesc('is_featured')
            ->orderBy('price')
            ->get()
            ->map(fn ($p) => [
                'id' => $p->id,
                'name' => $p->name,
                'billing_cycle_label' => $p->billing_cycle->label(),
                'price' => (float) $p->price,
                'max_students' => $p->max_students,
                'features' => $p->features ?? [],
                'is_featured' => $p->is_featured,
            ])
        : [];

    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
        'plans' => $plans,
    ]);
});

// Public Read-Only Ihsan Transparency Board (لوحة الشفافية العامة لمنصة إحسان - للاطلاع فقط)
Route::get('/ihsan/{publicToken}', [IhsanController::class, 'publicBoard'])->name('ihsan.public-board');

// Public WhatsApp External Signature & Self-Update Portals (بدون تسجيل دخول)
Route::get('/forms/sign/{token}', [ExternalWhatsAppPortalController::class, 'showFormSign'])->name('public.forms.sign');
Route::post('/forms/sign/{token}', [ExternalWhatsAppPortalController::class, 'submitFormSign'])->name('public.forms.sign.submit');
Route::get('/update/{type}/{token}', [ExternalWhatsAppPortalController::class, 'showSelfUpdate'])
    ->whereIn('type', ['teacher', 'student'])
    ->name('public.self-update');
Route::post('/update/{type}/{token}', [ExternalWhatsAppPortalController::class, 'submitSelfUpdate'])
    ->whereIn('type', ['teacher', 'student'])
    ->name('public.self-update.submit');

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

    // Commercial Hub: Plans, Coupons, ZATCA Invoices & Affiliates
    Route::prefix('commerce')->name('commerce.')->group(function () {
        Route::get('/', [CommerceController::class, 'index'])->name('index');
        Route::get('/data', [CommerceController::class, 'data'])->name('data');
        Route::post('/seed-plans', [CommerceController::class, 'seedPlans'])->name('seed-plans');
        Route::post('/plans', [CommerceController::class, 'storePlan'])->name('plans.store');
        Route::delete('/plans/{plan}', [CommerceController::class, 'destroyPlan'])->name('plans.destroy');
        Route::post('/coupons', [CommerceController::class, 'storeCoupon'])->name('coupons.store');
        Route::patch('/coupons/{coupon}/toggle', [CommerceController::class, 'toggleCoupon'])->name('coupons.toggle');
        Route::delete('/coupons/{coupon}', [CommerceController::class, 'destroyCoupon'])->name('coupons.destroy');
        Route::post('/affiliates', [CommerceController::class, 'storeAffiliate'])->name('affiliates.store');
        Route::delete('/affiliates/{affiliate}', [CommerceController::class, 'destroyAffiliate'])->name('affiliates.destroy');
        Route::post('/invoices', [CommerceController::class, 'storeInvoice'])->name('invoices.store');
        Route::patch('/invoices/{invoice}/status', [CommerceController::class, 'updateInvoiceStatus'])->name('invoices.status');
        Route::delete('/invoices/{invoice}', [CommerceController::class, 'destroyInvoice'])->name('invoices.destroy');
        Route::get('/invoices/export', [CommerceController::class, 'exportInvoicesCsv'])->name('invoices.export');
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
        Route::get('/stamp', [SettingsController::class, 'showStamp'])->name('stamp');
        Route::post('/stamp', [SettingsController::class, 'uploadStamp'])->name('stamp.upload');
        Route::delete('/stamp', [SettingsController::class, 'deleteStamp'])->name('stamp.delete');
        Route::post('/signature', [SettingsController::class, 'updateSignature'])->name('signature.update');
        Route::delete('/signature', [SettingsController::class, 'deleteSignature'])->name('signature.delete');
        Route::put('/identity', [SettingsController::class, 'updateIdentity'])->name('identity.update');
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
        Route::post('/bell-schedule', [TimetableController::class, 'saveBellSchedule'])->name('bell-schedule.save');
        Route::post('/auto-generate', [TimetableController::class, 'autoGenerate'])->name('auto-generate');

        Route::post('/classrooms/sync-from-students', [ClassroomController::class, 'syncFromStudents'])->name('classrooms.sync');
        Route::post('/classrooms', [ClassroomController::class, 'store'])->name('classrooms.store');
        Route::delete('/classrooms/{classroom}', [ClassroomController::class, 'destroy'])->name('classrooms.destroy');

        Route::get('/waiting/suggestions', [WaitingAssignmentController::class, 'suggestions'])->name('waiting.suggestions');
        Route::post('/waiting', [WaitingAssignmentController::class, 'store'])->name('waiting.store');
        Route::delete('/waiting/{waiting}', [WaitingAssignmentController::class, 'destroy'])->name('waiting.destroy');

        Route::post('/duties', [DailyDutyController::class, 'store'])->name('duties.store');
        Route::post('/duties/auto-distribute', [DailyDutyController::class, 'autoDistribute'])->name('duties.auto-distribute');
        Route::delete('/duties/{duty}', [DailyDutyController::class, 'destroy'])->name('duties.destroy');
    });

    // Interactive Labs & Learning Resources Booking (حجز المعامل ومصادر التعلم)
    Route::prefix('labs-resources')->name('labs-resources.')->group(function () {
        Route::get('/', [ResourceBookingController::class, 'index'])->name('index');
        Route::get('/records', [ResourceBookingController::class, 'list'])->name('list');
        Route::post('/bookings', [ResourceBookingController::class, 'store'])->name('bookings.store');
        Route::put('/bookings/{booking}', [ResourceBookingController::class, 'update'])->name('bookings.update');
        Route::delete('/bookings/{booking}', [ResourceBookingController::class, 'destroy'])->name('bookings.destroy');
    });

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

    // Interactive Finance Operations (Budget vs. Actual, Vouchers, Vendors) & QR Assets Inventory
    Route::prefix('finance')->name('finance.')->group(function () {
        Route::get('/operations', [FinanceOperationsController::class, 'index'])->name('operations.index');
        Route::get('/operations/data', [FinanceOperationsController::class, 'data'])->name('operations.data');
        Route::get('/operations/export', [FinanceOperationsController::class, 'exportCsv'])->name('operations.export');
        Route::post('/operations/allocations', [FinanceOperationsController::class, 'saveAllocations'])->name('operations.allocations');
        Route::post('/operations/transactions', [FinanceOperationsController::class, 'storeTransaction'])->name('operations.transactions.store');
        Route::delete('/operations/transactions/{transaction}', [FinanceOperationsController::class, 'destroyTransaction'])->name('operations.transactions.destroy');
        Route::post('/operations/vendors', [FinanceOperationsController::class, 'storeVendor'])->name('operations.vendors.store');
        Route::delete('/operations/vendors/{vendor}', [FinanceOperationsController::class, 'destroyVendor'])->name('operations.vendors.destroy');

        Route::get('/assets', [SchoolAssetController::class, 'index'])->name('assets.index');
        Route::get('/assets/records', [SchoolAssetController::class, 'list'])->name('assets.list');
        Route::get('/assets/export', [SchoolAssetController::class, 'exportCsv'])->name('assets.export');
        Route::post('/assets', [SchoolAssetController::class, 'store'])->name('assets.store');
        Route::put('/assets/{asset}', [SchoolAssetController::class, 'update'])->name('assets.update');
        Route::delete('/assets/{asset}', [SchoolAssetController::class, 'destroy'])->name('assets.destroy');
    });

    // Institutional Excellence & Self-Evaluation (ETEC) + Digital Evidence Portfolio
    Route::prefix('excellence')->name('excellence.')->group(function () {
        Route::get('/', [SchoolExcellenceController::class, 'index'])->name('index');
        Route::get('/data', [SchoolExcellenceController::class, 'data'])->name('data');
        Route::get('/export', [SchoolExcellenceController::class, 'exportCsv'])->name('export');
        Route::post('/seed-defaults', [SchoolExcellenceController::class, 'seedDefaults'])->name('seed-defaults');
        Route::post('/indicators', [SchoolExcellenceController::class, 'storeIndicator'])->name('indicators.store');
        Route::put('/indicators/{indicator}', [SchoolExcellenceController::class, 'updateIndicator'])->name('indicators.update');
        Route::delete('/indicators/{indicator}', [SchoolExcellenceController::class, 'destroyIndicator'])->name('indicators.destroy');
        Route::post('/evidences', [SchoolExcellenceController::class, 'storeEvidence'])->name('evidences.store');
        Route::delete('/evidences/{evidence}', [SchoolExcellenceController::class, 'destroyEvidence'])->name('evidences.destroy');
        Route::post('/actions', [SchoolExcellenceController::class, 'storeAction'])->name('actions.store');
        Route::put('/actions/{action}', [SchoolExcellenceController::class, 'updateAction'])->name('actions.update');
        Route::delete('/actions/{action}', [SchoolExcellenceController::class, 'destroyAction'])->name('actions.destroy');
    });

    // Smart School Radio (الإذاعة المدرسية الذكية)
    Route::prefix('radio')->name('radio.')->group(function () {
        Route::get('/', [SchoolRadioController::class, 'index'])->name('index');
        Route::get('/records', [SchoolRadioController::class, 'list'])->name('list');
        Route::post('/', [SchoolRadioController::class, 'store'])->name('store');
        Route::put('/{broadcast}', [SchoolRadioController::class, 'update'])->name('update');
        Route::delete('/{broadcast}', [SchoolRadioController::class, 'destroy'])->name('destroy');
    });

    // Curriculum Portal (بوابة المناهج والخطط الفصلية)
    Route::prefix('curriculum-portal')->name('curriculum-portal.')->group(function () {
        Route::get('/', [CurriculumPortalController::class, 'index'])->name('index');
        Route::get('/records', [CurriculumPortalController::class, 'list'])->name('list');
        Route::get('/export', [CurriculumPortalController::class, 'exportCsv'])->name('export');
        Route::post('/seed-defaults', [CurriculumPortalController::class, 'seedDefaults'])->name('seed-defaults');
        Route::post('/', [CurriculumPortalController::class, 'store'])->name('store');
        Route::put('/{plan}', [CurriculumPortalController::class, 'update'])->name('update');
        Route::delete('/{plan}', [CurriculumPortalController::class, 'destroy'])->name('destroy');
    });

    // Virtual Meetings Room (غرفة الاجتماعات الافتراضية)
    Route::prefix('meetings-room')->name('meetings-room.')->group(function () {
        Route::get('/', [MeetingRoomController::class, 'index'])->name('index');
        Route::get('/records', [MeetingRoomController::class, 'list'])->name('list');
        Route::post('/', [MeetingRoomController::class, 'store'])->name('store');
        Route::put('/{meeting}', [MeetingRoomController::class, 'update'])->name('update');
        Route::post('/{meeting}/vote', [MeetingRoomController::class, 'vote'])->name('vote');
        Route::delete('/{meeting}', [MeetingRoomController::class, 'destroy'])->name('destroy');
    });

    // E-Training Hall (قاعة التدريب الإلكتروني والشهادات)
    Route::prefix('training-hall')->name('training-hall.')->group(function () {
        Route::get('/', [TrainingHallController::class, 'index'])->name('index');
        Route::get('/records', [TrainingHallController::class, 'list'])->name('list');
        Route::post('/', [TrainingHallController::class, 'store'])->name('store');
        Route::put('/{workshop}', [TrainingHallController::class, 'update'])->name('update');
        Route::delete('/{workshop}', [TrainingHallController::class, 'destroy'])->name('destroy');
        Route::post('/{workshop}/attendees', [TrainingHallController::class, 'addAttendee'])->name('attendees.store');
        Route::post('/attendees/{attendee}/toggle', [TrainingHallController::class, 'toggleAttendance'])->name('attendees.toggle');
        Route::delete('/attendees/{attendee}', [TrainingHallController::class, 'removeAttendee'])->name('attendees.destroy');
    });

    // HR & Payroll (الموارد البشرية والمسيرات المالية - نظام فارس)
    Route::prefix('hr-payroll')->name('hr-payroll.')->group(function () {
        Route::get('/', [HrPayrollController::class, 'index'])->name('index');
        Route::get('/data', [HrPayrollController::class, 'data'])->name('data');
        Route::get('/export', [HrPayrollController::class, 'exportCsv'])->name('export');
        Route::post('/payrolls', [HrPayrollController::class, 'storePayroll'])->name('payrolls.store');
        Route::delete('/payrolls/{payroll}', [HrPayrollController::class, 'destroyPayroll'])->name('payrolls.destroy');
        Route::post('/leaves', [HrPayrollController::class, 'storeLeave'])->name('leaves.store');
        Route::put('/leaves/{leave}', [HrPayrollController::class, 'updateLeave'])->name('leaves.update');
        Route::delete('/leaves/{leave}', [HrPayrollController::class, 'destroyLeave'])->name('leaves.destroy');
    });

    // Smart Exams, OMR/QR Bubble Sheets & Learning Loss Analyzer (الاختبارات والتصحيح الذكي)
    Route::prefix('smart-exams')->name('smart-exams.')->group(function () {
        Route::get('/', [SmartExamController::class, 'index'])->name('index');
        Route::get('/data', [SmartExamController::class, 'data'])->name('data');
        Route::post('/seed-questions', [SmartExamController::class, 'seedQuestions'])->name('seed-questions');
        Route::post('/questions', [SmartExamController::class, 'storeQuestion'])->name('questions.store');
        Route::delete('/questions/{question}', [SmartExamController::class, 'destroyQuestion'])->name('questions.destroy');
        Route::post('/exams', [SmartExamController::class, 'storeExam'])->name('exams.store');
        Route::delete('/exams/{exam}', [SmartExamController::class, 'destroyExam'])->name('exams.destroy');
        Route::get('/exams/{exam}/analytics', [SmartExamController::class, 'analytics'])->name('exams.analytics');
        Route::post('/exams/{exam}/submissions', [SmartExamController::class, 'storeSubmission'])->name('exams.submissions.store');
        Route::delete('/submissions/{submission}', [SmartExamController::class, 'destroySubmission'])->name('submissions.destroy');
        Route::get('/exams/{exam}/export', [SmartExamController::class, 'exportCsv'])->name('exams.export');
    });

    // School WhatsApp Hub (Evolution API QR + Notifications + External Sign & Self-Update Links)
    Route::prefix('whatsapp')->name('whatsapp.')->group(function () {
        Route::get('/', [WhatsAppHubController::class, 'index'])->name('index');
        Route::get('/data', [WhatsAppHubController::class, 'data'])->name('data');
        Route::post('/connect', [WhatsAppHubController::class, 'connect'])->name('connect');
        Route::get('/status', [WhatsAppHubController::class, 'status'])->name('status');
        Route::post('/disconnect', [WhatsAppHubController::class, 'disconnect'])->name('disconnect');
        Route::post('/send', [WhatsAppHubController::class, 'sendMessage'])->name('send');
        Route::post('/sign-links', [WhatsAppHubController::class, 'createSignLink'])->name('sign-links.store');
        Route::post('/self-updates', [WhatsAppHubController::class, 'createSelfUpdateLink'])->name('self-updates.store');
        Route::post('/self-updates/{selfUpdate}/approve', [WhatsAppHubController::class, 'approveSelfUpdate'])->name('self-updates.approve');
        Route::post('/self-updates/{selfUpdate}/reject', [WhatsAppHubController::class, 'rejectSelfUpdate'])->name('self-updates.reject');
    });

    // AI Assistant (مساعد الذكاء الاصطناعي Gemini API مع حدود الاستخدام الشهري)
    Route::prefix('ai-assistant')->name('ai-assistant.')->group(function () {
        Route::get('/', [AiAssistantController::class, 'index'])->name('index');
        Route::get('/data', [AiAssistantController::class, 'data'])->name('data');
        Route::post('/generate', [AiAssistantController::class, 'generate'])->name('generate');
        Route::delete('/{generation}', [AiAssistantController::class, 'destroy'])->name('destroy');
    });

    // Specialized Student Care (التطوع 40 ساعة + العيادة الصحية + التربية الخاصة IEP)
    Route::prefix('student-care')->name('student-care.')->group(function () {
        Route::get('/', [StudentCareController::class, 'index'])->name('index');
        Route::get('/data', [StudentCareController::class, 'data'])->name('data');
        Route::post('/volunteers', [StudentCareController::class, 'storeVolunteer'])->name('volunteers.store');
        Route::delete('/volunteers/{volunteer}', [StudentCareController::class, 'destroyVolunteer'])->name('volunteers.destroy');
        Route::post('/health', [StudentCareController::class, 'storeHealth'])->name('health.store');
        Route::delete('/health/{health}', [StudentCareController::class, 'destroyHealth'])->name('health.destroy');
        Route::post('/ieps', [StudentCareController::class, 'storeIep'])->name('ieps.store');
        Route::delete('/ieps/{iep}', [StudentCareController::class, 'destroyIep'])->name('ieps.destroy');
    });

    // Official Platforms Directory (18) & Vision 2030 Initiatives Hub
    Route::prefix('platforms-hub')->name('platforms-hub.')->group(function () {
        Route::get('/', [PlatformsHubController::class, 'index'])->name('index');
        Route::get('/initiatives', [PlatformsHubController::class, 'initiatives'])->name('initiatives.list');
        Route::post('/initiatives', [PlatformsHubController::class, 'storeInitiative'])->name('initiatives.store');
        Route::delete('/initiatives/{initiative}', [PlatformsHubController::class, 'destroyInitiative'])->name('initiatives.destroy');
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

    // Principal Approval Queue (طلبات اعتماد الوكلاء)
    Route::prefix('approvals')->name('approvals.')->group(function () {
        Route::get('/', [PrincipalApprovalController::class, 'index'])->name('index');
        Route::get('/records', [PrincipalApprovalController::class, 'list'])->name('records.list');
        Route::get('/records/{schoolFormRecord}', [PrincipalApprovalController::class, 'show'])->name('records.show');
        Route::post('/records/{schoolFormRecord}/approve', [PrincipalApprovalController::class, 'approve'])->name('records.approve');
        Route::post('/records/{schoolFormRecord}/return', [PrincipalApprovalController::class, 'returnForEdit'])->name('records.return');
    });
});

// Vice Principal Dashboard (لوحة تحكم وكيل المدرسة)
Route::middleware(['auth', 'vice_principal'])->prefix('vice-principal')->name('vice-principal.')->group(function () {
    Route::get('/dashboard', [VicePrincipalDashboardController::class, 'index'])->name('dashboard');

    // VP Signature Settings (إعدادات التوقيع اليدوي للوكيل)
    Route::prefix('settings')->name('settings.')->group(function () {
        Route::get('/', [VicePrincipalSettingsController::class, 'index'])->name('index');
        Route::post('/signature', [VicePrincipalSettingsController::class, 'updateSignature'])->name('signature.update');
        Route::delete('/signature', [VicePrincipalSettingsController::class, 'deleteSignature'])->name('signature.delete');
    });

    // VP Academic Calendar (التقويم الدراسي للوكيل)
    Route::prefix('calendar')->name('calendar.')->group(function () {
        Route::get('/', [VicePrincipalCalendarController::class, 'index'])->name('index');
        Route::get('/summary', [VicePrincipalCalendarController::class, 'summary'])->name('summary');
        Route::post('/events', [VicePrincipalCalendarController::class, 'storeEvent'])->name('events.store');
        Route::delete('/events/{event}', [VicePrincipalCalendarController::class, 'destroyEvent'])->name('events.destroy');
    });

    // VP Read-Only Staff & Students Directory (استعراض المعلمين والطلاب)
    Route::prefix('staff')->name('staff.')->group(function () {
        Route::get('/teachers', [VicePrincipalStaffDirectoryController::class, 'teachers'])->name('teachers');
        Route::get('/students', [VicePrincipalStaffDirectoryController::class, 'students'])->name('students');
    });

    // VP Interactive Timetable & Smart Waiting (الجدول المدرسي وحصص الانتظار الذكي)
    Route::prefix('timetable')->name('timetable.')->group(function () {
        Route::get('/', [VicePrincipalTimetableController::class, 'index'])->name('index');
        Route::get('/waiting/suggestions', [VicePrincipalTimetableController::class, 'waitingSuggestions'])->name('waiting.suggestions');
        Route::post('/waiting', [VicePrincipalTimetableController::class, 'storeWaiting'])->name('waiting.store');
        Route::delete('/waiting/{waiting}', [VicePrincipalTimetableController::class, 'destroyWaiting'])->name('waiting.destroy');

        Route::post('/duties', [DailyDutyController::class, 'store'])->name('duties.store');
        Route::post('/duties/auto-distribute', [DailyDutyController::class, 'autoDistribute'])->name('duties.auto-distribute');
        Route::delete('/duties/{duty}', [DailyDutyController::class, 'destroy'])->name('duties.destroy');
    });

    // VP Labs & Learning Resources Booking (حجز المعامل ومصادر التعلم)
    Route::prefix('labs-resources')->name('labs-resources.')->group(function () {
        Route::get('/', [ResourceBookingController::class, 'index'])->name('index');
        Route::get('/records', [ResourceBookingController::class, 'list'])->name('list');
        Route::post('/bookings', [ResourceBookingController::class, 'store'])->name('bookings.store');
        Route::put('/bookings/{booking}', [ResourceBookingController::class, 'update'])->name('bookings.update');
        Route::delete('/bookings/{booking}', [ResourceBookingController::class, 'destroy'])->name('bookings.destroy');
    });

    // VP Forms Engine API (محرك النماذج للوكيل)
    Route::prefix('forms')->name('forms.')->group(function () {
        Route::get('/people', [VicePrincipalFormRecordController::class, 'peopleOptions'])->name('people');
        Route::get('/records', [VicePrincipalFormRecordController::class, 'index'])->name('records.index');
        Route::post('/records', [VicePrincipalFormRecordController::class, 'store'])->name('records.store');
        Route::get('/records/{schoolFormRecord}', [VicePrincipalFormRecordController::class, 'show'])->name('records.show');
        Route::put('/records/{schoolFormRecord}', [VicePrincipalFormRecordController::class, 'update'])->name('records.update');
        Route::delete('/records/{schoolFormRecord}', [VicePrincipalFormRecordController::class, 'destroy'])->name('records.destroy');
    });

    // VP Approvals Tracking (معاملات الاعتماد لدى المدير)
    Route::prefix('approvals')->name('approvals.')->group(function () {
        Route::get('/', [VicePrincipalApprovalController::class, 'index'])->name('index');
        Route::get('/records', [VicePrincipalApprovalController::class, 'list'])->name('records.list');
        Route::get('/records/{schoolFormRecord}', [VicePrincipalApprovalController::class, 'show'])->name('records.show');
    });

    // VP 4 Tracks / 8 Operational Forms Pages (النماذج الـ 35 للوكيل)
    Route::prefix('academic')->name('academic.')->group(function () {
        Route::get('/supervision', fn () => Inertia::render('VicePrincipal/AcademicSupervision'))->name('supervision');
        Route::get('/exams', fn () => Inertia::render('VicePrincipal/AcademicExams'))->name('exams');
    });

    Route::prefix('school-affairs')->name('school-affairs.')->group(function () {
        Route::get('/attendance-inquiries', fn () => Inertia::render('VicePrincipal/SchoolAttendanceInquiries'))->name('attendance-inquiries');
        Route::get('/custody-facilities', fn () => Inertia::render('VicePrincipal/SchoolCustodyFacilities'))->name('custody-facilities');
    });

    Route::prefix('student-affairs')->name('student-affairs.')->group(function () {
        Route::get('/behavior-permissions', fn () => Inertia::render('VicePrincipal/StudentBehaviorPermissions'))->name('behavior-permissions');
        Route::get('/activities-guidance', fn () => Inertia::render('VicePrincipal/StudentActivitiesGuidance'))->name('activities-guidance');
    });

    Route::prefix('plans-programs')->name('plans-programs.')->group(function () {
        Route::get('/plans', fn () => Inertia::render('VicePrincipal/PlansOperational'))->name('plans');
        Route::get('/circulars-programs', fn () => Inertia::render('VicePrincipal/CircularsPrograms'))->name('circulars-programs');
    });
});

// Public Parent Student Intake Form (رابط استمارة بيانات الطالب الشاملة لولي الأمر بدون تسجيل دخول)
Route::get('/intake/{token}', [StudentIntakePublicController::class, 'show'])->name('public.student-intake.show');
Route::post('/intake/{token}', [StudentIntakePublicController::class, 'submit'])->name('public.student-intake.submit');

// Student Counselor Dashboard (لوحة تحكم الموجّه الطلابي)
Route::middleware(['auth', 'counselor'])->prefix('counselor')->name('counselor.')->group(function () {
    Route::get('/dashboard', [CounselorDashboardController::class, 'index'])->name('dashboard');

    // Counselor Signature Settings (إعدادات التوقيع اليدوي للموجّه)
    Route::prefix('settings')->name('settings.')->group(function () {
        Route::get('/', [CounselorSettingsController::class, 'index'])->name('index');
        Route::post('/signature', [CounselorSettingsController::class, 'updateSignature'])->name('signature.update');
        Route::delete('/signature', [CounselorSettingsController::class, 'deleteSignature'])->name('signature.delete');
    });

    // Counselor Academic Calendar (التقويم الدراسي وبرامج التوجيه)
    Route::prefix('calendar')->name('calendar.')->group(function () {
        Route::get('/', [CounselorCalendarController::class, 'index'])->name('index');
        Route::get('/summary', [CounselorCalendarController::class, 'summary'])->name('summary');
        Route::post('/events', [CounselorCalendarController::class, 'storeEvent'])->name('events.store');
        Route::delete('/events/{event}', [CounselorCalendarController::class, 'destroyEvent'])->name('events.destroy');
    });

    // Counselor Students Directory (دليل الطلاب والحالات الصحية)
    Route::get('/students', [CounselorStudentDirectoryController::class, 'index'])->name('students');

    // Counselor Student Intake Forms + Parent WhatsApp Links (استمارة بيانات الطالب الشاملة)
    Route::prefix('student-intake')->name('student-intake.')->group(function () {
        Route::get('/', [CounselorStudentIntakeController::class, 'index'])->name('index');
        Route::get('/records', [CounselorStudentIntakeController::class, 'list'])->name('list');
        Route::get('/export', [CounselorStudentIntakeController::class, 'exportCsv'])->name('export');
        Route::post('/', [CounselorStudentIntakeController::class, 'store'])->name('store');
        Route::get('/{intakeForm}', [CounselorStudentIntakeController::class, 'show'])->name('show');
        Route::put('/{intakeForm}/review', [CounselorStudentIntakeController::class, 'review'])->name('review');
        Route::delete('/{intakeForm}', [CounselorStudentIntakeController::class, 'destroy'])->name('destroy');
    });

    // Counselor Confidential Case Management & Sessions (سجل الحالات السرية والجلسات)
    Route::prefix('cases')->name('cases.')->group(function () {
        Route::get('/', [CounselorCaseController::class, 'index'])->name('index');
        Route::get('/records', [CounselorCaseController::class, 'list'])->name('list');
        Route::post('/', [CounselorCaseController::class, 'store'])->name('store');
        Route::get('/{counselingCase}', [CounselorCaseController::class, 'show'])->name('show');
        Route::put('/{counselingCase}', [CounselorCaseController::class, 'update'])->name('update');
        Route::delete('/{counselingCase}', [CounselorCaseController::class, 'destroy'])->name('destroy');
        Route::post('/{counselingCase}/sessions', [CounselorCaseController::class, 'storeSession'])->name('sessions.store');
        Route::delete('/{counselingCase}/sessions/{session}', [CounselorCaseController::class, 'destroySession'])->name('sessions.destroy');
    });

    // Counselor Forms Engine API (محرك النماذج الإرشادية للموجّه)
    Route::prefix('forms')->name('forms.')->group(function () {
        Route::get('/people', [CounselorFormRecordController::class, 'peopleOptions'])->name('people');
        Route::get('/records', [CounselorFormRecordController::class, 'index'])->name('records.index');
        Route::post('/records', [CounselorFormRecordController::class, 'store'])->name('records.store');
        Route::get('/records/{schoolFormRecord}', [CounselorFormRecordController::class, 'show'])->name('records.show');
        Route::put('/records/{schoolFormRecord}', [CounselorFormRecordController::class, 'update'])->name('records.update');
        Route::delete('/records/{schoolFormRecord}', [CounselorFormRecordController::class, 'destroy'])->name('records.destroy');
    });

    // Counselor Approvals Tracking (معاملات الاعتماد لدى المدير)
    Route::prefix('approvals')->name('approvals.')->group(function () {
        Route::get('/', [CounselorApprovalController::class, 'index'])->name('index');
        Route::get('/records', [CounselorApprovalController::class, 'list'])->name('records.list');
        Route::get('/records/{schoolFormRecord}', [CounselorApprovalController::class, 'show'])->name('records.show');
    });

    // Counselor 3 Tracks / 4 Guidance Form Pages (النماذج الـ 15 للموجّه الطلابي)
    Route::prefix('care')->name('care.')->group(function () {
        Route::get('/cases-protection', fn () => Inertia::render('Counselor/CareCasesProtection'))->name('cases-protection');
    });

    Route::prefix('guidance')->name('guidance.')->group(function () {
        Route::get('/behavior-sessions', fn () => Inertia::render('Counselor/GuidanceBehaviorSessions'))->name('behavior-sessions');
    });

    Route::prefix('support')->name('support.')->group(function () {
        Route::get('/academic-gifted', fn () => Inertia::render('Counselor/SupportAcademicGifted'))->name('academic-gifted');
        Route::get('/programs-reports', fn () => Inertia::render('Counselor/SupportProgramsReports'))->name('programs-reports');
    });
});

// Administrative Staff Dashboard (لوحة تحكم المساعد الإداري / السكرتير)
Route::middleware(['auth', 'admin_staff'])->prefix('admin-staff')->name('admin-staff.')->group(function () {
    Route::get('/dashboard', [AdminStaffDashboardController::class, 'index'])->name('dashboard');

    // Admin Staff Signature Settings (إعدادات التوقيع اليدوي)
    Route::prefix('settings')->name('settings.')->group(function () {
        Route::get('/', [AdminStaffSettingsController::class, 'index'])->name('index');
        Route::post('/signature', [AdminStaffSettingsController::class, 'updateSignature'])->name('signature.update');
        Route::delete('/signature', [AdminStaffSettingsController::class, 'deleteSignature'])->name('signature.delete');
    });

    // Admin Staff Calendar (التقويم الدراسي والمواعيد الإدارية)
    Route::prefix('calendar')->name('calendar.')->group(function () {
        Route::get('/', [AdminStaffCalendarController::class, 'index'])->name('index');
        Route::get('/summary', [AdminStaffCalendarController::class, 'summary'])->name('summary');
        Route::post('/events', [AdminStaffCalendarController::class, 'storeEvent'])->name('events.store');
        Route::delete('/events/{event}', [AdminStaffCalendarController::class, 'destroyEvent'])->name('events.destroy');
    });

    // Read-Only Staff & Students Directory (دليل المنسوبين والطلاب)
    Route::prefix('directory')->name('directory.')->group(function () {
        Route::get('/staff', [AdminStaffDirectoryController::class, 'staff'])->name('staff');
        Route::get('/students', [AdminStaffDirectoryController::class, 'students'])->name('students');
    });

    // Admin Staff Tickets & Escalations (سجل البلاغات والرفع للجهات المختصة)
    Route::prefix('tickets')->name('tickets.')->group(function () {
        Route::get('/', [AdminStaffTicketController::class, 'index'])->name('index');
        Route::get('/records', [AdminStaffTicketController::class, 'list'])->name('list');
        Route::post('/', [AdminStaffTicketController::class, 'store'])->name('store');
        Route::put('/{adminTicket}', [AdminStaffTicketController::class, 'update'])->name('update');
        Route::delete('/{adminTicket}', [AdminStaffTicketController::class, 'destroy'])->name('destroy');
    });

    // Admin Staff Operational Plan & Digital Evidence (الخطة التشغيلية وملف الشواهد)
    Route::prefix('operational-plan')->name('operational-plan.')->group(function () {
        Route::get('/', [AdminStaffOperationalTaskController::class, 'index'])->name('index');
        Route::get('/records', [AdminStaffOperationalTaskController::class, 'list'])->name('list');
        Route::post('/', [AdminStaffOperationalTaskController::class, 'store'])->name('store');
        Route::put('/{operationalTask}', [AdminStaffOperationalTaskController::class, 'update'])->name('update');
        Route::delete('/{operationalTask}', [AdminStaffOperationalTaskController::class, 'destroy'])->name('destroy');
    });

    // Admin Staff Forms Engine API & 4 Section Pages (النماذج الإدارية الـ 23)
    Route::prefix('forms')->name('forms.')->group(function () {
        Route::get('/people', [AdminStaffFormRecordController::class, 'peopleOptions'])->name('people');
        Route::get('/records', [AdminStaffFormRecordController::class, 'index'])->name('records.index');
        Route::post('/records', [AdminStaffFormRecordController::class, 'store'])->name('records.store');
        Route::get('/records/{schoolFormRecord}', [AdminStaffFormRecordController::class, 'show'])->name('records.show');
        Route::put('/records/{schoolFormRecord}', [AdminStaffFormRecordController::class, 'update'])->name('records.update');
        Route::delete('/records/{schoolFormRecord}', [AdminStaffFormRecordController::class, 'destroy'])->name('records.destroy');

        Route::get('/staff-attendance', fn () => Inertia::render('AdminStaff/FormsStaffAttendance'))->name('staff-attendance');
        Route::get('/student-admission', fn () => Inertia::render('AdminStaff/FormsStudentAdmission'))->name('student-admission');
        Route::get('/daily-registers', fn () => Inertia::render('AdminStaff/FormsDailyRegisters'))->name('daily-registers');
        Route::get('/circulars-decisions', fn () => Inertia::render('AdminStaff/FormsCircularsDecisions'))->name('circulars-decisions');
    });

    // Admin Staff Approvals Tracking (معاملات الاعتماد لدى المدير)
    Route::prefix('approvals')->name('approvals.')->group(function () {
        Route::get('/', [AdminStaffApprovalController::class, 'index'])->name('index');
        Route::get('/records', [AdminStaffApprovalController::class, 'list'])->name('records.list');
        Route::get('/records/{schoolFormRecord}', [AdminStaffApprovalController::class, 'show'])->name('records.show');
    });
});

require __DIR__.'/auth.php';
