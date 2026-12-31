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
use App\Http\Controllers\Principal\ComplianceCenterController;
use App\Http\Controllers\Principal\CounselorController;
use App\Http\Controllers\Principal\CurriculumPortalController;
use App\Http\Controllers\Principal\CustomFormTemplateController;
use App\Http\Controllers\Principal\DailyDutyController;
use App\Http\Controllers\Principal\DailyOperationsController;
use App\Http\Controllers\Principal\DashboardController as PrincipalDashboardController;
use App\Http\Controllers\Principal\DigitalLibraryController;
use App\Http\Controllers\Principal\EarlyChildhoodController;
use App\Http\Controllers\Principal\EarlyWarningController;
use App\Http\Controllers\Principal\EvidenceMatrixController;
use App\Http\Controllers\Principal\FamilyIrtiqaaController;
use App\Http\Controllers\Principal\FinanceOperationsController;
use App\Http\Controllers\Principal\HrPayrollController;
use App\Http\Controllers\Principal\IhsanController;
use App\Http\Controllers\Principal\MeetingRoomController;
use App\Http\Controllers\Principal\MemberFilesController;
use App\Http\Controllers\Principal\OperationalPlanController;
use App\Http\Controllers\Principal\PlatformsHubController;
use App\Http\Controllers\Principal\ProfessionalBagController;
use App\Http\Controllers\Principal\QuduratAcademyController;
use App\Http\Controllers\Principal\ResourceBookingController;
use App\Http\Controllers\Guard\GuardPortalController;
use App\Http\Controllers\Teacher\DashboardController as TeacherDashboardController;
use App\Http\Controllers\Teacher\SettingsController as TeacherSettingsController;
use App\Http\Controllers\Teacher\SpecialistBagController as TeacherSpecialistBagController;
use App\Http\Controllers\Teacher\TimetableController as TeacherTimetableController;
use App\Http\Controllers\Student\StudentPortalController;
use App\Http\Controllers\Principal\SchoolAssetController;
use App\Http\Controllers\Principal\SchoolExcellenceController;
use App\Http\Controllers\Principal\SchoolFormRecordController;
use App\Http\Controllers\Principal\SchoolFundAxesController;
use App\Http\Controllers\Principal\SchoolMediaController;
use App\Http\Controllers\Principal\SchoolRadioController;
use App\Http\Controllers\Principal\SpecializedLabsController;
use App\Http\Controllers\Principal\SettingsController;
use App\Http\Controllers\Principal\SmartExamController;
use App\Http\Controllers\Principal\StudentCareController;
use App\Http\Controllers\Principal\StudentController;
use App\Http\Controllers\Principal\BagsRegistryController;
use App\Http\Controllers\Principal\ExamControlCenterController;
use App\Http\Controllers\Principal\IntellectualAwarenessController;
use App\Http\Controllers\Principal\ToolkitController;
use App\Http\Controllers\Principal\TeacherAbsenceInquiryController as PrincipalTeacherAbsenceInquiryController;
use App\Http\Controllers\Principal\TeacherController;
use App\Http\Controllers\Principal\TimetableController;
use App\Http\Controllers\Principal\TrainingHallController;
use App\Http\Controllers\Principal\VicePrincipalController;
use App\Http\Controllers\Principal\WaitingAssignmentController;
use App\Http\Controllers\Principal\WhatsAppHubController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\NotificationController as UserNotificationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Public\ExternalWhatsAppPortalController;
use App\Http\Controllers\Public\SchoolContractSignController;
use App\Http\Controllers\Public\SelfSubscriptionController;
use App\Http\Controllers\Public\StudentIntakePublicController;
use App\Http\Controllers\Public\TeacherAbsenceInquiryPublicController;
use App\Http\Controllers\SuperAdmin\CommerceController;
use App\Http\Controllers\SuperAdmin\ContractTemplateController;
use App\Http\Controllers\SuperAdmin\DashboardController;
use App\Http\Controllers\SuperAdmin\MarketerHubController;
use App\Http\Controllers\SuperAdmin\NotificationController;
use App\Http\Controllers\SuperAdmin\OwnerFinanceController;
use App\Http\Controllers\SuperAdmin\PlanController;
use App\Http\Controllers\SuperAdmin\SalesAnalyticsController;
use App\Http\Controllers\SuperAdmin\SignatureController;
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
use App\Http\Controllers\VicePrincipal\TeacherAbsenceInquiryController as VicePrincipalTeacherAbsenceInquiryController;
use App\Http\Controllers\VicePrincipal\TimetableController as VicePrincipalTimetableController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Locale Switcher (تبديل اللغة العربية / الإنجليزية مع حفظ الاختيار في الجلسة)
Route::post('/locale', [LocaleController::class, 'update'])->middleware('throttle:30,1')->name('locale.update');

Route::get('/', function () {
    $plans = \Illuminate\Support\Facades\Schema::hasTable('subscription_plans')
        ? \App\Models\SubscriptionPlan::where('is_active', true)
            ->where('is_public', true)
            ->orderByDesc('is_featured')
            ->orderBy('price')
            ->get()
            ->map(function (\App\Models\SubscriptionPlan $p) {
                $snap = \App\Services\PlanPricingCalculator::buildPlanSnapshot($p);

                return [
                    'id' => $p->id,
                    'name' => $p->name,
                    'billing_cycle' => $p->billing_cycle instanceof \BackedEnum ? $p->billing_cycle->value : (string) $p->billing_cycle,
                    'billing_cycle_label' => $snap['billing_cycle_label'],
                    'price_before_discount' => (float) $snap['price_before_discount'],
                    'discount_percent' => (float) $snap['discount_percent'],
                    'net_amount' => (float) $snap['net_amount'],
                    'vat_enabled' => (bool) $snap['vat_enabled'],
                    'vat_rate' => (float) $snap['vat_rate'],
                    'vat_amount' => (float) $snap['vat_amount'],
                    'gross_amount' => (float) $snap['gross_amount'],
                    'price' => (float) $snap['gross_amount'],
                    'max_students' => $snap['max_students'],
                    'ai_monthly_limit' => $snap['ai_monthly_limit'],
                    'toolkits_count' => count($snap['allowed_toolkit_keys'] ?? []),
                    'features' => $snap['custom_features'] ?: ($p->features ?? []),
                    'is_featured' => (bool) $p->is_featured,
                ];
            })
            ->values()
        : [];

    $currentSubscription = null;
    if (auth()->check() && auth()->user()->school_id) {
        $userSchool = auth()->user()->school()->with(['subscriptionPlan', 'scheduledPlan'])->first();
        if ($userSchool) {
            $currentPlanPrice = (float) ($userSchool->subscription_price
                ?? ($userSchool->subscription_plan_snapshot['gross_amount'] ?? $userSchool->subscriptionPlan?->price ?? 0));
            $currentSubscription = [
                'school_id' => $userSchool->id,
                'school_name' => $userSchool->name,
                'plan_id' => $userSchool->subscription_plan_id,
                'plan_name' => $userSchool->subscriptionPlan?->name ?? ($userSchool->subscription_plan_snapshot['name'] ?? null),
                'plan_price' => $currentPlanPrice,
                'scheduled_plan_id' => $userSchool->scheduled_plan_id,
                'scheduled_plan_name' => $userSchool->scheduledPlan?->name,
                'scheduled_plan_effective_at' => $userSchool->scheduled_plan_effective_at?->toDateString(),
                'is_active' => $userSchool->hasActiveAccess(),
                'is_expired' => $userSchool->isSubscriptionExpired(),
                'is_trial' => (bool) $userSchool->is_trial,
                'ends_at' => $userSchool->subscription_ends_at?->toDateString(),
            ];
        }
    }

    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'plans' => $plans,
        'currentSubscription' => $currentSubscription,
        'landingConfig' => config('landing'),
    ]);
});

// Shared Authenticated Notifications API (للمدير، الوكيل، المرشد، الإداري، والسوبر أدمن)
Route::middleware('auth')->prefix('notifications')->name('notifications.')->group(function () {
    Route::get('/', [UserNotificationController::class, 'index'])->name('index');
    Route::post('/mark-all-read', [UserNotificationController::class, 'markAllRead'])->name('mark-all-read');
    Route::post('/{id}/read', [UserNotificationController::class, 'markRead'])->name('read');
});

// Self-Service School Subscription Wizard + Stripe Checkout (يتطلب تسجيل الدخول / إنشاء حساب أولاً)
Route::middleware(['auth', 'throttle:checkout'])->prefix('subscribe')->name('subscribe.')->group(function () {
    Route::get('/', [SelfSubscriptionController::class, 'show'])->name('show');
    Route::post('/preview-contract', [SelfSubscriptionController::class, 'previewContract'])->name('preview-contract');
    Route::post('/checkout', [SelfSubscriptionController::class, 'startCheckout'])->name('checkout');
    Route::post('/schedule-downgrade', [SelfSubscriptionController::class, 'scheduleDowngrade'])->name('schedule-downgrade');
    Route::delete('/schedule-downgrade', [SelfSubscriptionController::class, 'cancelScheduledDowngrade'])->name('cancel-downgrade');
    Route::get('/stripe/success', [SelfSubscriptionController::class, 'stripeSuccess'])->name('stripe.success');
    Route::get('/stripe/cancel', [SelfSubscriptionController::class, 'stripeCancel'])->name('stripe.cancel');
});

// 42-Day Post-Expiration Data Export Grace Portal (Principal only when expired within 42 days)
Route::middleware('auth')->prefix('principal/subscription-expired')->name('principal.subscription-expired.')->group(function () {
    Route::get('/', [\App\Http\Controllers\Principal\SubscriptionExpiredController::class, 'show'])->name('show');
    Route::get('/export', [\App\Http\Controllers\Principal\SubscriptionExpiredController::class, 'exportData'])
        ->middleware('throttle:data-export')
        ->name('export');
});

// Public Read-Only Ihsan Transparency Board (لوحة الشفافية العامة لمنصة إحسان - للاطلاع فقط)
Route::get('/ihsan/{publicToken}', [IhsanController::class, 'publicBoard'])
    ->middleware('throttle:public-portal-read')
    ->name('ihsan.public-board');

// Public WhatsApp External Signature & Self-Update Portals (بدون تسجيل دخول)
Route::get('/forms/sign/{token}', [ExternalWhatsAppPortalController::class, 'showFormSign'])
    ->middleware('throttle:public-portal-read')
    ->name('public.forms.sign');
Route::post('/forms/sign/{token}', [ExternalWhatsAppPortalController::class, 'submitFormSign'])
    ->middleware('throttle:public-portal-write')
    ->name('public.forms.sign.submit');
Route::get('/update/{type}/{token}', [ExternalWhatsAppPortalController::class, 'showSelfUpdate'])
    ->whereIn('type', ['teacher', 'vice_principal', 'counselor', 'admin_staff', 'student'])
    ->middleware('throttle:public-portal-read')
    ->name('public.self-update');
Route::post('/update/{type}/{token}', [ExternalWhatsAppPortalController::class, 'submitSelfUpdate'])
    ->whereIn('type', ['teacher', 'vice_principal', 'counselor', 'admin_staff', 'student'])
    ->middleware('throttle:public-portal-write')
    ->name('public.self-update.submit');

Route::get('/dashboard', function () {
    $user = auth()->user();
    if ($user?->isSuperAdmin()) {
        return redirect()->route('super-admin.dashboard');
    }
    if ($user?->isPrincipal()) {
        return redirect()->route('principal.dashboard');
    }
    if ($user?->isVicePrincipal()) {
        return redirect()->route('vice-principal.dashboard');
    }
    if ($user?->isCounselor()) {
        return redirect()->route('counselor.dashboard');
    }
    if ($user?->isAdminStaff()) {
        return redirect()->route('admin-staff.dashboard');
    }
    if ($user?->isTeacher()) {
        return redirect()->route('teacher.dashboard');
    }
    if ($user?->isGuard()) {
        return redirect()->route('guard.dashboard');
    }
    if ($user?->isStudent()) {
        return redirect()->route('student.dashboard');
    }
    if ($user?->isParent()) {
        return redirect()->route('parent.dashboard');
    }
    if ($user?->isJudge()) {
        return redirect()->route('judge.dashboard');
    }

    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    Route::post('/compliance/accept', [ComplianceCenterController::class, 'accept'])->name('compliance.accept');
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

    // Phase 15: Marketers Hub & 16 Education Directorates Correspondence
    Route::prefix('marketers')->name('marketers.')->group(function () {
        Route::get('/', [MarketerHubController::class, 'index'])->name('index');
        Route::get('/data', [MarketerHubController::class, 'data'])->name('data');
        Route::post('/{affiliate}/rotate-code', [MarketerHubController::class, 'rotateCode'])->name('rotate-code');
        Route::post('/correspondence', [MarketerHubController::class, 'storeCorrespondence'])->name('correspondence.store');
    });

    // Phase 15: Owner Finance (CAPEX/OPEX) & Electronic Binding Contracts
    Route::prefix('owner-finance')->name('owner-finance.')->group(function () {
        Route::get('/', [OwnerFinanceController::class, 'index'])->name('index');
        Route::get('/data', [OwnerFinanceController::class, 'data'])->name('data');
        Route::post('/expenses', [OwnerFinanceController::class, 'storeExpense'])->name('expenses.store');
        Route::delete('/expenses/{expense}', [OwnerFinanceController::class, 'destroyExpense'])->name('expenses.destroy');
        Route::post('/contracts', [OwnerFinanceController::class, 'storeContract'])->name('contracts.store');
    });

    // Dynamic Plans Management (إدارة الباقات الديناميكية)
    Route::prefix('plans')->name('plans.')->group(function () {
        Route::get('/', [PlanController::class, 'index'])->name('index');
        Route::get('/data', [PlanController::class, 'data'])->name('data');
        Route::post('/', [PlanController::class, 'store'])->name('store');
        Route::put('/{plan}', [PlanController::class, 'update'])->name('update');
        Route::patch('/{plan}/toggle', [PlanController::class, 'toggle'])->name('toggle');
        Route::post('/{plan}/duplicate', [PlanController::class, 'duplicate'])->name('duplicate');
        Route::delete('/{plan}', [PlanController::class, 'destroy'])->name('destroy');
    });

    // Contract Template & Frozen School Contracts (مسودة العقد الإلكتروني والعقود)
    Route::prefix('contracts')->name('contracts.')->group(function () {
        Route::get('/', [ContractTemplateController::class, 'index'])->name('index');
        Route::put('/template', [ContractTemplateController::class, 'saveTemplate'])->name('template.save');
        Route::post('/{contract}/activate', [ContractTemplateController::class, 'activateSchool'])->name('activate');
    });

    // Internal SuperAdmin Notifications (نظام الإشعارات الداخلي)
    Route::prefix('notifications')->name('notifications.')->group(function () {
        Route::get('/', [NotificationController::class, 'index'])->name('index');
        Route::post('/mark-all-read', [NotificationController::class, 'markAllRead'])->name('mark-all-read');
        Route::post('/{id}/read', [NotificationController::class, 'markRead'])->name('read');
    });

    // SuperAdmin Owner Signature (صفحة توقيع المالك)
    Route::prefix('signature')->name('signature.')->group(function () {
        Route::get('/', [SignatureController::class, 'index'])->name('index');
        Route::post('/', [SignatureController::class, 'update'])->name('update');
        Route::delete('/', [SignatureController::class, 'destroy'])->name('destroy');
    });

    // Sales & Profits Analytics (صفحة المبيعات والأرباح والرسوم البيانية)
    Route::prefix('sales-analytics')->name('sales-analytics.')->group(function () {
        Route::get('/', [SalesAnalyticsController::class, 'index'])->name('index');
        Route::get('/data', [SalesAnalyticsController::class, 'data'])->name('data');
    });

    // Schools Management (supports both Inertia and Axios JSON)
    Route::get('/schools', [SchoolController::class, 'index'])->name('schools');
    Route::post('/schools/preview-contract', [SchoolController::class, 'previewContract'])->name('schools.preview-contract');
    Route::post('/schools/wizard', [SchoolController::class, 'storeWizard'])->name('schools.wizard');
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
Route::middleware(['auth', 'principal', 'toolkit'])->prefix('principal')->name('principal.')->group(function () {
    Route::get('/dashboard', [PrincipalDashboardController::class, 'index'])->name('dashboard');

    // School Member Files & Dossiers (ملفات منسوبي المدرسة)
    Route::prefix('member-files')->name('member-files.')->group(function () {
        Route::get('/', [MemberFilesController::class, 'index'])->name('index');
        Route::get('/list', [MemberFilesController::class, 'list'])->name('list');
        Route::get('/{category}/{id}', [MemberFilesController::class, 'show'])->name('show');
    });

    // Principal Daily Schedule Monitor & Direct Absence Inquiries
    Route::prefix('absence-inquiries')->name('absence-inquiries.')->group(function () {
        Route::get('/daily-monitor', [PrincipalTeacherAbsenceInquiryController::class, 'dailyMonitor'])->name('daily-monitor');
        Route::post('/', [PrincipalTeacherAbsenceInquiryController::class, 'store'])->name('store');
        Route::get('/{inquiry}/attachment', [PrincipalTeacherAbsenceInquiryController::class, 'attachment'])->name('attachment');
    });

    // Principal Settings (إعدادات الختم المدرسي والتوقيع اليدوي)
    Route::prefix('settings')->name('settings.')->group(function () {
        Route::get('/', [SettingsController::class, 'index'])->name('index');
        Route::get('/stamp', [SettingsController::class, 'showStamp'])->name('stamp');
        Route::post('/stamp', [SettingsController::class, 'uploadStamp'])->name('stamp.upload');
        Route::delete('/stamp', [SettingsController::class, 'deleteStamp'])->name('stamp.delete');
        Route::post('/signature', [SettingsController::class, 'updateSignature'])->name('signature.update');
        Route::delete('/signature', [SettingsController::class, 'deleteSignature'])->name('signature.delete');
        Route::put('/identity', [SettingsController::class, 'updateIdentity'])->name('identity.update');
        Route::get('/export-data', [SettingsController::class, 'exportSchoolData'])->name('export-data');
        Route::post('/branches', [SettingsController::class, 'storeBranch'])->name('branches.store');
        Route::put('/branches/{branch}', [SettingsController::class, 'updateBranch'])->name('branches.update');
        Route::delete('/branches/{branch}', [SettingsController::class, 'deleteBranch'])->name('branches.delete');
        Route::get('/branches/{branch}/stamp', [SettingsController::class, 'showBranchStamp'])->name('branches.stamp');
        Route::post('/branches/{branch}/stamp', [SettingsController::class, 'uploadBranchStamp'])->name('branches.stamp.upload');
        Route::delete('/branches/{branch}/stamp', [SettingsController::class, 'deleteBranchStamp'])->name('branches.stamp.delete');
        Route::put('/ai', [SettingsController::class, 'updateAiSettings'])->name('ai.update');
        Route::post('/ai/test', [SettingsController::class, 'testAiConnection'])->name('ai.test');
        Route::delete('/ai/key', [SettingsController::class, 'deleteAiKey'])->name('ai.key.delete');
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
        Route::post('/ai-suggest', [TimetableController::class, 'aiSuggest'])->name('ai-suggest');
        Route::post('/ai-apply', [TimetableController::class, 'aiApply'])->name('ai-apply');
        Route::get('/fairness-audit', [TimetableController::class, 'fairnessAudit'])->name('fairness-audit');
        Route::post('/simulate-absence', [TimetableController::class, 'simulateAbsence'])->name('simulate-absence');
        Route::post('/approval/advance', [TimetableController::class, 'advanceApproval'])->name('approval.advance');
        Route::post('/period-alerts', [TimetableController::class, 'savePeriodAlertSettings'])->name('period-alerts.save');
        Route::post('/period-alerts/test', [TimetableController::class, 'testPeriodAlert'])->name('period-alerts.test');
        Route::get('/available-teachers', [TimetableController::class, 'availableTeachers'])->name('available-teachers');
        Route::post('/assign-substitute', [TimetableController::class, 'assignSubstituteAndMarkAbsent'])->name('assign-substitute');
        Route::get('/classroom-visits', [\App\Http\Controllers\Principal\ClassroomVisitController::class, 'list'])->name('classroom-visits.list');
        Route::post('/classroom-visits', [\App\Http\Controllers\Principal\ClassroomVisitController::class, 'store'])->name('classroom-visits.store');
        Route::post('/classroom-visits/auto-generate', [\App\Http\Controllers\Principal\ClassroomVisitController::class, 'autoGenerate'])->name('classroom-visits.auto-generate');
        Route::put('/classroom-visits/{visit}', [\App\Http\Controllers\Principal\ClassroomVisitController::class, 'update'])->name('classroom-visits.update');
        Route::delete('/classroom-visits/{visit}', [\App\Http\Controllers\Principal\ClassroomVisitController::class, 'destroy'])->name('classroom-visits.destroy');

        Route::post('/classrooms/sync-from-students', [ClassroomController::class, 'syncFromStudents'])->name('classrooms.sync');
        Route::post('/classrooms', [ClassroomController::class, 'store'])->name('classrooms.store');
        Route::delete('/classrooms/{classroom}', [ClassroomController::class, 'destroy'])->name('classrooms.destroy');

        Route::get('/waiting/suggestions', [WaitingAssignmentController::class, 'suggestions'])->name('waiting.suggestions');
        Route::post('/waiting', [WaitingAssignmentController::class, 'store'])->name('waiting.store');
        Route::delete('/waiting/{waiting}', [WaitingAssignmentController::class, 'destroy'])->name('waiting.destroy');

        Route::post('/duties', [DailyDutyController::class, 'store'])->name('duties.store');
        Route::post('/duties/auto-distribute', [DailyDutyController::class, 'autoDistribute'])->name('duties.auto-distribute');
        Route::delete('/duties/{duty}', [DailyDutyController::class, 'destroy'])->name('duties.destroy');
        Route::get('/available-teachers', [TimetableController::class, 'availableTeachers'])->name('available-teachers');
        Route::post('/assign-substitute', [TimetableController::class, 'assignSubstituteAndMarkAbsent'])->name('assign-substitute');
        Route::get('/classroom-visits', [\App\Http\Controllers\Principal\ClassroomVisitController::class, 'list'])->name('classroom-visits.list');
        Route::post('/classroom-visits', [\App\Http\Controllers\Principal\ClassroomVisitController::class, 'store'])->name('classroom-visits.store');
        Route::put('/classroom-visits/{visit}', [\App\Http\Controllers\Principal\ClassroomVisitController::class, 'update'])->name('classroom-visits.update');
    });

    // Interactive Labs & Learning Resources Booking (حجز المعامل ومصادر التعلم)
    Route::prefix('labs-resources')->name('labs-resources.')->group(function () {
        Route::get('/', [ResourceBookingController::class, 'index'])->name('index');
        Route::get('/records', [ResourceBookingController::class, 'list'])->name('list');
        Route::post('/resources', [ResourceBookingController::class, 'storeResource'])->name('resources.store');
        Route::put('/resources/{resource}', [ResourceBookingController::class, 'updateResource'])->name('resources.update');
        Route::delete('/resources/{resource}', [ResourceBookingController::class, 'destroyResource'])->name('resources.destroy');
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
        Route::post('/simulate-visit', [SchoolExcellenceController::class, 'simulateVisit'])->name('simulate-visit');
        Route::put('/indicators/{indicator}/sla', [SchoolExcellenceController::class, 'updateSla'])->name('indicators.sla');
        Route::post('/seed-defaults', [SchoolExcellenceController::class, 'seedDefaults'])->name('seed-defaults');
        Route::post('/indicators', [SchoolExcellenceController::class, 'storeIndicator'])->name('indicators.store');
        Route::put('/indicators/{indicator}', [SchoolExcellenceController::class, 'updateIndicator'])->name('indicators.update');
        Route::delete('/indicators/{indicator}', [SchoolExcellenceController::class, 'destroyIndicator'])->name('indicators.destroy');
        Route::post('/evidences', [SchoolExcellenceController::class, 'storeEvidence'])->name('evidences.store');
        Route::get('/evidences/{evidence}/file', [SchoolExcellenceController::class, 'showEvidenceFile'])->name('evidences.file');
        Route::delete('/evidences/{evidence}', [SchoolExcellenceController::class, 'destroyEvidence'])->name('evidences.destroy');
        Route::post('/actions', [SchoolExcellenceController::class, 'storeAction'])->name('actions.store');
        Route::put('/actions/{action}', [SchoolExcellenceController::class, 'updateAction'])->name('actions.update');
        Route::delete('/actions/{action}', [SchoolExcellenceController::class, 'destroyAction'])->name('actions.destroy');
    });

    // Smart School Radio (الإذاعة المدرسية الذكية)
    Route::prefix('radio')->name('radio.')->group(function () {
        Route::get('/', [SchoolRadioController::class, 'index'])->name('index');
        Route::get('/records', [SchoolRadioController::class, 'list'])->name('list');
        Route::post('/ai-generate', [SchoolRadioController::class, 'aiGenerate'])->name('ai-generate');
        Route::post('/templates', [SchoolRadioController::class, 'storeTemplate'])->name('templates.store');
        Route::delete('/templates/{template}', [SchoolRadioController::class, 'destroyTemplate'])->name('templates.destroy');
        Route::post('/', [SchoolRadioController::class, 'store'])->name('store');
        Route::post('/{broadcast}/save-to-library', [SchoolRadioController::class, 'saveToLibrary'])->name('save-to-library');
        Route::put('/{broadcast}', [SchoolRadioController::class, 'update'])->name('update');
        Route::delete('/{broadcast}', [SchoolRadioController::class, 'destroy'])->name('destroy');
    });

    // Curriculum Portal (بوابة المناهج والخطط الفصلية)
    Route::prefix('curriculum-portal')->name('curriculum-portal.')->group(function () {
        Route::get('/', [CurriculumPortalController::class, 'index'])->name('index');
        Route::get('/records', [CurriculumPortalController::class, 'list'])->name('list');
        Route::get('/subjects', [CurriculumPortalController::class, 'listSubjects'])->name('subjects.index');
        Route::post('/subjects', [CurriculumPortalController::class, 'storeSubject'])->name('subjects.store');
        Route::delete('/subjects/{subject}', [CurriculumPortalController::class, 'destroySubject'])->name('subjects.destroy');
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
        Route::post('/{meeting}/auto-attend', [MeetingRoomController::class, 'recordAutoAttendance'])->name('auto-attend');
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
        Route::post('/{workshop}/auto-attend', [TrainingHallController::class, 'recordAutoAttendance'])->name('auto-attend');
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
        Route::post('/exams/{exam}/grade-image', [SmartExamController::class, 'gradeFromImage'])->name('exams.grade-image');
        Route::delete('/submissions/{submission}', [SmartExamController::class, 'destroySubmission'])->name('submissions.destroy');
        Route::get('/exams/{exam}/export', [SmartExamController::class, 'exportCsv'])->name('exams.export');
    });

    // School WhatsApp Hub (GOWA QR + Notifications + External Sign & Self-Update Links)
    Route::prefix('whatsapp')->name('whatsapp.')->group(function () {
        Route::get('/', [WhatsAppHubController::class, 'index'])->name('index');
        Route::get('/data', [WhatsAppHubController::class, 'data'])->name('data');
        Route::post('/connect', [WhatsAppHubController::class, 'connect'])->name('connect');
        Route::get('/status', [WhatsAppHubController::class, 'status'])->name('status');
        Route::post('/disconnect', [WhatsAppHubController::class, 'disconnect'])->name('disconnect');
        Route::post('/send', [WhatsAppHubController::class, 'sendMessage'])->name('send');
        Route::post('/sign-links', [WhatsAppHubController::class, 'createSignLink'])->name('sign-links.store');
        Route::post('/self-updates', [WhatsAppHubController::class, 'createSelfUpdateLink'])->name('self-updates.store');
        Route::post('/self-updates/bulk', [WhatsAppHubController::class, 'sendBulkSelfUpdates'])->name('self-updates.bulk');
        Route::post('/self-updates/bulk-review', [WhatsAppHubController::class, 'bulkReviewSelfUpdates'])->name('self-updates.bulk-review');
        Route::post('/self-updates/{selfUpdate}/approve', [WhatsAppHubController::class, 'approveSelfUpdate'])->name('self-updates.approve');
        Route::post('/self-updates/{selfUpdate}/reject', [WhatsAppHubController::class, 'rejectSelfUpdate'])->name('self-updates.reject');
    });

    // AI Assistant (مساعد الذكاء الاصطناعي Gemini API مع حدود الاستخدام الشهري)
    Route::prefix('ai-assistant')->name('ai-assistant.')->group(function () {
        Route::get('/', [AiAssistantController::class, 'index'])->name('index');
        Route::get('/data', [AiAssistantController::class, 'data'])->name('data');
        Route::post('/generate', [AiAssistantController::class, 'generate'])
            ->middleware('throttle:ai-generation')
            ->name('generate');
        Route::delete('/{generation}', [AiAssistantController::class, 'destroy'])->name('destroy');
    });

    // Specialized Student Care (التطوع 40 ساعة + العيادة الصحية + التربية الخاصة IEP)
    Route::get('/school-health', fn () => Inertia::render('Principal/SchoolHealth/Index'))->name('school-health.index');
    Route::prefix('student-care')->name('student-care.')->group(function () {
        Route::get('/', [StudentCareController::class, 'index'])->name('index');
        Route::get('/data', [StudentCareController::class, 'data'])->name('data');
        Route::post('/volunteers', [StudentCareController::class, 'storeVolunteer'])->name('volunteers.store');
        Route::delete('/volunteers/{volunteer}', [StudentCareController::class, 'destroyVolunteer'])->name('volunteers.destroy');
        Route::post('/health', [StudentCareController::class, 'storeHealth'])->name('health.store');
        Route::post('/health/{health}/escalate-nabbih', [StudentCareController::class, 'escalateHealthToNabbih'])->name('health.escalate-nabbih');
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

    // Nabbih Early Warning System (نظام نَبِّهْ للإنذار المبكر)
    Route::prefix('early-warning')->name('early-warning.')->group(function () {
        Route::get('/', [EarlyWarningController::class, 'index'])->name('index');
        Route::get('/data', [EarlyWarningController::class, 'data'])->name('data');
        Route::post('/auto-scan', [EarlyWarningController::class, 'autoScan'])->name('auto-scan');
        Route::post('/', [EarlyWarningController::class, 'store'])->name('store');
        Route::put('/{warning}', [EarlyWarningController::class, 'update'])->name('update');
        Route::post('/{warning}/notify', [EarlyWarningController::class, 'notifyParent'])->name('notify');
        Route::delete('/{warning}', [EarlyWarningController::class, 'destroy'])->name('destroy');
    });

    // School Media & Institutional Communication (الإعلام المدرسي والاتصال المؤسسي)
    Route::prefix('school-media')->name('school-media.')->group(function () {
        Route::get('/', [SchoolMediaController::class, 'index'])->name('index');
        Route::get('/records', [SchoolMediaController::class, 'list'])->name('list');
        Route::post('/', [SchoolMediaController::class, 'store'])->name('store');
        Route::delete('/{post}', [SchoolMediaController::class, 'destroy'])->name('destroy');
    });

    // Digital Library & Knowledge Repository (المكتبة الرقمية ومستودع المعرفة)
    Route::prefix('digital-library')->name('digital-library.')->group(function () {
        Route::get('/', [DigitalLibraryController::class, 'index'])->name('index');
        Route::get('/records', [DigitalLibraryController::class, 'list'])->name('list');
        Route::get('/reference', [DigitalLibraryController::class, 'referenceList'])->name('reference.list');
        Route::get('/reference/{refId}/download', [DigitalLibraryController::class, 'downloadReference'])->name('reference.download');
        Route::post('/', [DigitalLibraryController::class, 'store'])->name('store');
        Route::post('/{resource}/download', [DigitalLibraryController::class, 'trackDownload'])->name('download');
        Route::delete('/{resource}', [DigitalLibraryController::class, 'destroy'])->name('destroy');
    });

    // Regulatory Compliance & Disclaimer Center (مركز التوافق التنظيمي وإخلاء المسؤولية)
    Route::get('/compliance-center', [ComplianceCenterController::class, 'index'])->name('compliance-center.index');

    // National Excellence & Innovation Program (برنامج مِدراك الوطني للتميز والابتكار)
    Route::prefix('national-excellence')->name('national-excellence.')->group(function () {
        Route::get('/', [\App\Http\Controllers\Principal\NationalExcellenceController::class, 'index'])->name('index');
        Route::post('/submissions', [\App\Http\Controllers\Principal\NationalExcellenceController::class, 'store'])->name('submissions.store');
        Route::post('/submissions/{submission}/appeal', [\App\Http\Controllers\Principal\NationalExcellenceController::class, 'appeal'])->name('submissions.appeal');
    });

    // Phase 11: Qudurat & Tahsili Academy Management (أكاديمية القدرات والتحصيلي)
    Route::prefix('qudurat-academy')->name('qudurat-academy.')->group(function () {
        Route::get('/', [QuduratAcademyController::class, 'index'])->name('index');
        Route::get('/data', [QuduratAcademyController::class, 'data'])->name('data');
        Route::post('/questions', [QuduratAcademyController::class, 'storeQuestion'])->name('questions.store');
        Route::post('/seed-defaults', [QuduratAcademyController::class, 'seedDefaults'])->name('seed-defaults');
        Route::delete('/questions/{question}', [QuduratAcademyController::class, 'destroyQuestion'])->name('questions.destroy');
    });

    // Phase 13: Toolkits & Principal Delegation Matrix (إدارة الحقائب التنظيمية وصلاحيات المدير)
    Route::prefix('toolkits')->name('toolkits.')->group(function () {
        Route::get('/', [ToolkitController::class, 'index'])->name('index');
        Route::get('/data', [ToolkitController::class, 'data'])->name('data');
        Route::put('/{toolkitKey}', [ToolkitController::class, 'update'])->name('update');
        Route::post('/reset-defaults', [ToolkitController::class, 'resetDefaults'])->name('reset-defaults');
    });
    // Comprehensive School Bags & Records Registry (السجل الشامل للحقائب المدرسية: 14 حقيبة / 137 فرعية / 892 سجلاً)
    Route::prefix('bags-registry')->name('bags-registry.')->group(function () {
        Route::get('/', [BagsRegistryController::class, 'index'])->name('index');
        Route::get('/catalog', [BagsRegistryController::class, 'catalog'])->name('catalog');
        Route::get('/records', [BagsRegistryController::class, 'records'])->name('records.index');
        Route::post('/records', [BagsRegistryController::class, 'store'])->name('records.store');
        Route::put('/records/{schoolBagRecord}', [BagsRegistryController::class, 'update'])->name('records.update');
        Route::delete('/records/{schoolBagRecord}', [BagsRegistryController::class, 'destroy'])->name('records.destroy');
    });
    // Toolkit 17: Intellectual Awareness Bag (حقيبة مِدراك للوعي الفكري)
    Route::prefix('intellectual-awareness')->name('intellectual-awareness.')->group(function () {
        Route::get('/', [IntellectualAwarenessController::class, 'index'])->name('index');
        Route::get('/data', [IntellectualAwarenessController::class, 'data'])->name('data');
        Route::put('/weeks/{week}', [IntellectualAwarenessController::class, 'updatePlanWeek'])->name('weeks.update');
        Route::post('/scenarios', [IntellectualAwarenessController::class, 'storeScenario'])->name('scenarios.store');
        Route::post('/bulletins/{bulletin}/dispatch', [IntellectualAwarenessController::class, 'dispatchBulletin'])->name('bulletins.dispatch');
        Route::post('/surveys', [IntellectualAwarenessController::class, 'storeSurvey'])->name('surveys.store');
        Route::post('/cases', [IntellectualAwarenessController::class, 'storeCase'])->name('cases.store');
        Route::put('/cases/{case}', [IntellectualAwarenessController::class, 'updateCase'])->name('cases.update');
        Route::post('/crises/log', [IntellectualAwarenessController::class, 'logCrisis'])->name('crises.log');
        Route::get('/audit/export', [IntellectualAwarenessController::class, 'exportAuditCsv'])->name('audit.export');
    });
    // Toolkit 05: Exam Control & 110 Models Center (حقيبة سجلات الاختبارات والكنترول)
    Route::prefix('exam-control')->name('exam-control.')->group(function () {
        Route::get('/', [ExamControlCenterController::class, 'index'])->name('index');
        Route::get('/data', [ExamControlCenterController::class, 'data'])->name('data');
        Route::post('/meta', [ExamControlCenterController::class, 'saveMeta'])->name('meta.save');
        Route::post('/records', [ExamControlCenterController::class, 'saveRecord'])->name('records.save');
        Route::delete('/records/{schoolBagRecord}', [ExamControlCenterController::class, 'destroyRecord'])->name('records.destroy');
        Route::post('/import', [ExamControlCenterController::class, 'importRoster'])->name('import');
    });

    // Phase 14: Daily Operations Room & AI Governor (غرفة العمليات اليومية ومؤشر الحاكم الذكي)
    Route::prefix('daily-operations')->name('daily-operations.')->group(function () {
        Route::get('/', [DailyOperationsController::class, 'index'])->name('index');
        Route::get('/data', [DailyOperationsController::class, 'data'])->name('data');
        Route::post('/', [DailyOperationsController::class, 'store'])->name('store');
        Route::delete('/{log}', [DailyOperationsController::class, 'destroy'])->name('destroy');
    });

    // Phase 14: Start of Year, Staff Discipline & Professional Development Bag
    Route::prefix('professional-bag')->name('professional-bag.')->group(function () {
        Route::get('/', [ProfessionalBagController::class, 'index'])->name('index');
        Route::get('/records', [ProfessionalBagController::class, 'list'])->name('list');
        Route::post('/seed-defaults', [ProfessionalBagController::class, 'seedDefaults'])->name('seed-defaults');
        Route::post('/', [ProfessionalBagController::class, 'store'])->name('store');
        Route::put('/{item}', [ProfessionalBagController::class, 'update'])->name('update');
        Route::delete('/{item}', [ProfessionalBagController::class, 'destroy'])->name('destroy');
    });

    // Phase 14: Evidence-to-ETEC Matrix + 23 Innovative KPIs
    Route::prefix('evidence-matrix')->name('evidence-matrix.')->group(function () {
        Route::get('/', [EvidenceMatrixController::class, 'index'])->name('index');
        Route::get('/data', [EvidenceMatrixController::class, 'data'])->name('data');
        Route::post('/seed-innovative', [EvidenceMatrixController::class, 'seedInnovative'])->name('seed-innovative');
        Route::put('/innovative/{kpi}', [EvidenceMatrixController::class, 'updateInnovative'])->name('update-innovative');
    });

    // Phase 14: School Fund 17 Axes (الصندوق المدرسي 17 محوراً)
    Route::prefix('school-fund-axes')->name('school-fund-axes.')->group(function () {
        Route::get('/', [SchoolFundAxesController::class, 'index'])->name('index');
        Route::get('/data', [SchoolFundAxesController::class, 'data'])->name('data');
        Route::post('/seed-defaults', [SchoolFundAxesController::class, 'seedDefaults'])->name('seed-defaults');
        Route::put('/{axis}', [SchoolFundAxesController::class, 'update'])->name('update');
    });

    // Phase 12: Family Advisor & Irtiqaa Cards (المستشار الأسري وبطاقات التقدم «ارتقاء»)
    Route::prefix('family-irtiqaa')->name('family-irtiqaa.')->group(function () {
        Route::get('/', [FamilyIrtiqaaController::class, 'index'])->name('index');
        Route::get('/records', [FamilyIrtiqaaController::class, 'list'])->name('list');
        Route::post('/', [FamilyIrtiqaaController::class, 'store'])->name('store');
        Route::post('/{card}/send-whatsapp', [FamilyIrtiqaaController::class, 'sendWhatsApp'])->name('send-whatsapp');
        Route::delete('/{card}', [FamilyIrtiqaaController::class, 'destroy'])->name('destroy');
    });

    // Phase 12: Early Childhood Structured Play & Sensory Lab (مختبر الطفولة المبكرة)
    Route::prefix('early-childhood')->name('early-childhood.')->group(function () {
        Route::get('/', [EarlyChildhoodController::class, 'index'])->name('index');
        Route::get('/records', [EarlyChildhoodController::class, 'list'])->name('list');
        Route::post('/', [EarlyChildhoodController::class, 'store'])->name('store');
        Route::post('/seed-defaults', [EarlyChildhoodController::class, 'seedDefaults'])->name('seed-defaults');
        Route::delete('/{activity}', [EarlyChildhoodController::class, 'destroy'])->name('destroy');
    });

    // Phase 12: Specialized Training Labs (محاكي الإنجليزية + المختبر العلمي + التعليم المهني)
    Route::prefix('specialized-labs')->name('specialized-labs.')->group(function () {
        Route::get('/', [SpecializedLabsController::class, 'index'])->name('index');
        Route::get('/records', [SpecializedLabsController::class, 'list'])->name('list');
        Route::post('/', [SpecializedLabsController::class, 'store'])->name('store');
        Route::post('/seed-defaults', [SpecializedLabsController::class, 'seedDefaults'])->name('seed-defaults');
        Route::delete('/{module}', [SpecializedLabsController::class, 'destroy'])->name('destroy');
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
        Route::post('/students/{student}/provision-account', [StudentController::class, 'provisionAccount'])->name('students.provision-account');
        Route::delete('/students/{student}', [StudentController::class, 'destroy'])->name('students.destroy');
    });

    // Principal Approval Queue (طلبات اعتماد الوكلاء)
    Route::prefix('approvals')->name('approvals.')->group(function () {
        Route::get('/', [PrincipalApprovalController::class, 'index'])->name('index');
        Route::get('/records', [PrincipalApprovalController::class, 'list'])->name('records.list');
        Route::get('/records/{schoolFormRecord}', [PrincipalApprovalController::class, 'show'])->name('records.show');
        Route::post('/records/{schoolFormRecord}/approve', [PrincipalApprovalController::class, 'approve'])->name('records.approve');
        Route::post('/records/{schoolFormRecord}/return', [PrincipalApprovalController::class, 'returnForEdit'])->name('records.return');

        // Teacher Absence Inquiries forwarded by Vice Principal
        Route::get('/absence-inquiries', [PrincipalTeacherAbsenceInquiryController::class, 'index'])->name('absence-inquiries.index');
        Route::post('/absence-inquiries/{inquiry}/review', [PrincipalTeacherAbsenceInquiryController::class, 'review'])->name('absence-inquiries.review');
    });
});

// Vice Principal Dashboard (لوحة تحكم وكيل المدرسة)
Route::middleware(['auth', 'vice_principal', 'toolkit'])->prefix('vice-principal')->name('vice-principal.')->group(function () {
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
        Route::get('/available-teachers', [TimetableController::class, 'availableTeachers'])->name('available-teachers');
        Route::post('/assign-substitute', [TimetableController::class, 'assignSubstituteAndMarkAbsent'])->name('assign-substitute');
        Route::get('/classroom-visits', [\App\Http\Controllers\Principal\ClassroomVisitController::class, 'list'])->name('classroom-visits.list');
        Route::post('/classroom-visits', [\App\Http\Controllers\Principal\ClassroomVisitController::class, 'store'])->name('classroom-visits.store');
        Route::put('/classroom-visits/{visit}', [\App\Http\Controllers\Principal\ClassroomVisitController::class, 'update'])->name('classroom-visits.update');
    });

    // VP Labs & Learning Resources Booking (حجز المعامل ومصادر التعلم)
    Route::prefix('labs-resources')->name('labs-resources.')->group(function () {
        Route::get('/', [ResourceBookingController::class, 'index'])->name('index');
        Route::get('/records', [ResourceBookingController::class, 'list'])->name('list');
        Route::post('/resources', [ResourceBookingController::class, 'storeResource'])->name('resources.store');
        Route::put('/resources/{resource}', [ResourceBookingController::class, 'updateResource'])->name('resources.update');
        Route::delete('/resources/{resource}', [ResourceBookingController::class, 'destroyResource'])->name('resources.destroy');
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

    // VP Teacher Absence & Lateness Inquiries (استفسارات غياب وتأخر المعلمين عبر واتساب)
    Route::prefix('absence-inquiries')->name('absence-inquiries.')->group(function () {
        Route::get('/', [VicePrincipalTeacherAbsenceInquiryController::class, 'index'])->name('index');
        Route::get('/daily-monitor', [VicePrincipalTeacherAbsenceInquiryController::class, 'dailyMonitor'])->name('daily-monitor');
        Route::post('/', [VicePrincipalTeacherAbsenceInquiryController::class, 'store'])->name('store');
        Route::get('/{inquiry}/attachment', [VicePrincipalTeacherAbsenceInquiryController::class, 'attachment'])->name('attachment');
        Route::post('/{inquiry}/forward', [VicePrincipalTeacherAbsenceInquiryController::class, 'forward'])->name('forward');
        Route::delete('/{inquiry}', [VicePrincipalTeacherAbsenceInquiryController::class, 'destroy'])->name('destroy');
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

// Public Teacher Absence & Lateness Inquiry Excuse Portal (رابط كتابة عذر الغياب/التأخر للمعلم عبر واتساب)
Route::get('/absence-inquiry/{token}', [TeacherAbsenceInquiryPublicController::class, 'show'])
    ->middleware('throttle:public-portal-read')
    ->name('public.absence-inquiry.show');
Route::get('/absence-inquiry/{token}/attachment', [TeacherAbsenceInquiryPublicController::class, 'attachment'])
    ->middleware('throttle:public-portal-read')
    ->name('public.absence-inquiry.attachment');
Route::post('/absence-inquiry/{token}', [TeacherAbsenceInquiryPublicController::class, 'submit'])
    ->middleware('throttle:public-portal-write')
    ->name('public.absence-inquiry.submit');

// Public Parent Student Intake Form (رابط استمارة بيانات الطالب الشاملة لولي الأمر بدون تسجيل دخول)
Route::get('/intake/{token}', [StudentIntakePublicController::class, 'show'])
    ->middleware('throttle:public-portal-read')
    ->name('public.student-intake.show');
Route::post('/intake/{token}', [StudentIntakePublicController::class, 'submit'])
    ->middleware('throttle:public-portal-write')
    ->name('public.student-intake.submit');

// Student Counselor Dashboard (لوحة تحكم الموجّه الطلابي)
Route::middleware(['auth', 'counselor', 'toolkit'])->prefix('counselor')->name('counselor.')->group(function () {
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
Route::middleware(['auth', 'admin_staff', 'toolkit'])->prefix('admin-staff')->name('admin-staff.')->group(function () {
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

// Phase 11: Student Interactive Portal & Qudurat Academy (بوابة الطالب وأكاديمية القدرات والتحصيلي)
Route::middleware(['auth', 'student', 'toolkit'])->prefix('student')->name('student.')->group(function () {
    Route::get('/dashboard', [StudentPortalController::class, 'dashboard'])->name('dashboard');
    Route::get('/qudurat', [StudentPortalController::class, 'qudurat'])->name('qudurat');
    Route::get('/qudurat/questions', [StudentPortalController::class, 'questions'])->name('qudurat.questions');
    Route::post('/qudurat/submit', [StudentPortalController::class, 'submitAttempt'])->name('qudurat.submit');
});

// Phase 12: Public Parent Irtiqaa Progress Card (بطاقة التقدم الأسري لولي الأمر)
Route::get('/irtiqaa/card/{token}', [FamilyIrtiqaaController::class, 'showPublicCard'])
    ->middleware('throttle:public-portal-read')
    ->name('public.irtiqaa.card');

// Phase 15: Public Marketer Portal & Electronic Contract Signing
Route::get('/marketer/portal/{token}', [MarketerHubController::class, 'showPublicPortal'])
    ->middleware('throttle:public-portal-read')
    ->name('public.marketer.portal');
Route::post('/marketer/portal/{token}/leads', [MarketerHubController::class, 'storePublicLead'])
    ->middleware('throttle:public-portal-write')
    ->name('public.marketer.leads.store');
Route::get('/contracts/sign/{token}', [SchoolContractSignController::class, 'show'])
    ->middleware('throttle:public-portal-read')
    ->name('public.contract.show');
Route::post('/contracts/sign/{token}', [SchoolContractSignController::class, 'sign'])
    ->middleware('throttle:public-portal-write')
    ->name('public.contract.sign');


// Teacher & Specialist Coordinators Portal (بوابة المعلم والمنسوبين التخصصيين: T, A, L, S, M)
Route::middleware(['auth', 'teacher'])->prefix('teacher')->name('teacher.')->group(function () {
    Route::get('/dashboard', [TeacherDashboardController::class, 'index'])->name('dashboard');
    Route::get('/timetable', [TeacherTimetableController::class, 'index'])->name('timetable');
    Route::prefix('specialist-bag')->name('specialist-bag.')->group(function () {
        Route::get('/', [TeacherSpecialistBagController::class, 'index'])->name('index');
        Route::get('/records', [TeacherSpecialistBagController::class, 'list'])->name('records.index');
        Route::post('/records', [TeacherSpecialistBagController::class, 'store'])->name('records.store');
        Route::delete('/records/{schoolBagRecord}', [TeacherSpecialistBagController::class, 'destroy'])->name('records.destroy');
    });
    Route::prefix('settings')->name('settings.')->group(function () {
        Route::get('/', [TeacherSettingsController::class, 'index'])->name('index');
        Route::post('/signature', [TeacherSettingsController::class, 'updateSignature'])->name('signature.update');
        Route::delete('/signature', [TeacherSettingsController::class, 'deleteSignature'])->name('signature.delete');
    });
});

// Guard & School Security Portal (بوابة الحارس والأمن المدرسي: G)
Route::middleware(['auth', 'guard'])->prefix('guard')->name('guard.')->group(function () {
    Route::get('/dashboard', [GuardPortalController::class, 'dashboard'])->name('dashboard');
    Route::get('/visitors', [GuardPortalController::class, 'visitors'])->name('visitors.index');
    Route::post('/visitors', [GuardPortalController::class, 'checkIn'])->name('visitors.store');
    Route::post('/visitors/{visitorLog}/check-out', [GuardPortalController::class, 'checkOut'])->name('visitors.checkout');
});

// Parent & Family Portal (بوابة ولي الأمر والأسرة)
Route::middleware(['auth', 'parent'])->prefix('parent')->name('parent.')->group(function () {
    Route::get('/', [\App\Http\Controllers\Parent\ParentPortalController::class, 'index'])->name('dashboard');
    Route::post('/leave-requests', [\App\Http\Controllers\Parent\ParentPortalController::class, 'storeLeaveRequest'])->name('leave-requests.store');
    Route::post('/messages', [\App\Http\Controllers\Parent\ParentPortalController::class, 'storeMessage'])->name('messages.store');
});

// Blind Judging Portal (بوابة المحكمين السرية - برنامج مِدراك الوطني للتميز)
Route::middleware(['auth', 'judge'])->prefix('judge')->name('judge.')->group(function () {
    Route::get('/', [\App\Http\Controllers\Judge\JudgePortalController::class, 'index'])->name('dashboard');
    Route::post('/submissions/{submission}/evaluate', [\App\Http\Controllers\Judge\JudgePortalController::class, 'evaluate'])->name('submissions.evaluate');
});

// SuperAdmin National Excellence Judging Management (إدارة التحكيم السري واعتماد النتائج)
Route::middleware(['auth', 'super_admin'])->prefix('super-admin/awards')->name('super-admin.awards.')->group(function () {
    Route::get('/submissions', [\App\Http\Controllers\SuperAdmin\AwardManagementController::class, 'list'])->name('submissions.list');
    Route::post('/submissions/{submission}/assign-judge', [\App\Http\Controllers\SuperAdmin\AwardManagementController::class, 'assignJudge'])->name('submissions.assign-judge');
    Route::post('/submissions/{submission}/approve', [\App\Http\Controllers\SuperAdmin\AwardManagementController::class, 'approve'])->name('submissions.approve');
});

require __DIR__.'/auth.php';
