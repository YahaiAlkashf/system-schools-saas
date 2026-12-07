<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class StudentIntakeForm extends Model
{
    use HasFactory;
    use SoftDeletes;

    public const STATUS_PENDING_PARENT = 'pending_parent';
    public const STATUS_SUBMITTED = 'submitted';
    public const STATUS_APPROVED = 'approved';

    protected $fillable = [
        'school_id',
        'student_id',
        'created_by',
        'reviewed_by',
        'token',
        'status',
        'student_name',
        'grade',
        'classroom',
        'guardian_name',
        'parent_phone',
        'payload',
        'counselor_notes',
        'parent_signature',
        'counselor_signature',
        'synced_to_student',
        'submitted_at',
        'approved_at',
    ];

    protected function casts(): array
    {
        return [
            'payload' => 'array',
            'counselor_notes' => 'array',
            'synced_to_student' => 'boolean',
            'submitted_at' => 'datetime',
            'approved_at' => 'datetime',
        ];
    }

    public function statusLabel(): string
    {
        return match ($this->status) {
            self::STATUS_PENDING_PARENT => 'بانتظار ولي الأمر',
            self::STATUS_SUBMITTED => 'واردة للمراجعة',
            self::STATUS_APPROVED => 'معتمدة',
            default => $this->status,
        };
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
