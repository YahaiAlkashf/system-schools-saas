<?php

namespace App\Enums;

enum ComplianceAgreementType: string
{
    case FIRST_LOGIN_DISCLAIMER = 'first_login_disclaimer';
    case PDPL_DATA_PROTECTION = 'pdpl_data_protection';
    case NO_DUPLICATION_POLICY = 'no_duplication_policy';

    public function label(): string
    {
        return match ($this) {
            self::FIRST_LOGIN_DISCLAIMER => 'إقرار إخلاء المسؤولية والمرجعية التنظيمية',
            self::PDPL_DATA_PROTECTION => 'سياسة حماية البيانات الشخصية (PDPL / سدايا)',
            self::NO_DUPLICATION_POLICY => 'مبدأ عدم الازدواجية مع الأنظمة الوزارية',
        };
    }
}
