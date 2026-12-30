<?php

namespace App\Services;

use App\Enums\ComplianceSlaStatus;
use App\Enums\EtecDomain;
use App\Models\SchoolEtecIndicator;
use Carbon\Carbon;

class ComplianceVisitSimulatorService
{
    /**
     * Simulate an upcoming supervisory/ETEC visit (What-If) and compute readiness, countdown, and SLA gaps.
     *
     * @param  array<string, int>  $boosts  Optional map of domain => +percentage boost
     * @return array<string, mixed>
     */
    public function simulate(int $schoolId, string $academicYear = '1447-1448', ?string $visitDate = null, array $boosts = []): array
    {
        $indicators = SchoolEtecIndicator::withCount('evidences')
            ->where('school_id', $schoolId)
            ->where('academic_year', $academicYear)
            ->orderBy('code')
            ->get();

        $targetVisit = $visitDate ? Carbon::parse($visitDate) : Carbon::now()->addDays(21);
        $daysRemaining = max(0, (int) Carbon::now()->startOfDay()->diffInDays($targetVisit->copy()->startOfDay(), false));

        $simulatedScores = [];
        $missingEvidenceCount = 0;
        $overdueSlaCount = 0;
        $consistencyWarnings = [];

        $domainBreakdown = collect(EtecDomain::cases())->map(function (EtecDomain $domain) use (
            $indicators,
            $boosts,
            &$simulatedScores,
            &$missingEvidenceCount,
            &$overdueSlaCount,
            &$consistencyWarnings
        ) {
            $items = $indicators->where('domain', $domain);
            $boost = (int) ($boosts[$domain->value] ?? 0);

            $currentAvg = $items->count() > 0 ? (int) round($items->avg('score_pct')) : 0;
            $simAvg = $items->count() > 0
                ? (int) round($items->avg(fn (SchoolEtecIndicator $i) => min(100, max(0, $i->score_pct + $boost))))
                : 0;

            foreach ($items as $ind) {
                $simulatedScores[] = min(100, max(0, $ind->score_pct + $boost));
                if ((int) $ind->evidences_count === 0) {
                    $missingEvidenceCount++;
                    if ($ind->score_pct >= 80) {
                        $consistencyWarnings[] = "المؤشر ({$ind->code}) درجته {$ind->score_pct}% لكن لا يوجد له شواهد مرفوعة بعد.";
                    }
                }
                if (in_array((string) $ind->sla_status, [ComplianceSlaStatus::OVERDUE->value, ComplianceSlaStatus::ESCALATED->value], true)) {
                    $overdueSlaCount++;
                }
            }

            return [
                'domain' => $domain->value,
                'label' => $domain->label(),
                'indicators_count' => $items->count(),
                'evidences_count' => (int) $items->sum('evidences_count'),
                'current_score' => $currentAvg,
                'simulated_score' => $simAvg,
                'delta' => $simAvg - $currentAvg,
            ];
        })->values()->all();

        $currentOverall = $indicators->count() > 0 ? (int) round($indicators->avg('score_pct')) : 0;
        $simulatedOverall = count($simulatedScores) > 0 ? (int) round(array_sum($simulatedScores) / count($simulatedScores)) : 0;

        $band = match (true) {
            $simulatedOverall >= 90 => 'التميز',
            $simulatedOverall >= 75 => 'الانطلاق',
            $simulatedOverall >= 50 => 'التقدم',
            default => 'التهيئة',
        };

        return [
            'visit_date' => $targetVisit->toDateString(),
            'days_remaining' => $daysRemaining,
            'current_overall' => $currentOverall,
            'simulated_overall' => $simulatedOverall,
            'projected_band' => $band,
            'missing_evidence_count' => $missingEvidenceCount,
            'overdue_sla_count' => $overdueSlaCount,
            'consistency_warnings' => array_slice($consistencyWarnings, 0, 12),
            'domains' => $domainBreakdown,
        ];
    }
}
