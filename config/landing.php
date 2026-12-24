<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Midrak Landing Page Configurable Values (قيم قابلة للتعديل قبل النشر)
    |--------------------------------------------------------------------------
    */
    'brand' => [
        'name_ar' => 'مدراك',
        'name_en' => 'MIDRAK',
        'demo_school_name' => env('LANDING_DEMO_SCHOOL_NAME', 'نموذج مدرسة تجريبية'),
    ],

    'contact' => [
        'city' => env('LANDING_CONTACT_CITY', 'المملكة العربية السعودية'),
        'email' => env('LANDING_CONTACT_EMAIL', 'contact@midrak.sa'),
        'demo_url' => env('LANDING_DEMO_URL', null), // null => links to /register (or /subscribe if authenticated)
        'sales_url' => env('LANDING_SALES_URL', null),
    ],

    'onboarding' => [
        'activation_window' => env('LANDING_ACTIVATION_WINDOW', 'خلال 48 ساعة عمل'),
        'trial_days' => (int) env('LANDING_TRIAL_DAYS', 14),
        'demo_duration_minutes' => (int) env('LANDING_DEMO_MINUTES', 25),
        'annual_discount_percent' => (int) env('LANDING_ANNUAL_DISCOUNT', 20),
    ],

    /*
    |--------------------------------------------------------------------------
    | Fallback Plans (used only if subscription_plans has no public active plans)
    |--------------------------------------------------------------------------
    */
    'fallback_plans' => [
        [
            'id' => 'basic',
            'name' => 'الأساسية',
            'subtitle' => 'للمدارس المستقلة الباحثة عن ضبط التشغيل اليومي',
            'monthly_price' => 1250,
            'is_featured' => false,
            'is_custom' => false,
            'features' => [
                'غرفة العمليات اليومية والحضور',
                'تفعيل حتى 6 حقائب تنظيمية',
                'الجدول المدرسي وحصص الانتظار وحجز المرافق',
                'تقارير ونماذج A4 جاهزة للطباعة والاعتماد',
            ],
        ],
        [
            'id' => 'advanced',
            'name' => 'المتقدمة',
            'subtitle' => 'للمدارس المتكاملة الساعية للاعتماد والضبط المالي',
            'monthly_price' => 2100,
            'is_featured' => true,
            'is_custom' => false,
            'features' => [
                'جميع الحقائب التنظيمية الـ 12 كاملةً',
                'ملف التقويم الذاتي (52 مؤشراً) ومصفوفة الشواهد',
                'الصندوق المدرسي (17 محوراً) وجرد الأصول QR',
                'رادار «نَبِّهْ» وبطاقات التقدم الأسري «ارتقاء»',
                'ربط بوابة الأسرة وإشعارات واتساب المدرسة',
            ],
        ],
    ],
];
