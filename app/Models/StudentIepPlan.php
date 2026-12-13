<?php

namespace App\Models;

use App\Enums\IepPlanStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class StudentIepPlan extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'student_id',
        'student_name',
        'classroom_name',
        'support_category',
        'individual_goals',
        'accommodations',
        'specialist_name',
        'progress_pct',
        'status',
        'created_by',
    ];

    protected $casts = [
        'status' => IepPlanStatus::class,
        'progress_pct' => 'integer',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
