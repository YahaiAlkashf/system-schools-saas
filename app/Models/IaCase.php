<?php

namespace App\Models;

use App\Enums\AwarenessCaseStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IaCase extends Model
{
    protected $fillable = [
        'school_id',
        'case_code',
        'student_name',
        'grade',
        'action_taken',
        'status',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'status' => AwarenessCaseStatus::class,
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
