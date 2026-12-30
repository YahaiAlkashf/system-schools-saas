<?php

namespace App\Enums;

enum AwardCompetitionTrack: string
{
    case DISTINGUISHED_SCHOOL = 'distinguished_school';
    case DISTINGUISHED_PRINCIPAL = 'distinguished_principal';
    case DISTINGUISHED_TEACHER = 'distinguished_teacher';
    case DISTINGUISHED_COUNSELOR = 'distinguished_counselor';
    case DISTINGUISHED_STUDENT = 'distinguished_student';
    case DIGITAL_INNOVATION = 'digital_innovation';
    case VOLUNTEER_INITIATIVE = 'volunteer_initiative';
    case INTELLECTUAL_AWARENESS = 'intellectual_awareness';
    case SCIENTIFIC_RESEARCH = 'scientific_research';
    case FAMILY_PARTNERSHIP = 'family_partnership';

    public function label(): string
    {
        return match ($this) {
            self::DISTINGUISHED_SCHOOL => '1. المدرسة المتميزة',
            self::DISTINGUISHED_PRINCIPAL => '2. الإدارة والقيادة المدرسية المتميزة',
            self::DISTINGUISHED_TEACHER => '3. المعلم / المعلمة المتميزة',
            self::DISTINGUISHED_COUNSELOR => '4. الموجه الطلابي المتميز',
            self::DISTINGUISHED_STUDENT => '5. الطالب المتميز والموهوب',
            self::DIGITAL_INNOVATION => '6. الابتكار والتحول الرقمي',
            self::VOLUNTEER_INITIATIVE => '7. العمل التطوعي والمبادرات المجتمعية',
            self::INTELLECTUAL_AWARENESS => '8. التوعية الفكرية وتعزيز القيم',
            self::SCIENTIFIC_RESEARCH => '9. البحث العلمي والمشاريع الطلابية',
            self::FAMILY_PARTNERSHIP => '10. الشراكة المجتمعية والأسرية (ارتقاء)',
        };
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(fn (self $c) => ['value' => $c->value, 'label' => $c->label()], self::cases());
    }
}
