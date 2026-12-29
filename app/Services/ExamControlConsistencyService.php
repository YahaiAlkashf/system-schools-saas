<?php

namespace App\Services;

use App\Enums\ExamControlRecordStatus;
use App\Models\ExamControlSetting;
use App\Models\SchoolBagRecord;
use Illuminate\Support\Collection;

class ExamControlConsistencyService
{
    /**
     * Cross-form consistency auditor across the school's Exam Control records (bag_id = '05').
     *
     * @param  Collection<int, SchoolBagRecord>  $records
     * @return array{score_pct: int, issues: list<array<string, mixed>>, checks_passed: int, checks_total: int}
     */
    public function audit(?ExamControlSetting $settings, Collection $records): array
    {
        $issues = [];
        $checksTotal = 0;
        $checksPassed = 0;

        $totalStudents = (int) ($settings?->total_students ?? 0);

        // Check 1: Unified school/committee metadata configured
        $checksTotal++;
        if ($settings && $totalStudents > 0 && ! empty($settings->committee_chair)) {
            $checksPassed++;
        } else {
            $issues[] = [
                'severity' => 'warning',
                'code' => 'META-01',
                'record_code' => null,
                'title' => 'البيانات الموحدة للاختبارات غير مكتملة',
                'details' => 'يرجى استكمال اسم رئيس اللجنة وإجمالي عدد الطلاب المختبرين في البيانات الموحدة لتعبئة الـ 110 نموذجاً تلقائياً.',
            ];
        }

        // Check 2: Attendance + Absence vs Total Students & Answer Sheets count
        foreach ($records as $rec) {
            $meta = is_array($rec->meta) ? $rec->meta : [];
            $hasPresent = array_key_exists('present_count', $meta) && $meta['present_count'] !== null;
            $hasAbsent = array_key_exists('absent_count', $meta) && $meta['absent_count'] !== null;
            $hasPapers = array_key_exists('papers_count', $meta) && $meta['papers_count'] !== null;

            if ($hasPresent || $hasAbsent) {
                $checksTotal++;
                $present = (int) ($meta['present_count'] ?? 0);
                $absent = (int) ($meta['absent_count'] ?? 0);
                if ($totalStudents > 0 && ($present + $absent) !== $totalStudents) {
                    $issues[] = [
                        'severity' => 'error',
                        'code' => 'ATT-MISMATCH',
                        'record_code' => $rec->record_code,
                        'title' => "تعارض أعداد الحضور والغياب في ({$rec->record_code})",
                        'details' => "مجموع الحاضرين ({$present}) + الغائبين ({$absent}) = " . ($present + $absent) . " ولا يطابق إجمالي الطلاب المسجل ({$totalStudents}).",
                    ];
                } else {
                    $checksPassed++;
                }
            }

            if ($hasPresent && $hasPapers) {
                $checksTotal++;
                $present = (int) $meta['present_count'];
                $papers = (int) $meta['papers_count'];
                if ($papers !== $present) {
                    $issues[] = [
                        'severity' => 'error',
                        'code' => 'PAPERS-MISMATCH',
                        'record_code' => $rec->record_code,
                        'title' => "تعارض عدد أوراق الإجابة في ({$rec->record_code})",
                        'details' => "عدد أوراق الإجابة المستلمة في الكنترول ({$papers}) لا يساوي عدد الطلاب الحاضرين ({$present}).",
                    ];
                } else {
                    $checksPassed++;
                }
            }
        }

        // Check 3: Draft records awaiting final approval before Audit Bundle close
        $draftCount = $records->where('status', ExamControlRecordStatus::DRAFT->value)->count();
        $checksTotal++;
        if ($draftCount > 0) {
            $issues[] = [
                'severity' => 'info',
                'code' => 'DRAFTS-PENDING',
                'record_code' => null,
                'title' => "توجد ({$draftCount}) نماذج بانتظار الاعتماد النهائي",
                'details' => 'يوصى باعتماد جميع مسودات الكنترول قبل إصدار حزمة إغلاق دورة الاختبارات (Audit Bundle).',
            ];
        } else {
            $checksPassed++;
        }

        $scorePct = $checksTotal > 0 ? (int) round(($checksPassed / $checksTotal) * 100) : 100;

        return [
            'score_pct' => $scorePct,
            'checks_passed' => $checksPassed,
            'checks_total' => $checksTotal,
            'issues' => $issues,
        ];
    }
}
