<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class School extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'is_active',
        'stage',
        'city',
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
        ];
    }

    /**
     * Formatted code attribute e.g. #SCH-1082
     */
    public function getCodeAttribute(): string
    {
        return '#SCH-' . str_pad($this->id, 4, '0', STR_PAD_LEFT);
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
}
