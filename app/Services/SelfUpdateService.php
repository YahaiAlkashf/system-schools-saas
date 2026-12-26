<?php

namespace App\Services;

use App\Enums\SelfUpdateRequestStatus;
use App\Enums\SelfUpdateTargetType;
use App\Enums\WhatsAppMessageType;
use App\Models\AdministrativeStaff;
use App\Models\Counselor;
use App\Models\School;
use App\Models\SelfUpdateRequest;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\User;
use App\Models\VicePrincipal;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SelfUpdateService
{
    public function __construct(private readonly GowaWhatsAppService $gowa) {}

    /**
     * Ordered field definitions for each school member type.
     *
     * @return array<int, array{key: string, label: string, type: string, required?: bool, dir?: string}>
     */
    public function fieldDefinitions(SelfUpdateTargetType $type): array
    {
        return match ($type) {
            SelfUpdateTargetType::STUDENT => [
                ['key' => 'name', 'label' => 'اسم الطالب الكامل', 'type' => 'text', 'required' => true],
                ['key' => 'national_id', 'label' => 'رقم الهوية / الإقامة', 'type' => 'text', 'dir' => 'ltr'],
                ['key' => 'birth_date', 'label' => 'تاريخ الميلاد', 'type' => 'date'],
                ['key' => 'nationality', 'label' => 'الجنسية', 'type' => 'text'],
                ['key' => 'grade', 'label' => 'الصف الدراسي', 'type' => 'text'],
                ['key' => 'classroom', 'label' => 'الفصل / الشعبة', 'type' => 'text'],
                ['key' => 'guardian_name', 'label' => 'اسم ولي الأمر', 'type' => 'text'],
                ['key' => 'guardian_relation', 'label' => 'صلة القرابة', 'type' => 'text'],
                ['key' => 'parent_phone', 'label' => 'جوال ولي الأمر', 'type' => 'text', 'dir' => 'ltr'],
                ['key' => 'emergency_phone', 'label' => 'جوال الطوارئ', 'type' => 'text', 'dir' => 'ltr'],
                ['key' => 'health_status', 'label' => 'الحالة الصحية', 'type' => 'text'],
                ['key' => 'chronic_diseases', 'label' => 'الأمراض المزمنة (إن وجدت)', 'type' => 'text'],
                ['key' => 'transport_type', 'label' => 'وسيلة النقل', 'type' => 'text'],
                ['key' => 'address', 'label' => 'العنوان الوطني / الحي', 'type' => 'text'],
                ['key' => 'notes', 'label' => 'ملاحظات إضافية', 'type' => 'textarea'],
            ],
            SelfUpdateTargetType::TEACHER => [
                ['key' => 'name', 'label' => 'الاسم الكامل', 'type' => 'text', 'required' => true],
                ['key' => 'phone', 'label' => 'رقم الجوال', 'type' => 'text', 'dir' => 'ltr'],
                ['key' => 'email', 'label' => 'البريد الإلكتروني', 'type' => 'email', 'dir' => 'ltr'],
                ['key' => 'national_id', 'label' => 'رقم الهوية', 'type' => 'text', 'dir' => 'ltr'],
                ['key' => 'subject', 'label' => 'المادة الدراسية', 'type' => 'text'],
                ['key' => 'specialty', 'label' => 'التخصص', 'type' => 'text'],
                ['key' => 'qualification', 'label' => 'المؤهل العلمي', 'type' => 'text'],
                ['key' => 'qualification_date', 'label' => 'تاريخ المؤهل', 'type' => 'date'],
                ['key' => 'professional_license', 'label' => 'الرخصة المهنية', 'type' => 'text'],
                ['key' => 'job_number', 'label' => 'الرقم الوظيفي', 'type' => 'text', 'dir' => 'ltr'],
                ['key' => 'job_title', 'label' => 'المسمى الوظيفي', 'type' => 'text'],
                ['key' => 'rank_level', 'label' => 'الرتبة / المستوى', 'type' => 'text'],
                ['key' => 'current_work', 'label' => 'العمل الحالي', 'type' => 'text'],
                ['key' => 'weekly_quota', 'label' => 'النصاب الأسبوعي', 'type' => 'number', 'dir' => 'ltr'],
                ['key' => 'hire_date', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                ['key' => 'notes', 'label' => 'ملاحظات إضافية', 'type' => 'textarea'],
            ],
            SelfUpdateTargetType::VICE_PRINCIPAL => [
                ['key' => 'name', 'label' => 'الاسم الكامل', 'type' => 'text', 'required' => true],
                ['key' => 'phone', 'label' => 'رقم الجوال', 'type' => 'text', 'dir' => 'ltr'],
                ['key' => 'email', 'label' => 'البريد الإلكتروني', 'type' => 'email', 'dir' => 'ltr'],
                ['key' => 'national_id', 'label' => 'رقم الهوية', 'type' => 'text', 'dir' => 'ltr'],
                ['key' => 'vp_track', 'label' => 'مسار الوكالة', 'type' => 'text'],
                ['key' => 'job_number', 'label' => 'الرقم الوظيفي', 'type' => 'text', 'dir' => 'ltr'],
                ['key' => 'qualification', 'label' => 'المؤهل العلمي', 'type' => 'text'],
                ['key' => 'specialty', 'label' => 'التخصص', 'type' => 'text'],
                ['key' => 'hire_date', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                ['key' => 'notes', 'label' => 'ملاحظات إضافية', 'type' => 'textarea'],
            ],
            SelfUpdateTargetType::COUNSELOR => [
                ['key' => 'name', 'label' => 'الاسم الكامل', 'type' => 'text', 'required' => true],
                ['key' => 'phone', 'label' => 'رقم الجوال', 'type' => 'text', 'dir' => 'ltr'],
                ['key' => 'email', 'label' => 'البريد الإلكتروني', 'type' => 'email', 'dir' => 'ltr'],
                ['key' => 'national_id', 'label' => 'رقم الهوية', 'type' => 'text', 'dir' => 'ltr'],
                ['key' => 'job_number', 'label' => 'الرقم الوظيفي', 'type' => 'text', 'dir' => 'ltr'],
                ['key' => 'qualification', 'label' => 'المؤهل العلمي', 'type' => 'text'],
                ['key' => 'specialty', 'label' => 'التخصص', 'type' => 'text'],
                ['key' => 'assigned_grades', 'label' => 'الصفوف المسندة', 'type' => 'text'],
                ['key' => 'hire_date', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                ['key' => 'notes', 'label' => 'ملاحظات إضافية', 'type' => 'textarea'],
            ],
            SelfUpdateTargetType::ADMIN_STAFF => [
                ['key' => 'name', 'label' => 'الاسم الكامل', 'type' => 'text', 'required' => true],
                ['key' => 'phone', 'label' => 'رقم الجوال', 'type' => 'text', 'dir' => 'ltr'],
                ['key' => 'email', 'label' => 'البريد الإلكتروني', 'type' => 'email', 'dir' => 'ltr'],
                ['key' => 'national_id', 'label' => 'رقم الهوية', 'type' => 'text', 'dir' => 'ltr'],
                ['key' => 'job_title', 'label' => 'المسمى الوظيفي', 'type' => 'text'],
                ['key' => 'job_number', 'label' => 'الرقم الوظيفي', 'type' => 'text', 'dir' => 'ltr'],
                ['key' => 'department', 'label' => 'القسم / الإدارة', 'type' => 'text'],
                ['key' => 'qualification', 'label' => 'المؤهل العلمي', 'type' => 'text'],
                ['key' => 'hire_date', 'label' => 'تاريخ التعيين', 'type' => 'date'],
                ['key' => 'notes', 'label' => 'ملاحظات إضافية', 'type' => 'textarea'],
            ],
        };
    }

    /**
     * Load the current persisted field values for a school member.
     *
     * @return array<string, mixed>
     */
    public function snapshotForTarget(
        int $schoolId,
        SelfUpdateTargetType $type,
        ?int $targetId,
        ?string $fallbackName = null,
        ?string $fallbackPhone = null
    ): array {
        if ($type === SelfUpdateTargetType::STUDENT) {
            $student = $targetId
                ? Student::where('school_id', $schoolId)->find($targetId)
                : null;

            return [
                'name' => $student?->name ?? ($fallbackName ?? ''),
                'national_id' => $student?->national_id ?? '',
                'birth_date' => $student?->birth_date?->toDateString() ?? '',
                'nationality' => $student?->nationality ?? '',
                'grade' => $student?->grade ?? '',
                'classroom' => $student?->classroom ?? '',
                'guardian_name' => $student?->guardian_name ?? '',
                'guardian_relation' => $student?->guardian_relation ?? '',
                'parent_phone' => $student?->parent_phone ?? ($fallbackPhone ?? ''),
                'emergency_phone' => $student?->emergency_phone ?? '',
                'health_status' => $student?->health_status ?? '',
                'chronic_diseases' => $student?->chronic_diseases ?? '',
                'transport_type' => $student?->transport_type ?? '',
                'address' => $student?->address ?? '',
                'notes' => '',
            ];
        }

        $user = $targetId
            ? User::with(['teacher', 'vicePrincipal', 'counselor', 'administrativeStaff'])
                ->where('school_id', $schoolId)
                ->find($targetId)
            : null;

        $base = [
            'name' => $user?->name ?? ($fallbackName ?? ''),
            'phone' => $user?->phone ?? ($fallbackPhone ?? ''),
            'email' => $user?->email ?? '',
            'national_id' => $user?->national_id ?? '',
            'notes' => '',
        ];

        return match ($type) {
            SelfUpdateTargetType::TEACHER => array_merge($base, [
                'national_id' => $user?->teacher?->national_id ?? ($user?->national_id ?? ''),
                'subject' => $user?->teacher?->subject ?? '',
                'specialty' => $user?->teacher?->specialty ?? '',
                'qualification' => $user?->teacher?->qualification ?? '',
                'qualification_date' => (string) ($user?->teacher?->qualification_date ?? ''),
                'professional_license' => $user?->teacher?->professional_license ?? '',
                'job_number' => $user?->teacher?->job_number ?? '',
                'job_title' => $user?->teacher?->job_title ?? '',
                'rank_level' => $user?->teacher?->rank_level ?? '',
                'current_work' => $user?->teacher?->current_work ?? '',
                'weekly_quota' => $user?->teacher?->weekly_quota ?? '',
                'hire_date' => (string) ($user?->teacher?->hire_date ?? ''),
            ]),
            SelfUpdateTargetType::VICE_PRINCIPAL => array_merge($base, [
                'national_id' => $user?->vicePrincipal?->national_id ?? ($user?->national_id ?? ''),
                'vp_track' => $user?->vicePrincipal?->vp_track ?? '',
                'job_number' => $user?->vicePrincipal?->job_number ?? '',
                'qualification' => $user?->vicePrincipal?->qualification ?? '',
                'specialty' => $user?->vicePrincipal?->specialty ?? '',
                'hire_date' => (string) ($user?->vicePrincipal?->hire_date ?? ''),
            ]),
            SelfUpdateTargetType::COUNSELOR => array_merge($base, [
                'national_id' => $user?->counselor?->national_id ?? ($user?->national_id ?? ''),
                'job_number' => $user?->counselor?->job_number ?? '',
                'qualification' => $user?->counselor?->qualification ?? '',
                'specialty' => $user?->counselor?->specialty ?? '',
                'assigned_grades' => $user?->counselor?->assigned_grades ?? '',
                'hire_date' => (string) ($user?->counselor?->hire_date ?? ''),
            ]),
            SelfUpdateTargetType::ADMIN_STAFF => array_merge($base, [
                'national_id' => $user?->administrativeStaff?->national_id ?? ($user?->national_id ?? ''),
                'job_title' => $user?->administrativeStaff?->job_title ?? '',
                'job_number' => $user?->administrativeStaff?->job_number ?? '',
                'department' => $user?->administrativeStaff?->department ?? '',
                'qualification' => $user?->administrativeStaff?->qualification ?? '',
                'hire_date' => (string) ($user?->administrativeStaff?->hire_date ?? ''),
            ]),
            default => $base,
        };
    }

    /**
     * Build a structured before -> after diff for Principal review.
     *
     * @return array<int, array{key: string, label: string, old: string, new: string, changed: bool}>
     */
    public function computeDiff(SelfUpdateRequest $req): array
    {
        $defs = $this->fieldDefinitions($req->target_type);
        $original = is_array($req->original_snapshot) && count($req->original_snapshot) > 0
            ? $req->original_snapshot
            : $this->snapshotForTarget($req->school_id, $req->target_type, $req->target_id, $req->target_name, $req->target_phone);
        $submitted = is_array($req->submitted_payload) ? $req->submitted_payload : [];

        $diff = [];
        foreach ($defs as $def) {
            $key = $def['key'];
            $oldVal = trim((string) ($original[$key] ?? ''));
            $newVal = array_key_exists($key, $submitted) ? trim((string) ($submitted[$key] ?? '')) : $oldVal;

            if ($oldVal === '' && $newVal === '') {
                continue;
            }

            $diff[] = [
                'key' => $key,
                'label' => $def['label'],
                'old' => $oldVal,
                'new' => $newVal,
                'changed' => $oldVal !== $newVal,
            ];
        }

        return $diff;
    }

    /**
     * Create a single self-update link (with original snapshot + expiry) and optionally send via WhatsApp.
     */
    public function createSingleLink(
        School $school,
        int $actorUserId,
        SelfUpdateTargetType $type,
        ?int $targetId,
        string $targetName,
        string $targetPhone,
        int $expiresDays = 7,
        bool $sendWhatsapp = true
    ): SelfUpdateRequest {
        $snapshot = $this->snapshotForTarget($school->id, $type, $targetId, $targetName, $targetPhone);
        $token = Str::random(36);

        $req = SelfUpdateRequest::create([
            'school_id' => $school->id,
            'token' => $token,
            'target_type' => $type,
            'target_id' => $targetId,
            'target_name' => trim($targetName),
            'target_phone' => trim($targetPhone),
            'status' => SelfUpdateRequestStatus::PENDING,
            'expires_at' => now()->addDays(max(1, min(60, $expiresDays))),
            'original_snapshot' => $snapshot,
            'created_by' => $actorUserId,
        ]);

        if ($sendWhatsapp && trim($targetPhone) !== '') {
            $url = url("/update/{$type->value}/{$token}");
            $body = "السلام عليكم ورحمة الله وبركاته،\nمن {$school->name}: يرجى مراجعة وتحديث بيانات ({$req->target_name}) عبر بوابة التحديث الذاتي التالية (صالح لمدة {$expiresDays} أيام):\n{$url}";
            $this->gowa->sendText(
                $school,
                $targetPhone,
                $body,
                WhatsAppMessageType::SELF_UPDATE_LINK,
                $req->target_name,
                $actorUserId
            );
        }

        return $req;
    }

    /**
     * Bulk campaign: send self-update links to all members of one or more target types (or everyone).
     *
     * @param  array<int, SelfUpdateTargetType>  $types
     * @return array{sent: int, skipped_no_phone: int, total_candidates: int}
     */
    public function sendBulkCampaign(
        School $school,
        int $actorUserId,
        array $types,
        int $expiresDays = 7,
        bool $sendWhatsapp = true
    ): array {
        $sent = 0;
        $skippedNoPhone = 0;
        $totalCandidates = 0;

        foreach ($types as $type) {
            if ($type === SelfUpdateTargetType::STUDENT) {
                $students = Student::where('school_id', $school->id)->orderBy('name')->get(['id', 'name', 'parent_phone']);
                foreach ($students as $student) {
                    $totalCandidates++;
                    $phone = trim((string) ($student->parent_phone ?? ''));
                    if ($phone === '') {
                        $skippedNoPhone++;
                        continue;
                    }
                    $this->createSingleLink($school, $actorUserId, $type, $student->id, $student->name, $phone, $expiresDays, $sendWhatsapp);
                    $sent++;
                }
                continue;
            }

            $role = $type->userRole();
            if (! $role) {
                continue;
            }

            $users = User::where('school_id', $school->id)
                ->where('role', $role->value)
                ->orderBy('name')
                ->get(['id', 'name', 'phone']);

            foreach ($users as $u) {
                $totalCandidates++;
                $phone = trim((string) ($u->phone ?? ''));
                if ($phone === '') {
                    $skippedNoPhone++;
                    continue;
                }
                $this->createSingleLink($school, $actorUserId, $type, $u->id, $u->name, $phone, $expiresDays, $sendWhatsapp);
                $sent++;
            }
        }

        return [
            'sent' => $sent,
            'skipped_no_phone' => $skippedNoPhone,
            'total_candidates' => $totalCandidates,
        ];
    }

    /**
     * Approve a submitted request and synchronize ALL submitted fields into the real member tables.
     */
    public function approveRequest(SelfUpdateRequest $req, int $reviewerId): bool
    {
        if ($req->status === SelfUpdateRequestStatus::APPROVED) {
            return false;
        }

        $payload = is_array($req->submitted_payload) ? $req->submitted_payload : [];

        DB::transaction(function () use ($req, $payload, $reviewerId) {
            if ($req->target_type === SelfUpdateTargetType::STUDENT) {
                $student = $req->target_id
                    ? Student::where('school_id', $req->school_id)->find($req->target_id)
                    : Student::where('school_id', $req->school_id)->where('name', $req->target_name)->first();

                if ($student) {
                    $studentFields = [
                        'name', 'national_id', 'birth_date', 'nationality', 'grade', 'classroom',
                        'guardian_name', 'guardian_relation', 'parent_phone', 'emergency_phone',
                        'health_status', 'chronic_diseases', 'transport_type', 'address',
                    ];
                    $update = [];
                    foreach ($studentFields as $field) {
                        if (array_key_exists($field, $payload) && $payload[$field] !== null && trim((string) $payload[$field]) !== '') {
                            $update[$field] = trim((string) $payload[$field]);
                        }
                    }
                    // Support legacy 'phone' key mapping to parent_phone
                    if (! isset($update['parent_phone']) && ! empty($payload['phone'])) {
                        $update['parent_phone'] = trim((string) $payload['phone']);
                    }
                    if (! empty($update)) {
                        $student->update($update);
                    }
                }
            } else {
                $user = $req->target_id
                    ? User::where('school_id', $req->school_id)->find($req->target_id)
                    : User::where('school_id', $req->school_id)->where('name', $req->target_name)->first();

                if ($user) {
                    $userUpdate = [];
                    if (! empty($payload['name'])) {
                        $userUpdate['name'] = trim((string) $payload['name']);
                    }
                    if (! empty($payload['phone'])) {
                        $userUpdate['phone'] = trim((string) $payload['phone']);
                    }
                    if (! empty($payload['national_id'])) {
                        $userUpdate['national_id'] = trim((string) $payload['national_id']);
                    }
                    if (! empty($payload['email'])) {
                        $candidateEmail = trim((string) $payload['email']);
                        $emailTaken = User::where('email', $candidateEmail)->where('id', '!=', $user->id)->exists();
                        if (! $emailTaken) {
                            $userUpdate['email'] = $candidateEmail;
                        }
                    }
                    if (! empty($userUpdate)) {
                        $user->update($userUpdate);
                    }

                    $this->syncRoleProfile($req->school_id, $user->id, $req->target_type, $payload);
                }
            }

            $req->update([
                'status' => SelfUpdateRequestStatus::APPROVED,
                'reviewed_at' => now(),
                'reviewed_by' => $reviewerId,
            ]);
        });

        return true;
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    private function syncRoleProfile(int $schoolId, int $userId, SelfUpdateTargetType $type, array $payload): void
    {
        $pick = function (array $keys) use ($payload): array {
            $out = [];
            foreach ($keys as $k) {
                if (array_key_exists($k, $payload) && $payload[$k] !== null && trim((string) $payload[$k]) !== '') {
                    $out[$k] = $k === 'weekly_quota' ? (int) $payload[$k] : trim((string) $payload[$k]);
                }
            }

            return $out;
        };

        if ($type === SelfUpdateTargetType::TEACHER) {
            $data = $pick([
                'national_id', 'subject', 'specialty', 'qualification', 'qualification_date',
                'professional_license', 'job_number', 'job_title', 'rank_level',
                'current_work', 'weekly_quota', 'hire_date',
            ]);
            if (! empty($data)) {
                Teacher::updateOrCreate(['user_id' => $userId, 'school_id' => $schoolId], $data);
            }
        } elseif ($type === SelfUpdateTargetType::VICE_PRINCIPAL) {
            $data = $pick(['national_id', 'vp_track', 'job_number', 'qualification', 'specialty', 'hire_date']);
            if (! empty($data)) {
                VicePrincipal::updateOrCreate(['user_id' => $userId, 'school_id' => $schoolId], $data);
            }
        } elseif ($type === SelfUpdateTargetType::COUNSELOR) {
            $data = $pick(['national_id', 'job_number', 'qualification', 'specialty', 'assigned_grades', 'hire_date']);
            if (! empty($data)) {
                Counselor::updateOrCreate(['user_id' => $userId, 'school_id' => $schoolId], $data);
            }
        } elseif ($type === SelfUpdateTargetType::ADMIN_STAFF) {
            $data = $pick(['national_id', 'job_title', 'job_number', 'department', 'qualification', 'hire_date']);
            if (! empty($data)) {
                AdministrativeStaff::updateOrCreate(['user_id' => $userId, 'school_id' => $schoolId], $data);
            }
        }
    }
}
