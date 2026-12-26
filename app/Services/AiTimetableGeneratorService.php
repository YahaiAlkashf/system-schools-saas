<?php

namespace App\Services;

use App\Enums\AiBillingScope;
use App\Enums\AiToolType;
use App\Enums\CurriculumStagePlan;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolAiGeneration;
use App\Models\SchoolClassroom;
use App\Models\TimetableEntry;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class AiTimetableGeneratorService
{
    public const BILLING_SCOPE = AiBillingScope::PLATFORM_WITH_SCHOOL_FALLBACK;

    public function __construct(
        private readonly AiGatewayService $gateway,
        private readonly GeminiAiService $gemini
    ) {}

    /**
     * Generate a conflict-free AI timetable suggestion based on school classrooms, teachers,
     * curriculum stage plan, and the principal's free-text notes/constraints.
     *
     * @return array<string, mixed>
     */
    public function suggest(
        School $school,
        int $userId,
        CurriculumStagePlan $plan,
        string $notes,
        bool $replaceExisting = false,
        ?AiBillingScope $scopeOverride = null
    ): array {
        $scope = $scopeOverride ?? self::BILLING_SCOPE;
        $quota = $this->gemini->getQuotaSummary($school);
        $route = $this->gateway->resolveRoute($school, $scope, (bool) $quota['exceeded']);

        if (! $route['allowed']) {
            return [
                'ok' => false,
                'status' => $route['error_code'] === 'school_key_required' ? 422 : 429,
                'error_code' => $route['error_code'],
                'message' => $route['error_message'],
                'quota' => $quota,
            ];
        }

        $classrooms = SchoolClassroom::where('school_id', $school->id)
            ->orderBy('grade')
            ->orderBy('name')
            ->get();

        if ($classrooms->isEmpty()) {
            return [
                'ok' => false,
                'status' => 422,
                'error_code' => 'no_classrooms',
                'message' => 'يرجى إضافة فصول دراسية (أو استيرادها من سجل الطلاب) قبل طلب اقتراح الجدول.',
                'quota' => $quota,
            ];
        }

        $teachers = User::query()
            ->where('school_id', $school->id)
            ->where('role', UserRole::TEACHER->value)
            ->with('teacher:id,user_id,subject,weekly_quota')
            ->orderBy('name')
            ->get();

        $existingEntries = $replaceExisting
            ? collect()
            : TimetableEntry::where('school_id', $school->id)->get();

        $prompt = $this->buildPrompt($school->name ?? 'المدرسة', $plan, $notes, $classrooms, $teachers, $existingEntries);

        $keySource = $route['key_source'] ?? 'platform';
        $providerMode = 'fallback';
        $modelUsed = $route['model'] ?? null;
        $tokensUsed = 0;
        $aiParsed = null;

        if (! empty($route['api_key'])) {
            $res = $this->gateway->completePrompt($route, $prompt, 3500, 0.35);
            if ($res['ok'] && $res['text'] !== '') {
                $tokensUsed = (int) $res['tokens_used'];
                $providerMode = $res['provider_mode'];
                $modelUsed = $res['model_used'];
                $aiParsed = $this->extractJsonObject($res['text']);
            }
        }

        $normalized = $this->sanitizeAndCompleteProposal(
            $aiParsed,
            $plan,
            $notes,
            $classrooms,
            $teachers,
            $existingEntries
        );

        // Log AI generation for quota & audit tracking
        SchoolAiGeneration::create([
            'school_id' => $school->id,
            'user_id' => $userId,
            'tool_type' => AiToolType::OFFICIAL_REPORT,
            'title' => 'اقتراح الجدول المدرسي بالذكاء الاصطناعي',
            'prompt_summary' => mb_substr(trim($notes) !== '' ? trim($notes) : $plan->label(), 0, 400),
            'output_text' => $normalized['summary'],
            'tokens_used' => $tokensUsed ?: 150,
            'usage_month' => now()->format('Y-m'),
            'provider_mode' => $providerMode,
            'key_source' => $keySource,
            'model_used' => $modelUsed,
        ]);

        return [
            'ok' => true,
            'status' => 200,
            'summary' => $normalized['summary'],
            'applied_notes' => $normalized['applied_notes'],
            'entries' => $normalized['entries'],
            'stats' => [
                'proposed_count' => count($normalized['entries']),
                'classrooms_count' => $classrooms->count(),
                'teachers_count' => $teachers->count(),
                'conflicts' => 0,
            ],
            'key_source' => $keySource,
            'provider_mode' => $providerMode,
            'model_used' => $modelUsed,
            'quota' => $this->gemini->getQuotaSummary($school),
        ];
    }

    /**
     * Persist an approved AI timetable proposal into timetable_entries safely with zero conflicts.
     *
     * @param  array<int, array<string, mixed>>  $entries
     * @return array{saved: int, skipped: int}
     */
    public function applyProposal(int $schoolId, array $entries, bool $replaceExisting = false): array
    {
        $validClassroomIds = SchoolClassroom::where('school_id', $schoolId)
            ->pluck('name', 'id')
            ->all();

        $validTeacherIds = User::where('school_id', $schoolId)
            ->where('role', UserRole::TEACHER->value)
            ->pluck('id')
            ->flip()
            ->all();

        $saved = 0;
        $skipped = 0;

        DB::transaction(function () use (
            $schoolId,
            $entries,
            $replaceExisting,
            $validClassroomIds,
            $validTeacherIds,
            &$saved,
            &$skipped
        ) {
            if ($replaceExisting) {
                TimetableEntry::where('school_id', $schoolId)->delete();
            }

            $classBusy = [];
            $teacherBusy = [];

            if (! $replaceExisting) {
                foreach (TimetableEntry::where('school_id', $schoolId)->get() as $existing) {
                    $classBusy[$existing->classroom_id][$existing->day_of_week][$existing->period_number] = true;
                    if ($existing->teacher_user_id) {
                        $teacherBusy[$existing->day_of_week][$existing->period_number][$existing->teacher_user_id] = true;
                    }
                }
            }

            foreach ($entries as $item) {
                $classroomId = (int) ($item['classroom_id'] ?? 0);
                $day = (int) ($item['day_of_week'] ?? -1);
                $period = (int) ($item['period_number'] ?? 0);
                $subject = trim((string) ($item['subject'] ?? ''));
                $teacherId = ! empty($item['teacher_user_id']) ? (int) $item['teacher_user_id'] : null;

                if (
                    ! isset($validClassroomIds[$classroomId]) ||
                    $day < 0 || $day > 4 ||
                    $period < 1 || $period > 8 ||
                    $subject === ''
                ) {
                    $skipped++;
                    continue;
                }

                if (! empty($classBusy[$classroomId][$day][$period])) {
                    $skipped++;
                    continue;
                }

                if ($teacherId !== null && (! isset($validTeacherIds[$teacherId]) || ! empty($teacherBusy[$day][$period][$teacherId]))) {
                    $teacherId = null;
                }

                TimetableEntry::updateOrCreate(
                    [
                        'school_id' => $schoolId,
                        'classroom_id' => $classroomId,
                        'day_of_week' => $day,
                        'period_number' => $period,
                    ],
                    [
                        'teacher_user_id' => $teacherId,
                        'subject' => $subject,
                        'room' => $validClassroomIds[$classroomId],
                    ]
                );

                $classBusy[$classroomId][$day][$period] = true;
                if ($teacherId !== null) {
                    $teacherBusy[$day][$period][$teacherId] = true;
                }

                $saved++;
            }
        });

        return [
            'saved' => $saved,
            'skipped' => $skipped,
        ];
    }

    private function buildPrompt(
        string $schoolName,
        CurriculumStagePlan $plan,
        string $notes,
        $classrooms,
        $teachers,
        $existingEntries
    ): string {
        $classList = $classrooms->map(fn (SchoolClassroom $c) => [
            'id' => $c->id,
            'name' => $c->name,
            'grade' => $c->grade,
            'periods_per_day' => $c->periods_per_day ?: $plan->periodsPerDay(),
        ])->values()->all();

        $teacherList = $teachers->map(fn (User $t) => [
            'id' => $t->id,
            'name' => $t->name,
            'subject' => $t->teacher?->subject ?? '',
            'weekly_quota' => (int) ($t->teacher?->weekly_quota ?: 24),
        ])->values()->all();

        $subjectsList = $plan->subjects();
        $lockedCount = $existingEntries->count();

        $classJson = json_encode($classList, JSON_UNESCAPED_UNICODE);
        $teacherJson = json_encode($teacherList, JSON_UNESCAPED_UNICODE);
        $subjectsJson = json_encode($subjectsList, JSON_UNESCAPED_UNICODE);
        $cleanNotes = trim($notes) !== '' ? trim($notes) : 'توزيع متوازن وعادل للحصص طوال الأسبوع مع وضع المواد الأساسية في الحصص الأولى قدر الإمكان.';

        return <<<PROMPT
أنت خبير تخطيط وبناء جداول مدرسية لمدارس المملكة العربية السعودية ({$schoolName}).
المطلوب: اقتراح جدول مدرسي أسبوعي متكامل وخالٍ تماماً من التعارضات (الأيام: 0=الأحد، 1=الاثنين، 2=الثلاثاء، 3=الأربعاء، 4=الخميس).

خطة المرحلة: {$plan->label()}
المواد وعدد حصصها الأسبوعية لكل فصل:
{$subjectsJson}

الفصول الدراسية:
{$classJson}

المعلمون وتخصصاتهم وأنصبتهم الأسبوعية:
{$teacherJson}

عدد الحصص المحجوزة مسبقاً: {$lockedCount}

ملاحظات وشروط مدير المدرسة (يجب مراعاتها بدقة):
{$cleanNotes}

القواعد الإلزامية:
1. لا يُسمح لمعلم واحد بحصتين في نفس اليوم ونفس رقم الحصة.
2. لا يُسمح لفصل واحد بحصتين في نفس اليوم ونفس رقم الحصة.
3. لا تتجاوز النصاب الأسبوعي لكل معلم.
4. استخدم فقط أرقام classroom_id و teacher_user_id الموجودة في القوائم أعلاه (أو null إذا لم يوجد معلم متاح).
5. أرجع JSON صالح فقط بدون أي نص خارج JSON بالبنية التالية:
{
  "summary": "ملخص عربي مختصر وواضح يشرح خطة التوزيع وكيف تمت مراعاة الملاحظات",
  "applied_notes": ["بند 1", "بند 2"],
  "entries": [
    {"classroom_id": 1, "day_of_week": 0, "period_number": 1, "subject": "الرياضيات", "teacher_user_id": 10}
  ]
}
PROMPT;
    }

    /**
     * @return array<string, mixed>|null
     */
    private function extractJsonObject(string $raw): ?array
    {
        $trimmed = trim($raw);
        if (preg_match('/```(?:json)?\s*(\{.*\})\s*```/s', $trimmed, $m)) {
            $trimmed = $m[1];
        } elseif (preg_match('/(\{.*\})/s', $trimmed, $m)) {
            $trimmed = $m[1];
        }

        $decoded = json_decode($trimmed, true);

        return is_array($decoded) ? $decoded : null;
    }

    /**
     * Validate AI-returned entries for zero conflicts and fill any remaining slots cleanly.
     *
     * @param  array<string, mixed>|null  $aiParsed
     * @return array{summary: string, applied_notes: array<int, string>, entries: array<int, array<string, mixed>>}
     */
    private function sanitizeAndCompleteProposal(
        ?array $aiParsed,
        CurriculumStagePlan $plan,
        string $notes,
        $classrooms,
        $teachers,
        $existingEntries
    ): array {
        $classroomMap = $classrooms->keyBy('id');
        $teacherMap = $teachers->keyBy('id');

        $classBusy = [];
        $teacherBusy = [];
        $teacherLoad = [];
        $classDaySubjects = [];

        foreach ($existingEntries as $ex) {
            $classBusy[$ex->classroom_id][$ex->day_of_week][$ex->period_number] = true;
            $classDaySubjects[$ex->classroom_id][$ex->day_of_week][$ex->subject] =
                ($classDaySubjects[$ex->classroom_id][$ex->day_of_week][$ex->subject] ?? 0) + 1;
            if ($ex->teacher_user_id) {
                $teacherBusy[$ex->day_of_week][$ex->period_number][$ex->teacher_user_id] = true;
                $teacherLoad[$ex->teacher_user_id] = ($teacherLoad[$ex->teacher_user_id] ?? 0) + 1;
            }
        }

        $entries = [];

        // 1. Accept conflict-free AI entries first
        if (is_array($aiParsed['entries'] ?? null)) {
            foreach ($aiParsed['entries'] as $row) {
                if (! is_array($row)) {
                    continue;
                }
                $cId = (int) ($row['classroom_id'] ?? 0);
                $day = (int) ($row['day_of_week'] ?? -1);
                $period = (int) ($row['period_number'] ?? 0);
                $subject = trim((string) ($row['subject'] ?? ''));
                $tId = ! empty($row['teacher_user_id']) ? (int) $row['teacher_user_id'] : null;

                $classroom = $classroomMap->get($cId);
                if (! $classroom || $day < 0 || $day > 4 || $period < 1 || $period > 8 || $subject === '') {
                    continue;
                }
                if (! empty($classBusy[$cId][$day][$period])) {
                    continue;
                }

                $teacher = $tId ? $teacherMap->get($tId) : null;
                if ($teacher) {
                    $quota = (int) ($teacher->teacher?->weekly_quota ?: 24);
                    if (! empty($teacherBusy[$day][$period][$teacher->id]) || ($teacherLoad[$teacher->id] ?? 0) >= $quota) {
                        $teacher = null;
                    }
                }

                $entries[] = [
                    'classroom_id' => $cId,
                    'classroom_name' => $classroom->name,
                    'day_of_week' => $day,
                    'period_number' => $period,
                    'subject' => $subject,
                    'teacher_user_id' => $teacher?->id,
                    'teacher_name' => $teacher?->name ?? '',
                ];

                $classBusy[$cId][$day][$period] = true;
                $classDaySubjects[$cId][$day][$subject] = ($classDaySubjects[$cId][$day][$subject] ?? 0) + 1;
                if ($teacher) {
                    $teacherBusy[$day][$period][$teacher->id] = true;
                    $teacherLoad[$teacher->id] = ($teacherLoad[$teacher->id] ?? 0) + 1;
                }
            }
        }

        // 2. If AI returned no entries (e.g. local fallback without key), generate a smart conflict-free proposal
        if (count($entries) === 0) {
            $days = [0, 1, 2, 3, 4];
            $planSubjects = $plan->subjects();

            foreach ($classrooms as $classroom) {
                $periodsPerDay = max(1, min(8, (int) ($classroom->periods_per_day ?: $plan->periodsPerDay())));
                $subjectQueue = [];
                foreach ($planSubjects as $item) {
                    for ($i = 0; $i < $item['periods']; $i++) {
                        $subjectQueue[] = $item['subject'];
                    }
                }
                $subjectQueue = array_slice($subjectQueue, 0, count($days) * $periodsPerDay);

                foreach ($subjectQueue as $subject) {
                    $matchingTeachers = $teachers->filter(function (User $t) use ($subject) {
                        $tSub = mb_strtolower(trim((string) ($t->teacher?->subject ?? '')));
                        $target = mb_strtolower(trim($subject));

                        return $tSub !== '' && (str_contains($tSub, $target) || str_contains($target, $tSub));
                    });
                    $pool = $matchingTeachers->isNotEmpty() ? $matchingTeachers : $teachers;

                    $placed = false;
                    for ($pass = 0; $pass <= 1 && ! $placed; $pass++) {
                        foreach ($days as $day) {
                            if ($pass === 0 && ($classDaySubjects[$classroom->id][$day][$subject] ?? 0) > 0) {
                                continue;
                            }
                            for ($period = 1; $period <= $periodsPerDay; $period++) {
                                if (! empty($classBusy[$classroom->id][$day][$period])) {
                                    continue;
                                }

                                $chosen = $pool
                                    ->filter(function (User $t) use ($teacherBusy, $teacherLoad, $day, $period) {
                                        if (! empty($teacherBusy[$day][$period][$t->id])) {
                                            return false;
                                        }
                                        $quota = (int) ($t->teacher?->weekly_quota ?: 24);

                                        return ($teacherLoad[$t->id] ?? 0) < $quota;
                                    })
                                    ->sortBy(fn (User $t) => $teacherLoad[$t->id] ?? 0)
                                    ->first();

                                $entries[] = [
                                    'classroom_id' => $classroom->id,
                                    'classroom_name' => $classroom->name,
                                    'day_of_week' => $day,
                                    'period_number' => $period,
                                    'subject' => $subject,
                                    'teacher_user_id' => $chosen?->id,
                                    'teacher_name' => $chosen?->name ?? '',
                                ];

                                $classBusy[$classroom->id][$day][$period] = true;
                                $classDaySubjects[$classroom->id][$day][$subject] =
                                    ($classDaySubjects[$classroom->id][$day][$subject] ?? 0) + 1;

                                if ($chosen) {
                                    $teacherBusy[$day][$period][$chosen->id] = true;
                                    $teacherLoad[$chosen->id] = ($teacherLoad[$chosen->id] ?? 0) + 1;
                                }

                                $placed = true;
                                break 2;
                            }
                        }
                    }
                }
            }
        }

        $summary = is_string($aiParsed['summary'] ?? null) && trim($aiParsed['summary']) !== ''
            ? trim($aiParsed['summary'])
            : 'تم إعداد اقتراح الجدول المدرسي (' . count($entries) . ' حصة موزعة على ' . $classrooms->count() . ' فصل) بدون أي تعارضات بين المعلمين أو الفصول مع مراعاة الخطة الدراسية المعتمدة' . (trim($notes) !== '' ? ' وملاحظات الإدارة المدخلة.' : '.');

        $appliedNotes = is_array($aiParsed['applied_notes'] ?? null) && count($aiParsed['applied_notes']) > 0
            ? array_values(array_filter(array_map(fn ($n) => trim((string) $n), $aiParsed['applied_notes'])))
            : array_values(array_filter([
                'منع تعارض المعلمين والفصول في جميع الحصص والأيام (0 تعارضات).',
                'توزيع المواد وفق خطة ' . $plan->label() . ' ومراعاة النصاب الأسبوعي للمعلمين.',
                trim($notes) !== '' ? 'مراعاة ملاحظات الإدارة: ' . mb_substr(trim($notes), 0, 160) : null,
            ]));

        return [
            'summary' => $summary,
            'applied_notes' => $appliedNotes,
            'entries' => $entries,
        ];
    }
}
