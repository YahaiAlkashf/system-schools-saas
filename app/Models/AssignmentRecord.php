<?php

namespace App\Models;

use App\Enums\AssignmentStatus;
use App\Enums\AssignmentTemplateKey;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class AssignmentRecord extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'school_id',
        'created_by',
        'assignee_user_id',
        'template_key',
        'status',
        'assignee_name',
        'national_id',
        'issue_day',
        'issue_date',
        'academic_year',
        'duration',
        'region_name',
        'school_name',
        'principal_name',
        'payload',
        'issued_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'template_key' => AssignmentTemplateKey::class,
            'status' => AssignmentStatus::class,
            'payload' => 'array',
            'issued_at' => 'datetime',
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function assigneeUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assignee_user_id');
    }
}
