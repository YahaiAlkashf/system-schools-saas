<?php

namespace App\Models;

use App\Enums\EducationType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class School extends Model
{
    use HasFactory;

    protected $attributes = [
        'is_active' => true,
        'is_trial' => false,
        'is_complex' => false,
        'education_type' => 'government',
        'pending_payment_activation' => false,
    ];

    protected $fillable = [
        'name',
        'is_complex',
        'is_active',
        'pending_payment_activation',
        'is_trial',
        'subscription_plan_id',
        'subscription_plan_snapshot',
        'ai_monthly_limit_override',
        'subscription_price',
        'subscription_starts_at',
        'subscription_ends_at',
        'trial_ends_at',
        'trial_duration_value',
        'trial_duration_unit',
        'subscription_notes',
        'stage',
        'education_type',
        'education_track',
        'sector',
        'brand_color',
        'ministry_code',
        'city',
        'official_stamp_path',
        'calendar_region',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'is_complex' => 'boolean',
            'pending_payment_activation' => 'boolean',
            'is_trial' => 'boolean',
            'education_type' => EducationType::class,
            'subscription_plan_snapshot' => 'array',
            'subscription_price' => 'decimal:2',
            'subscription_starts_at' => 'date',
            'subscription_ends_at' => 'date',
            'trial_ends_at' => 'datetime',
            'trial_duration_value' => 'integer',
        ];
    }

    /**
     * Whether the school's subscription or trial end date has passed.
     */
    public function isSubscriptionExpired(): bool
    {
        if ($this->is_trial && $this->trial_ends_at) {
            return $this->trial_ends_at->isPast();
        }

        if (! $this->subscription_ends_at) {
            return false;
        }

        return $this->subscription_ends_at->copy()->endOfDay()->isPast();
    }

    public function educationTypeLabel(): string
    {
        if ($this->education_type instanceof EducationType) {
            return $this->education_type->label();
        }

        return EducationType::tryFrom((string) $this->education_type)?->label() ?? 'حكومي';
    }

    public function schoolContracts(): HasMany
    {
        return $this->hasMany(SchoolContract::class);
    }

    public function aiSetting(): \Illuminate\Database\Eloquent\Relations\HasOne
    {
        return $this->hasOne(SchoolAiSetting::class);
    }

    /**
     * Sub-schools / branches belonging to this school complex.
     */
    public function branches(): HasMany
    {
        return $this->hasMany(SchoolBranch::class)->orderBy('sort_order')->orderBy('id');
    }

    /**
     * Return all selectable school identities (primary + complex branches) with their stamps.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getStampOptions(): array
    {
        $options = [
            [
                'key' => 'primary',
                'branch_id' => null,
                'name' => $this->name,
                'ministry_code' => $this->ministry_code ?? '',
                'is_primary' => true,
                'has_stamp' => (bool) $this->official_stamp_path,
                'stamp_url' => $this->official_stamp_path
                    ? route('principal.settings.stamp', ['v' => $this->updated_at?->timestamp ?? 1])
                    : null,
                'stamp_data_uri' => $this->getOfficialStampDataUri(),
            ],
        ];

        $branches = $this->relationLoaded('branches')
            ? $this->branches
            : $this->branches()->get();

        foreach ($branches as $branch) {
            $options[] = [
                'key' => 'branch-' . $branch->id,
                'branch_id' => $branch->id,
                'name' => $branch->name,
                'ministry_code' => $branch->ministry_code ?? '',
                'is_primary' => false,
                'has_stamp' => (bool) $branch->official_stamp_path,
                'stamp_url' => $branch->official_stamp_path
                    ? route('principal.settings.branches.stamp', [
                        'branch' => $branch->id,
                        'v' => $branch->updated_at?->timestamp ?? 1,
                    ])
                    : null,
                'stamp_data_uri' => $branch->getOfficialStampDataUri(),
            ];
        }

        return $options;
    }

    public function subscriptionPlan(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(SubscriptionPlan::class, 'subscription_plan_id');
    }

    /**
     * Number of whole days remaining until subscription/trial expires (negative if expired).
     */
    public function daysRemaining(): ?int
    {
        if (! $this->subscription_ends_at) {
            return null;
        }

        return (int) now()->startOfDay()->diffInDays($this->subscription_ends_at->copy()->startOfDay(), false);
    }

    /**
     * Whether users of this school are allowed to log in and use the system.
     */
    public function hasActiveAccess(): bool
    {
        return (bool) $this->is_active && ! $this->isSubscriptionExpired();
    }

    /**
     * Normalized subscription state: active | expired | inactive.
     */
    public function subscriptionStatus(): string
    {
        if ($this->isSubscriptionExpired()) {
            return 'expired';
        }

        return $this->is_active ? 'active' : 'inactive';
    }

    /**
     * User-facing Arabic message shown when a school's access is blocked.
     */
    public function expiredAccessMessage(): string
    {
        if ($this->is_trial) {
            return 'انتهت فترة التجربة لهذا الحساب. يرجى التواصل مع إدارة المنصة للاشتراك.';
        }

        return 'الاشتراك انتهى. يرجى التواصل مع إدارة المنصة لتجديد الاشتراك.';
    }

    /**
     * Formatted code attribute e.g. #SCH-1082
     */
    public function getCodeAttribute(): string
    {
        return '#SCH-' . str_pad($this->id, 4, '0', STR_PAD_LEFT);
    }

    /**
     * Return the school's official stamp as an inline base64 data URI (for A4 print & Word export).
     */
    public function getOfficialStampDataUri(): ?string
    {
        if (! $this->official_stamp_path) {
            return null;
        }

        if (! Storage::disk('local')->exists($this->official_stamp_path)) {
            return null;
        }

        $contents = Storage::disk('local')->get($this->official_stamp_path);
        $ext = strtolower(pathinfo($this->official_stamp_path, PATHINFO_EXTENSION));
        $mime = match ($ext) {
            'jpg', 'jpeg' => 'image/jpeg',
            'webp' => 'image/webp',
            default => 'image/png',
        };

        return 'data:' . $mime . ';base64,' . base64_encode($contents);
    }

    /**
     * Get all users associated with this school.
     */
    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    /**
     * Get all students belonging to this school.
     */
    public function students(): HasMany
    {
        return $this->hasMany(Student::class);
    }

    /**
     * Get all teachers assigned to this school.
     */
    public function teachers(): HasMany
    {
        return $this->hasMany(Teacher::class);
    }

    /**
     * Get all vice principals assigned to this school.
     */
    public function vicePrincipals(): HasMany
    {
        return $this->hasMany(VicePrincipal::class);
    }

    /**
     * Get all counselors assigned to this school.
     */
    public function counselors(): HasMany
    {
        return $this->hasMany(Counselor::class);
    }

    /**
     * Get all administrative staff assigned to this school.
     */
    public function administrativeStaff(): HasMany
    {
        return $this->hasMany(AdministrativeStaff::class);
    }

    /**
     * Get all task assignment records belonging to this school.
     */
    public function assignmentRecords(): HasMany
    {
        return $this->hasMany(AssignmentRecord::class);
    }

    /**
     * Get all operational plans belonging to this school.
     */
    public function operationalPlans(): HasMany
    {
        return $this->hasMany(OperationalPlan::class);
    }

    /**
     * Get all council and committee records belonging to this school.
     */
    public function committeeRecords(): HasMany
    {
        return $this->hasMany(CommitteeRecord::class);
    }

    /**
     * Get all circulars and regulations belonging to this school.
     */
    public function circulars(): HasMany
    {
        return $this->hasMany(Circular::class);
    }

    /**
     * Get all school form records belonging to this school.
     */
    public function schoolFormRecords(): HasMany
    {
        return $this->hasMany(SchoolFormRecord::class);
    }

    /**
     * Get all custom form templates created by this school.
     */
    public function customFormTemplates(): HasMany
    {
        return $this->hasMany(CustomFormTemplate::class);
    }
}
