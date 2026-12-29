<?php

namespace App\Enums;

enum AwarenessAuditAction: string
{
    case PLAN_UPDATED = 'plan_updated';
    case SCENARIO_CREATED = 'scenario_created';
    case BULLETIN_DISPATCHED = 'bulletin_dispatched';
    case SURVEY_RECORDED = 'survey_recorded';
    case CRISIS_LOGGED = 'crisis_logged';
    case CASE_CREATED = 'case_created';
    case CASE_UPDATED = 'case_updated';
    case PRIVACY_TOGGLED = 'privacy_toggled';
    case BUNDLE_EXPORTED = 'bundle_exported';

    public function label(): string
    {
        return match ($this) {
            self::PLAN_UPDATED => 'تحديث الخطة الأسبوعية',
            self::SCENARIO_CREATED => 'إضافة سيناريو صفي',
            self::BULLETIN_DISPATCHED => 'إرسال نشرة توعوية',
            self::SURVEY_RECORDED => 'تسجيل استبيان شهري',
            self::CRISIS_LOGGED => 'معالجة أزمة إعلامية',
            self::CASE_CREATED => 'إضافة حالة للأرشيف السري',
            self::CASE_UPDATED => 'تحديث حالة بالأرشيف',
            self::PRIVACY_TOGGLED => 'تعديل وضع إخفاء الهوية',
            self::BUNDLE_EXPORTED => 'تصدير حزمة الطباعة A4',
        };
    }
}
