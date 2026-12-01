<?php

namespace App\Services;

use App\Enums\AcademicCalendarRegion;
use App\Enums\CalendarEventType;
use App\Models\AcademicCalendar;
use App\Models\AcademicCalendarEvent;
use App\Models\School;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class FawazCalendarSyncService
{
    public const SOURCE_URL = 'https://fawazhs.sa/pages/p1792857934424.html';

    /**
     * Milestone labels in Arabic for official calendar dates.
     *
     * @var array<string, array{title: string, term: int|null, emoji: string}>
     */
    private const MILESTONE_MAP = [
        'adminReturn' => ['title' => 'عودة المشرفين ومنسوبي مكاتب التعليم والهيئة الإدارية', 'term' => 1, 'emoji' => '🏛️'],
        'teachersReturn' => ['title' => 'عودة المعلمين الممارسين للتدريس', 'term' => 1, 'emoji' => '👨‍🏫'],
        't1Start' => ['title' => 'بداية الدراسة للطلاب — الفصل الدراسي الأول', 'term' => 1, 'emoji' => '🎒'],
        't1Exam' => ['title' => 'بداية اختبارات نهاية الفصل الدراسي الأول', 'term' => 1, 'emoji' => '📝'],
        't2Start' => ['title' => 'بداية الدراسة — الفصل الدراسي الثاني', 'term' => 2, 'emoji' => '📚'],
        'returnFitr' => ['title' => 'استئناف الدراسة بعد إجازة عيد الفطر المبارك', 'term' => 2, 'emoji' => '🌙'],
        'returnAdha' => ['title' => 'استئناف الدراسة بعد إجازة عيد الأضحى المبارك', 'term' => 2, 'emoji' => '🐑'],
        't2Exam' => ['title' => 'بداية اختبارات نهاية الفصل الدراسي الثاني', 'term' => 2, 'emoji' => '🎓'],
    ];

    /**
     * Fetch the remote calendar HTML, parse REG & OCC structures, and sync into DB.
     *
     * @return array{academic_year: string, calendars_synced: int, events_synced: int, synced_at: string}
     */
    public function syncFromUrl(?string $url = null): array
    {
        $targetUrl = $url ?: self::SOURCE_URL;
        $verifySsl = (bool) env('FAWAZ_CALENDAR_VERIFY_SSL', app()->isProduction());

        $client = Http::timeout(20)
            ->withHeaders(['Accept-Language' => 'ar,en;q=0.9']);

        if (! $verifySsl) {
            $client = $client->withoutVerifying();
        }

        $response = $client->get($targetUrl);

        if (! $response->successful()) {
            throw new RuntimeException('تعذر الاتصال بمنصة التقويم الدراسي الخارجية (HTTP ' . $response->status() . ').');
        }

        return $this->syncFromHtml($response->body(), $targetUrl);
    }

    /**
     * Parse the HTML string from fawazhs.sa and upsert calendars & events.
     *
     * @return array{academic_year: string, calendars_synced: int, events_synced: int, synced_at: string}
     */
    public function syncFromHtml(string $html, string $sourceUrl = self::SOURCE_URL): array
    {
        $academicYear = $this->extractAcademicYear($html);
        $regJs = $this->extractJsLiteral($html, 'REG', '{', '}');
        $occJs = $this->extractJsLiteral($html, 'OCC', '[', ']');

        if ($regJs === null) {
            throw new RuntimeException('لم يتم العثور على بيانات التقويم (REG) داخل الصفحة المصدر.');
        }

        $regData = $this->decodeJsLiteral($regJs);
        if (! is_array($regData)) {
            throw new RuntimeException('تعذر تحليل بيانات المناطق التعليمية من الصفحة المصدر.');
        }

        $occData = $occJs !== null ? $this->decodeJsLiteral($occJs) : [];
        if (! is_array($occData)) {
            $occData = [];
        }

        $now = now();
        $calendarsSynced = 0;
        $eventsSynced = 0;

        DB::transaction(function () use (
            $academicYear,
            $sourceUrl,
            $regData,
            $occData,
            $now,
            &$calendarsSynced,
            &$eventsSynced
        ) {
            foreach (AcademicCalendarRegion::cases() as $regionEnum) {
                $regionKey = $regionEnum->value;
                if (! isset($regData[$regionKey]) || ! is_array($regData[$regionKey])) {
                    continue;
                }

                $r = $regData[$regionKey];
                $milestones = [
                    'adminReturn' => $r['adminReturn'] ?? null,
                    'teachersReturn' => $r['teachersReturn'] ?? null,
                    't1Start' => $r['t1Start'] ?? null,
                    't1Exam' => $r['t1Exam'] ?? null,
                    't2Start' => $r['t2Start'] ?? null,
                    't2Exam' => $r['t2Exam'] ?? null,
                    'returnFitr' => $r['returnFitr'] ?? null,
                    'returnAdha' => $r['returnAdha'] ?? null,
                    'next' => $r['next'] ?? null,
                ];

                $calendar = AcademicCalendar::updateOrCreate(
                    [
                        'academic_year' => $academicYear,
                        'region' => $regionKey,
                    ],
                    [
                        'label' => $r['label'] ?? $regionEnum->label(),
                        'source_url' => $sourceUrl,
                        'milestones' => $milestones,
                        'stats' => $r['stats'] ?? [],
                        'synced_at' => $now,
                    ]
                );

                $calendarsSynced++;

                // Sync official milestones for this region
                foreach (self::MILESTONE_MAP as $field => $meta) {
                    $dateStr = $r[$field] ?? null;
                    if (! is_string($dateStr) || ! preg_match('/^\d{4}-\d{2}-\d{2}$/', $dateStr)) {
                        continue;
                    }

                    AcademicCalendarEvent::updateOrCreate(
                        [
                            'school_id' => null,
                            'external_key' => "reg:{$regionKey}:milestone:{$field}",
                        ],
                        [
                            'academic_calendar_id' => $calendar->id,
                            'region' => $regionKey,
                            'type' => CalendarEventType::MILESTONE,
                            'title' => $meta['title'],
                            'emoji' => $meta['emoji'],
                            'start_date' => $dateStr,
                            'end_date' => $dateStr,
                            'term' => $meta['term'],
                            'notes' => null,
                        ]
                    );
                    $eventsSynced++;
                }

                // Sync official & extra holidays for this region
                foreach ($r['holidays'] ?? [] as $idx => $hol) {
                    if (! is_array($hol) || empty($hol['f']) || empty($hol['n'])) {
                        continue;
                    }

                    $extId = $hol['k'] ?? "h{$idx}";
                    AcademicCalendarEvent::updateOrCreate(
                        [
                            'school_id' => null,
                            'external_key' => "reg:{$regionKey}:holiday:{$extId}",
                        ],
                        [
                            'academic_calendar_id' => $calendar->id,
                            'region' => $regionKey,
                            'type' => CalendarEventType::HOLIDAY,
                            'title' => (string) $hol['n'],
                            'emoji' => isset($hol['e']) ? (string) $hol['e'] : '📅',
                            'start_date' => (string) $hol['f'],
                            'end_date' => (string) ($hol['t'] ?? $hol['f']),
                            'term' => isset($hol['term']) ? (int) $hol['term'] : null,
                            'notes' => ! empty($hol['extra']) ? 'إجازة إضافية' : null,
                        ]
                    );
                    $eventsSynced++;
                }
            }

            // Sync global/national occasions (shared across all regions)
            foreach ($occData as $idx => $occ) {
                if (! is_array($occ) || count($occ) < 2) {
                    continue;
                }
                $dateStr = (string) $occ[0];
                $title = trim((string) $occ[1]);
                $note = isset($occ[2]) ? trim((string) $occ[2]) : null;

                if (! preg_match('/^\d{4}-\d{2}-\d{2}$/', $dateStr) || $title === '') {
                    continue;
                }

                AcademicCalendarEvent::updateOrCreate(
                    [
                        'school_id' => null,
                        'external_key' => 'occ:' . $dateStr . ':' . $idx,
                    ],
                    [
                        'academic_calendar_id' => null,
                        'region' => 'all',
                        'type' => CalendarEventType::OCCASION,
                        'title' => $title,
                        'emoji' => '🌟',
                        'start_date' => $dateStr,
                        'end_date' => $dateStr,
                        'term' => null,
                        'notes' => $note ?: null,
                    ]
                );
                $eventsSynced++;
            }
        });

        return [
            'academic_year' => $academicYear,
            'calendars_synced' => $calendarsSynced,
            'events_synced' => $eventsSynced,
            'synced_at' => $now->toIso8601String(),
        ];
    }

    /**
     * Build a live summary (current week, term, next holiday, next exam, upcoming events) for a school.
     *
     * @return array<string, mixed>
     */
    public function buildSummaryForSchool(School $school, ?Carbon $today = null): array
    {
        $today = ($today ?: now())->copy()->startOfDay();
        $region = AcademicCalendarRegion::tryFrom((string) $school->calendar_region)
            ?? AcademicCalendarRegion::REST;

        $calendar = AcademicCalendar::query()
            ->where('region', $region->value)
            ->latest('synced_at')
            ->first();

        if (! $calendar) {
            return [
                'is_synced' => false,
                'region' => $region->value,
                'region_label' => $region->label(),
                'academic_year' => null,
                'synced_at' => null,
                'current_term' => 'غير متزامن بعد',
                'current_week' => null,
                'stats' => null,
                'next_holiday' => null,
                'next_exam' => null,
                'upcoming_events' => [],
            ];
        }

        $m = $calendar->milestones ?? [];
        $t1Start = ! empty($m['t1Start']) ? Carbon::parse($m['t1Start'])->startOfDay() : null;
        $t1Exam = ! empty($m['t1Exam']) ? Carbon::parse($m['t1Exam'])->startOfDay() : null;
        $t2Start = ! empty($m['t2Start']) ? Carbon::parse($m['t2Start'])->startOfDay() : null;
        $t2Exam = ! empty($m['t2Exam']) ? Carbon::parse($m['t2Exam'])->startOfDay() : null;

        $currentTerm = 'الفصل الدراسي الأول';
        $currentWeek = null;

        if ($t1Start && $today->lt($t1Start)) {
            $currentTerm = 'قبل بداية العام الدراسي';
        } elseif ($t1Start && $t2Start && $today->gte($t1Start) && $today->lt($t2Start)) {
            $currentTerm = 'الفصل الدراسي الأول';
            $currentWeek = (int) floor($t1Start->diffInDays($today) / 7) + 1;
        } elseif ($t2Start && $today->gte($t2Start)) {
            $currentTerm = 'الفصل الدراسي الثاني';
            $currentWeek = (int) floor($t2Start->diffInDays($today) / 7) + 1;
        }

        $nextHolidayModel = AcademicCalendarEvent::query()
            ->whereNull('school_id')
            ->where('region', $region->value)
            ->where('type', CalendarEventType::HOLIDAY->value)
            ->whereDate('start_date', '>=', $today->toDateString())
            ->orderBy('start_date')
            ->first();

        $nextExam = null;
        if ($t1Exam && $t1Exam->gte($today)) {
            $nextExam = [
                'title' => 'اختبارات نهاية الفصل الدراسي الأول',
                'date' => $t1Exam->toDateString(),
                'days_remaining' => (int) $today->diffInDays($t1Exam),
            ];
        } elseif ($t2Exam && $t2Exam->gte($today)) {
            $nextExam = [
                'title' => 'اختبارات نهاية الفصل الدراسي الثاني',
                'date' => $t2Exam->toDateString(),
                'days_remaining' => (int) $today->diffInDays($t2Exam),
            ];
        }

        $upcomingEvents = AcademicCalendarEvent::query()
            ->where(function ($q) use ($school, $region) {
                $q->where('school_id', $school->id)
                    ->orWhere(function ($q2) use ($region) {
                        $q2->whereNull('school_id')
                            ->whereIn('region', [$region->value, 'all']);
                    });
            })
            ->whereDate('start_date', '>=', $today->toDateString())
            ->orderBy('start_date')
            ->limit(6)
            ->get()
            ->map(fn (AcademicCalendarEvent $ev) => [
                'id' => $ev->id,
                'title' => $ev->title,
                'emoji' => $ev->emoji,
                'type' => $ev->type->value,
                'type_label' => $ev->type->label(),
                'start_date' => $ev->start_date->toDateString(),
                'end_date' => $ev->end_date?->toDateString(),
                'days_remaining' => (int) $today->diffInDays($ev->start_date->copy()->startOfDay()),
                'is_school_event' => $ev->school_id !== null,
            ])
            ->values()
            ->all();

        return [
            'is_synced' => true,
            'region' => $region->value,
            'region_label' => $calendar->label ?: $region->label(),
            'academic_year' => $calendar->academic_year,
            'synced_at' => $calendar->synced_at?->format('Y-m-d H:i'),
            'current_term' => $currentTerm,
            'current_week' => $currentWeek,
            'stats' => $calendar->stats ?? [],
            'next_holiday' => $nextHolidayModel ? [
                'title' => $nextHolidayModel->title,
                'emoji' => $nextHolidayModel->emoji,
                'start_date' => $nextHolidayModel->start_date->toDateString(),
                'end_date' => $nextHolidayModel->end_date?->toDateString(),
                'days_remaining' => (int) $today->diffInDays($nextHolidayModel->start_date->copy()->startOfDay()),
            ] : null,
            'next_exam' => $nextExam,
            'upcoming_events' => $upcomingEvents,
        ];
    }

    private function extractAcademicYear(string $html): string
    {
        if (preg_match('/<title>(.*?)<\/title>/us', $html, $matches)) {
            $title = trim(strip_tags($matches[1]));
            if (preg_match('/([٠-٩0-9]{4}\s*[-–]\s*[٠-٩0-9]{4})/u', $title, $yr)) {
                return trim($yr[1]);
            }
        }

        return '1448 - 1449';
    }

    /**
     * Extract a balanced JS object/array literal assigned to `const <NAME> = ...`.
     */
    private function extractJsLiteral(string $html, string $varName, string $openChar, string $closeChar): ?string
    {
        $pattern = '/(?:const|let|var)\s+' . preg_quote($varName, '/') . '\s*=\s*/';
        if (! preg_match($pattern, $html, $match, PREG_OFFSET_CAPTURE)) {
            return null;
        }

        $startPos = $match[0][1] + strlen($match[0][0]);
        $len = strlen($html);

        while ($startPos < $len && ctype_space($html[$startPos])) {
            $startPos++;
        }

        if ($startPos >= $len || $html[$startPos] !== $openChar) {
            return null;
        }

        $depth = 0;
        $inSingle = false;
        $inDouble = false;
        $escaped = false;

        for ($i = $startPos; $i < $len; $i++) {
            $ch = $html[$i];

            if ($escaped) {
                $escaped = false;
                continue;
            }

            if ($ch === '\\' && ($inSingle || $inDouble)) {
                $escaped = true;
                continue;
            }

            if ($ch === "'" && ! $inDouble) {
                $inSingle = ! $inSingle;
                continue;
            }

            if ($ch === '"' && ! $inSingle) {
                $inDouble = ! $inDouble;
                continue;
            }

            if (! $inSingle && ! $inDouble) {
                if ($ch === $openChar) {
                    $depth++;
                } elseif ($ch === $closeChar) {
                    $depth--;
                    if ($depth === 0) {
                        return substr($html, $startPos, $i - $startPos + 1);
                    }
                }
            }
        }

        return null;
    }

    /**
     * Convert a safe JS object/array literal (single quotes, unquoted keys, trailing commas) into PHP array.
     *
     * @return array<mixed>|null
     */
    private function decodeJsLiteral(string $js): ?array
    {
        $len = strlen($js);
        $out = '';
        $inSingle = false;
        $inDouble = false;
        $escaped = false;

        // 1) Convert single-quoted JS strings into valid double-quoted JSON strings
        for ($i = 0; $i < $len; $i++) {
            $ch = $js[$i];

            if ($inSingle) {
                if ($escaped) {
                    $out .= $ch === "'" ? "'" : '\\' . $ch;
                    $escaped = false;
                } elseif ($ch === '\\') {
                    $escaped = true;
                } elseif ($ch === "'") {
                    $out .= '"';
                    $inSingle = false;
                } elseif ($ch === '"') {
                    $out .= '\\"';
                } elseif ($ch === "\n") {
                    $out .= '\\n';
                } elseif ($ch === "\r") {
                    // ignore CR
                } else {
                    $out .= $ch;
                }
                continue;
            }

            if ($inDouble) {
                $out .= $ch;
                if ($escaped) {
                    $escaped = false;
                } elseif ($ch === '\\') {
                    $escaped = true;
                } elseif ($ch === '"') {
                    $inDouble = false;
                }
                continue;
            }

            if ($ch === "'") {
                $out .= '"';
                $inSingle = true;
            } elseif ($ch === '"') {
                $out .= '"';
                $inDouble = true;
            } else {
                $out .= $ch;
            }
        }

        // 2) Quote unquoted object keys: { key: ... } or , key: ...
        $out = preg_replace('/([{,]\s*)([A-Za-z_$][A-Za-z0-9_$-]*)\s*:/u', '$1"$2":', $out) ?? $out;

        // 3) Remove trailing commas before } or ]
        $out = preg_replace('/,\s*([}\]])/', '$1', $out) ?? $out;

        $decoded = json_decode($out, true);

        return is_array($decoded) ? $decoded : null;
    }
}
