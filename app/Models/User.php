<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Enums\StaffTypeCode;
use App\Enums\UserRole;
use App\Services\UnifiedStaffNumberService;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Validation\ValidationException;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'school_id',
        'name',
        'email',
        'national_id',
        'phone',
        'password',
        'role',
        'staff_type_code',
        'unified_staff_number',
        'signature_data',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => UserRole::class,
            'staff_type_code' => StaffTypeCode::class,
        ];
    }

    protected static function booted(): void
    {
        $guardSinglePrincipal = function (self $user): void {
            $roleValue = $user->role instanceof UserRole ? $user->role->value : (string) $user->role;
            if ($roleValue !== UserRole::PRINCIPAL->value || empty($user->school_id)) {
                return;
            }

            $exists = static::query()
                ->where('school_id', $user->school_id)
                ->where('role', UserRole::PRINCIPAL->value)
                ->when($user->exists, fn ($q) => $q->where('id', '!=', $user->id))
                ->exists();

            if ($exists) {
                throw ValidationException::withMessages([
                    'role' => 'لا يمكن إضافة أكثر من مدير واحد لنفس المدرسة.',
                ]);
            }
        };

        static::creating($guardSinglePrincipal);
        static::updating($guardSinglePrincipal);

        static::creating(function (self $user): void {
            if (! $user->school_id) {
                return;
            }
            $svc = app(UnifiedStaffNumberService::class);
            $type = $svc->resolveStaffType($user);
            if ($type) {
                $user->staff_type_code = $type;
                if (empty($user->unified_staff_number)) {
                    $user->unified_staff_number = $svc->generateForUser($user);
                }
            }
        });
    }

    /**
     * School relationship (null for super_admin).
     */
    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    /**
     * Teacher profile details if user is a teacher.
     */
    public function teacher(): HasOne
    {
        return $this->hasOne(Teacher::class);
    }

    /**
     * Vice principal profile details if user is a vice principal.
     */
    public function vicePrincipal(): HasOne
    {
        return $this->hasOne(VicePrincipal::class);
    }

    /**
     * Counselor profile details if user is a counselor.
     */
    public function counselor(): HasOne
    {
        return $this->hasOne(Counselor::class);
    }

    /**
     * Administrative staff profile details.
     */
    public function administrativeStaff(): HasOne
    {
        return $this->hasOne(AdministrativeStaff::class);
    }

    /**
     * Student profile details if user is a student.
     */
    public function student(): HasOne
    {
        return $this->hasOne(Student::class);
    }

    /**
     * Role helper checks.
     */
    public function isSuperAdmin(): bool
    {
        return $this->role === UserRole::SUPER_ADMIN || $this->role?->value === UserRole::SUPER_ADMIN->value;
    }

    public function isPrincipal(): bool
    {
        return $this->role === UserRole::PRINCIPAL || $this->role?->value === UserRole::PRINCIPAL->value;
    }

    public function isVicePrincipal(): bool
    {
        return $this->role === UserRole::VICE_PRINCIPAL || $this->role?->value === UserRole::VICE_PRINCIPAL->value;
    }

    public function isCounselor(): bool
    {
        return $this->role === UserRole::COUNSELOR || $this->role?->value === UserRole::COUNSELOR->value;
    }

    public function isTeacher(): bool
    {
        return $this->role === UserRole::TEACHER || $this->role?->value === UserRole::TEACHER->value;
    }

    public function isAdminStaff(): bool
    {
        return $this->role === UserRole::ADMIN_STAFF || $this->role?->value === UserRole::ADMIN_STAFF->value;
    }

    public function isGuard(): bool
    {
        return $this->role === UserRole::GUARD || $this->role?->value === UserRole::GUARD->value;
    }

    public function isStudent(): bool
    {
        return $this->role === UserRole::STUDENT || $this->role?->value === UserRole::STUDENT->value;
    }

    public function isParent(): bool
    {
        return $this->role === UserRole::PARENT || $this->role?->value === UserRole::PARENT->value;
    }

    public function isJudge(): bool
    {
        return $this->role === UserRole::JUDGE || $this->role?->value === UserRole::JUDGE->value;
    }
}
