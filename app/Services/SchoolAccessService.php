<?php

namespace App\Services;

use App\Models\School;
use App\Models\User;

class SchoolAccessService
{
    /**
     * Resolve the school the user belongs to and switch it off when its subscription
     * has already expired while the school is still flagged as active.
     */
    public function resolveSchool(User $user): ?School
    {
        $school = $user->school()->first();

        if (! $school) {
            return null;
        }

        if ($school->isSubscriptionExpired() && $school->is_active) {
            $school->update(['is_active' => false]);
        }

        return $school;
    }

    /**
     * Whether the user may use their school dashboard, with the Arabic message to show
     * when access is blocked. A user with no school attached is left to the role check.
     *
     * @return array{school: School|null, allowed: bool, message: string|null}
     */
    public function check(User $user): array
    {
        $school = $this->resolveSchool($user);

        if (! $school || $school->hasActiveAccess()) {
            return [
                'school' => $school,
                'allowed' => true,
                'message' => null,
            ];
        }

        return [
            'school' => $school,
            'allowed' => false,
            'message' => $school->expiredAccessMessage(),
        ];
    }
}
