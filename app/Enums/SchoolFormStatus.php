<?php

namespace App\Enums;

enum SchoolFormStatus: string
{
    case DRAFT = 'draft';
    case IN_PROGRESS = 'in_progress';
    case PENDING_APPROVAL = 'pending_approval';
    case RETURNED = 'returned';
    case ISSUED = 'issued';
    case CLOSED_OR_ARCHIVED = 'closed_or_archived';
    case REFERRED_TO_EDUCATION_DEPARTMENT = 'referred_to_education_department';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'مسودة',
            self::IN_PROGRESS => 'قيد التنفيذ والمتابعة',
            self::PENDING_APPROVAL => 'بانتظار اعتماد المدير',
            self::RETURNED => 'مُعاد للتعديل',
            self::ISSUED => 'معتمد',
            self::CLOSED_OR_ARCHIVED => 'مغلق ومحفوظ',
            self::REFERRED_TO_EDUCATION_DEPARTMENT => 'محال إلى إدارة التعليم',
        };
    }

    /**
     * Whether the record can still be edited by its owner.
     */
    public function isEditable(): bool
    {
        return in_array($this, [self::DRAFT, self::IN_PROGRESS, self::RETURNED], true);
    }

    /**
     * Whether the record reached the end of its lifecycle.
     */
    public function isFinal(): bool
    {
        return in_array($this, [
            self::ISSUED,
            self::CLOSED_OR_ARCHIVED,
            self::REFERRED_TO_EDUCATION_DEPARTMENT,
        ], true);
    }

    /**
     * Select options in the form [value => label].
     *
     * @return array<string, string>
     */
    public static function options(): array
    {
        $options = [];

        foreach (self::cases() as $status) {
            $options[$status->value] = $status->label();
        }

        return $options;
    }
}
