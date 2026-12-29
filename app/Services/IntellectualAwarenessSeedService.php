<?php

namespace App\Services;

use App\Enums\AwarenessAuditAction;
use App\Models\IaAuditLog;
use App\Models\IaBulletin;
use App\Models\IaPlanWeek;
use App\Models\IaScenario;
use App\Models\User;

class IntellectualAwarenessSeedService
{
    /** @var array<string, mixed>|null */
    private ?array $seedCache = null;

    /**
     * @return array<string, mixed>
     */
    public function loadSeed(): array
    {
        if ($this->seedCache !== null) {
            return $this->seedCache;
        }

        $path = database_path('data/intellectual_awareness_seed.json');
        $raw = is_file($path) ? json_decode((string) file_get_contents($path), true) : [];

        return $this->seedCache = is_array($raw) ? $raw : [];
    }

    /**
     * Idempotently ensure a school has the default 36 plan weeks, 20 scenarios, and 100 bulletins.
     */
    public function ensureSeededForSchool(int $schoolId): void
    {
        $seed = $this->loadSeed();
        $now = now();

        if (! IaPlanWeek::where('school_id', $schoolId)->exists()) {
            $rows = array_map(fn (array $w) => [
                'school_id' => $schoolId,
                'week_number' => $w['week_number'],
                'term' => $w['term'],
                'axis' => $w['axis'],
                'title' => $w['title'],
                'owner' => $w['owner'],
                'status' => $w['status'],
                'created_at' => $now,
                'updated_at' => $now,
            ], $seed['plan_weeks'] ?? []);

            if ($rows !== []) {
                IaPlanWeek::insert($rows);
            }
        }

        if (! IaScenario::where('school_id', $schoolId)->exists()) {
            $rows = array_map(fn (array $s) => [
                'school_id' => $schoolId,
                'title' => $s['title'],
                'stage' => $s['stage'],
                'question' => $s['question'],
                'takeaway' => $s['takeaway'],
                'is_custom' => false,
                'created_at' => $now,
                'updated_at' => $now,
            ], $seed['scenarios'] ?? []);

            if ($rows !== []) {
                IaScenario::insert($rows);
            }
        }

        if (! IaBulletin::where('school_id', $schoolId)->exists()) {
            $rows = array_map(fn (array $b) => [
                'school_id' => $schoolId,
                'sequence_no' => $b['sequence_no'],
                'title' => $b['title'],
                'body' => $b['body'],
                'target_group' => $b['target_group'],
                'dispatched_count' => 0,
                'created_at' => $now,
                'updated_at' => $now,
            ], $seed['bulletins'] ?? []);

            if ($rows !== []) {
                IaBulletin::insert($rows);
            }
        }
    }

    /**
     * @return list<array<string, string>>
     */
    public function crisisTemplates(): array
    {
        $seed = $this->loadSeed();

        return $seed['crisis_templates'] ?? [];
    }

    public function logAudit(User $user, AwarenessAuditAction $action, string $details): IaAuditLog
    {
        return IaAuditLog::create([
            'school_id' => $user->school_id,
            'user_id' => $user->id,
            'actor_name' => $user->name,
            'actor_role' => $user->role->label(),
            'action_type' => $action,
            'details' => $details,
        ]);
    }
}
