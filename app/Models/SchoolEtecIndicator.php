<?php

namespace App\Models;

use App\Enums\EtecDomain;
use App\Enums\EtecMaturityLevel;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolEtecIndicator extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'academic_year',
        'domain',
        'code',
        'title',
        'description',
        'maturity_level',
        'score_pct',
        'target_pct',
        'cadence',
        'sla_status',
        'due_date',
        'visit_target_date',
        'owner_name',
        'notes',
        'updated_by',
    ];

    protected $casts = [
        'domain' => EtecDomain::class,
        'maturity_level' => EtecMaturityLevel::class,
        'score_pct' => 'integer',
        'target_pct' => 'integer',
        'due_date' => 'date',
        'visit_target_date' => 'date',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function evidences(): HasMany
    {
        return $this->hasMany(SchoolEtecEvidence::class, 'indicator_id');
    }

    public function improvementActions(): HasMany
    {
        return $this->hasMany(SchoolImprovementAction::class, 'indicator_id');
    }
}
