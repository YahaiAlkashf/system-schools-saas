<?php

namespace App\Services;

use App\Enums\SchoolToolkitKey;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolToolkitSetting;
use App\Models\User;

class ToolkitPermissionService
{
    /** @var array<int, list<array<string, mixed>>> */
    private array $toolkitsCache = [];

    public function forgetSchoolCache(int $schoolId): void
    {
        unset($this->toolkitsCache[$schoolId]);
    }

    /**
     * Get all 17 toolkits with effective school settings.
     *
     * @return list<array<string, mixed>>
     */
    public function getSchoolToolkits(int $schoolId): array
    {
        if (isset($this->toolkitsCache[$schoolId])) {
            return $this->toolkitsCache[$schoolId];
        }

        $saved = SchoolToolkitSetting::where('school_id', $schoolId)
            ->get()
            ->filter(fn (SchoolToolkitSetting $s) => $s->toolkit_key instanceof SchoolToolkitKey)
            ->keyBy(fn (SchoolToolkitSetting $s) => $s->toolkit_key->value);

        $list = [];
        foreach (SchoolToolkitKey::cases() as $key) {
            /** @var SchoolToolkitSetting|null $row */
            $row = $saved->get($key->value);
            $list[] = [
                'key' => $key->value,
                'official_code' => $key->officialCode(),
                'section' => $key->section(),
                'section_label' => $key->sectionLabel(),
                'label' => $key->label(),
                'description' => $key->description(),
                'icon' => $key->icon(),
                'is_enabled' => $row ? (bool) $row->is_enabled : true,
                'allowed_roles' => $row ? ($row->allowed_roles ?? []) : $key->defaultRoles(),
                'allowed_user_ids' => $row ? array_map('intval', $row->allowed_user_ids ?? []) : [],
                'default_roles' => $key->defaultRoles(),
                'route_prefixes' => $key->routePrefixes(),
            ];
        }

        return $this->toolkitsCache[$schoolId] = $list;
    }

    /**
     * Get the toolkit keys allowed by the school's frozen plan snapshot (null = all allowed).
     *
     * @return list<string>|null
     */
    public function planAllowedToolkitKeys(int $schoolId, ?School $school = null): ?array
    {
        $school = $school ?? School::select(['id', 'subscription_plan_snapshot'])->find($schoolId);
        if (! $school || ! is_array($school->subscription_plan_snapshot)) {
            return null;
        }

        if (! array_key_exists('allowed_toolkit_keys', $school->subscription_plan_snapshot)) {
            return null;
        }

        $keys = $school->subscription_plan_snapshot['allowed_toolkit_keys'];
        if (! is_array($keys)) {
            return null;
        }

        $normalized = array_values($keys);

        // Legacy 12-toolkit snapshot compatibility: expand deprecated 'admin_services' snapshots
        if (in_array('admin_services', $normalized, true)) {
            $normalized[] = SchoolToolkitKey::SCHOOL_FINANCE_FACILITIES->value;
            if (in_array(SchoolToolkitKey::LEADERSHIP->value, $normalized, true)) {
                $normalized[] = SchoolToolkitKey::QUALITY_EVALUATION->value;
            }
            if (in_array(SchoolToolkitKey::EDUCATIONAL_AFFAIRS->value, $normalized, true)) {
                $normalized[] = SchoolToolkitKey::EXAMS_ASSESSMENT->value;
            }
            if (in_array(SchoolToolkitKey::SCHOOL_FINANCE_FACILITIES->value, $normalized, true)) {
                $normalized[] = SchoolToolkitKey::SAFETY_SECURITY->value;
                $normalized[] = SchoolToolkitKey::SCHOOL_ENVIRONMENT->value;
            }
            if (in_array(SchoolToolkitKey::SPECIAL_ED_GIFTED->value, $normalized, true)) {
                $normalized[] = SchoolToolkitKey::SCHOOL_HEALTH->value;
            }
            if (in_array(SchoolToolkitKey::COUNSELING_GUIDANCE->value, $normalized, true)) {
                $normalized[] = SchoolToolkitKey::INTELLECTUAL_AWARENESS->value;
            }
            $normalized = array_values(array_unique(array_filter(
                $normalized,
                fn (string $k) => $k !== 'admin_services'
            )));
        }

        return $normalized;
    }

    /**
     * Return accessible toolkit keys for a given user.
     * Enforces: (1) school active access, (2) plan snapshot allowed_toolkit_keys, (3) principal school_toolkit_settings.
     *
     * @return list<string>
     */
    public function accessibleKeysForUser(User $user): array
    {
        if ($user->isSuperAdmin() || ! $user->school_id) {
            return array_map(fn (SchoolToolkitKey $k) => $k->value, SchoolToolkitKey::cases());
        }

        $school = $user->loadMissing('school')->school;

        if ($school && ! $school->hasActiveAccess()) {
            return [];
        }

        $planAllowed = $this->planAllowedToolkitKeys((int) $user->school_id, $school);
        $toolkits = $this->getSchoolToolkits((int) $user->school_id);
        $roleValue = $user->role instanceof UserRole ? $user->role->value : (string) $user->role;

        $accessible = [];
        foreach ($toolkits as $tk) {
            // Step 2: Plan snapshot filter
            if ($planAllowed !== null && ! in_array($tk['key'], $planAllowed, true)) {
                continue;
            }

            // Step 3: Principal's school_toolkit_settings
            if (! $tk['is_enabled']) {
                continue;
            }

            if ($user->isPrincipal()) {
                $accessible[] = $tk['key'];
                continue;
            }

            $inRole = in_array($roleValue, $tk['allowed_roles'], true);
            $inUsers = in_array((int) $user->id, $tk['allowed_user_ids'], true);

            if ($inRole || $inUsers) {
                $accessible[] = $tk['key'];
            }
        }

        return $accessible;
    }

    /**
     * Detailed access check returning reason when denied.
     *
     * @return array{allowed: bool, reason: string|null}
     */
    public function evaluateAccess(User $user, SchoolToolkitKey $toolkit): array
    {
        if ($user->isSuperAdmin() || ! $user->school_id) {
            return ['allowed' => true, 'reason' => null];
        }

        $school = School::select(['id', 'is_active', 'is_trial', 'subscription_ends_at', 'trial_ends_at', 'subscription_plan_snapshot'])
            ->find($user->school_id);

        // 1. Check active subscription / trial
        if ($school && ! $school->hasActiveAccess()) {
            return ['allowed' => false, 'reason' => $school->expiredAccessMessage()];
        }

        // 2. Check frozen plan snapshot allowed_toolkit_keys
        $planAllowed = $this->planAllowedToolkitKeys((int) $user->school_id);
        if ($planAllowed !== null && ! in_array($toolkit->value, $planAllowed, true)) {
            return ['allowed' => false, 'reason' => "حقيبة ({$toolkit->label()}) غير مشمولة في باقة المدرسة الحالية."];
        }

        // 3. Check school_toolkit_settings
        if (! $this->canAccessToolkit($user, $toolkit)) {
            return ['allowed' => false, 'reason' => "تم إغلاق صلاحية الوصول إلى ({$toolkit->label()}) من قبل مدير المدرسة."];
        }

        return ['allowed' => true, 'reason' => null];
    }

    /**
     * Check whether a user can access a specific toolkit.
     */
    public function canAccessToolkit(User $user, SchoolToolkitKey $toolkit): bool
    {
        return in_array($toolkit->value, $this->accessibleKeysForUser($user), true);
    }

    /**
     * Resolve which toolkit a request path belongs to (if any).
     */
    public function resolveToolkitByPath(string $path): ?SchoolToolkitKey
    {
        $normalized = ltrim($path, '/');

        foreach (SchoolToolkitKey::cases() as $key) {
            foreach ($key->routePrefixes() as $prefix) {
                if ($normalized === $prefix || str_starts_with($normalized, $prefix . '/')) {
                    return $key;
                }
            }
        }

        return null;
    }
}
