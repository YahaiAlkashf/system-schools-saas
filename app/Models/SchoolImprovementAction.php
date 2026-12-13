<?php

namespace App\Models;

use App\Enums\EtecDomain;
use App\Enums\ImprovementActionStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolImprovementAction extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'indicator_id',
        'academic_year',
        'domain',
        'action_title',
        'gap_description',
        'responsible_name',
        'due_date',
        'status',
        'progress_pct',
        'kpi_target',
        'created_by',
    ];

    protected $casts = [
        'domain' => EtecDomain::class,
        'status' => ImprovementActionStatus::class,
        'due_date' => 'date',
        'progress_pct' => 'integer',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function indicator(): BelongsTo
    {
        return $this->belongsTo(SchoolEtecIndicator::class, 'indicator_id');
    }
}
