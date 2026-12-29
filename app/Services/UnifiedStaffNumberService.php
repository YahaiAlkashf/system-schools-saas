<?php

namespace App\Services;

use App\Enums\StaffTypeCode;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\User;

class UnifiedStaffNumberService
{
    public function resolveStaffType(User $user): ?StaffTypeCode
    {
        if ($user->staff_type_code instanceof StaffTypeCode) {
            return $user->staff_type_code;
        }
        if (is_string($user->staff_type_code) && ($parsed = StaffTypeCode::tryFrom($user->staff_type_code))) {
            return $parsed;
        }

        $role = $user->role instanceof UserRole ? $user->role : UserRole::tryFrom((string) $user->role);

        return match ($role) {
            UserRole::PRINCIPAL => StaffTypeCode::PR,
            UserRole::VICE_PRINCIPAL => StaffTypeCode::ED,
            UserRole::COUNSELOR => StaffTypeCode::C,
            UserRole::TEACHER => StaffTypeCode::T,
            UserRole::ADMIN_STAFF => StaffTypeCode::R,
            UserRole::GUARD => StaffTypeCode::G,
            default => null,
        };
    }

    public function generateForUser(User $user): ?string
    {
        if (! $user->school_id) {
            return null;
        }

        $type = $this->resolveStaffType($user);
        if (! $type) {
            return null;
        }

        $schoolCode = School::where('id', $user->school_id)->value('ministry_code');
        $cleanCode = preg_replace('/[^A-Za-z0-9]/', '', (string) $schoolCode) ?: (string) $user->school_id;

        $prefix = "MIDRAK-SCH-{$cleanCode}-{$type->value}-";

        $existingCount = User::where('school_id', $user->school_id)
            ->where('unified_staff_number', 'like', $prefix . '%')
            ->count();

        $seq = $existingCount + 1;
        $candidate = $prefix . str_pad((string) $seq, 3, '0', STR_PAD_LEFT);

        while (User::where('unified_staff_number', $candidate)->exists()) {
            $seq++;
            $candidate = $prefix . str_pad((string) $seq, 3, '0', STR_PAD_LEFT);
        }

        return $candidate;
    }
}
