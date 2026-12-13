<?php

namespace App\Enums;

enum CurriculumStagePlan: string
{
    case EARLY_CHILDHOOD = 'early_childhood';
    case UPPER_PRIMARY = 'upper_primary';
    case MIDDLE = 'middle';
    case HIGH_TRACKS = 'high_tracks';

    public function label(): string
    {
        return match ($this) {
            self::EARLY_CHILDHOOD => 'الطفولة المبكرة والصفوف الأولية (1–3 ابتدائي)',
            self::UPPER_PRIMARY => 'المرحلة الابتدائية العليا (4–6 ابتدائي)',
            self::MIDDLE => 'المرحلة المتوسطة (1–3 متوسط)',
            self::HIGH_TRACKS => 'المرحلة الثانوية — نظام المسارات',
        };
    }

    public function periodsPerDay(): int
    {
        return match ($this) {
            self::EARLY_CHILDHOOD => 6,
            default => 7,
        };
    }

    /**
     * Official MOE-aligned weekly subject distribution.
     *
     * @return array<int, array{subject: string, periods: int}>
     */
    public function subjects(): array
    {
        return match ($this) {
            self::EARLY_CHILDHOOD => [
                ['subject' => 'الدراسات الإسلامية', 'periods' => 5],
                ['subject' => 'لغتي', 'periods' => 8],
                ['subject' => 'الرياضيات', 'periods' => 5],
                ['subject' => 'العلوم', 'periods' => 3],
                ['subject' => 'اللغة الإنجليزية', 'periods' => 3],
                ['subject' => 'التربية الفنية', 'periods' => 2],
                ['subject' => 'التربية البدنية', 'periods' => 2],
                ['subject' => 'المهارات الحياتية', 'periods' => 2],
            ],
            self::UPPER_PRIMARY => [
                ['subject' => 'الدراسات الإسلامية', 'periods' => 5],
                ['subject' => 'لغتي الجميلة', 'periods' => 6],
                ['subject' => 'الرياضيات', 'periods' => 5],
                ['subject' => 'العلوم', 'periods' => 4],
                ['subject' => 'اللغة الإنجليزية', 'periods' => 4],
                ['subject' => 'الدراسات الاجتماعية', 'periods' => 3],
                ['subject' => 'المهارات الرقمية', 'periods' => 2],
                ['subject' => 'التربية الفنية', 'periods' => 2],
                ['subject' => 'التربية البدنية', 'periods' => 2],
                ['subject' => 'المهارات الحياتية', 'periods' => 2],
            ],
            self::MIDDLE => [
                ['subject' => 'الدراسات الإسلامية', 'periods' => 5],
                ['subject' => 'لغتي الخالدة', 'periods' => 5],
                ['subject' => 'الرياضيات', 'periods' => 5],
                ['subject' => 'العلوم', 'periods' => 4],
                ['subject' => 'اللغة الإنجليزية', 'periods' => 4],
                ['subject' => 'الدراسات الاجتماعية', 'periods' => 3],
                ['subject' => 'المهارات الرقمية', 'periods' => 3],
                ['subject' => 'التربية الفنية', 'periods' => 2],
                ['subject' => 'التربية البدنية', 'periods' => 2],
                ['subject' => 'التفكير الناقد / الحياتية', 'periods' => 2],
            ],
            self::HIGH_TRACKS => [
                ['subject' => 'الرياضيات', 'periods' => 5],
                ['subject' => 'اللغة الإنجليزية', 'periods' => 5],
                ['subject' => 'الفيزياء / الكيمياء', 'periods' => 5],
                ['subject' => 'الأحياء / علم البيئة', 'periods' => 4],
                ['subject' => 'الكفايات اللغوية', 'periods' => 4],
                ['subject' => 'الدراسات الإسلامية', 'periods' => 3],
                ['subject' => 'التقنية الرقمية', 'periods' => 3],
                ['subject' => 'الدراسات الاجتماعية', 'periods' => 2],
                ['subject' => 'اللياقة والثقافة الصحية', 'periods' => 2],
                ['subject' => 'المهارات الحياتية / البحث', 'periods' => 2],
            ],
        };
    }
}
