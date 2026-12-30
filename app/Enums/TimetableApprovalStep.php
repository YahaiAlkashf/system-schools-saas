<?php

namespace App\Enums;

enum TimetableApprovalStep: string
{
    case DRAFT = 'draft';
    case FAIRNESS_AUDIT = 'fairness_audit';
    case VP_ACADEMIC_REVIEW = 'vp_academic_review';
    case PRINCIPAL_APPROVAL = 'principal_approval';
    case PUBLISHED_TO_STAFF = 'published_to_staff';
    case STAFF_ACKNOWLEDGED = 'staff_acknowledged';
    case ARCHIVED_FINAL = 'archived_final';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => '1. إعداد المسودة',
            self::FAIRNESS_AUDIT => '2. فحص المعايير الـ 7 والالتزام',
            self::VP_ACADEMIC_REVIEW => '3. مراجعة وكيل الشؤون التعليمية',
            self::PRINCIPAL_APPROVAL => '4. اعتماد مدير المدرسة',
            self::PUBLISHED_TO_STAFF => '5. التعميم الرقمي للمعلمين',
            self::STAFF_ACKNOWLEDGED => '6. توثيق استلام الجداول',
            self::ARCHIVED_FINAL => '7. الأرشفة النهائية المعتمدة',
        };
    }

    public function order(): int
    {
        return match ($this) {
            self::DRAFT => 1,
            self::FAIRNESS_AUDIT => 2,
            self::VP_ACADEMIC_REVIEW => 3,
            self::PRINCIPAL_APPROVAL => 4,
            self::PUBLISHED_TO_STAFF => 5,
            self::STAFF_ACKNOWLEDGED => 6,
            self::ARCHIVED_FINAL => 7,
        };
    }

    public function next(): ?self
    {
        return match ($this) {
            self::DRAFT => self::FAIRNESS_AUDIT,
            self::FAIRNESS_AUDIT => self::VP_ACADEMIC_REVIEW,
            self::VP_ACADEMIC_REVIEW => self::PRINCIPAL_APPROVAL,
            self::PRINCIPAL_APPROVAL => self::PUBLISHED_TO_STAFF,
            self::PUBLISHED_TO_STAFF => self::STAFF_ACKNOWLEDGED,
            self::STAFF_ACKNOWLEDGED => self::ARCHIVED_FINAL,
            self::ARCHIVED_FINAL => null,
        };
    }

    /**
     * @return list<array{value: string, label: string, order: int}>
     */
    public static function options(): array
    {
        return array_map(fn (self $c) => [
            'value' => $c->value,
            'label' => $c->label(),
            'order' => $c->order(),
        ], self::cases());
    }
}
