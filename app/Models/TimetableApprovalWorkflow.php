<?php

namespace App\Models;

use App\Enums\TimetableApprovalStep;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TimetableApprovalWorkflow extends Model
{
    protected $fillable = [
        'school_id',
        'academic_year',
        'term',
        'current_step',
        'audit_passed',
        'audit_summary',
        'step_history',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'current_step' => TimetableApprovalStep::class,
            'audit_passed' => 'boolean',
            'audit_summary' => 'array',
            'step_history' => 'array',
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
