<?php

namespace App\Models;

use App\Enums\SchoolFormDepartment;
use App\Enums\SchoolFormKey;
use App\Enums\SchoolFormStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolFormRecord extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'created_by',
        'department',
        'section',
        'form_key',
        'custom_template_id',
        'form_code',
        'title',
        'status',
        'academic_year',
        'semester',
        'record_date',
        'subject_name',
        'is_confidential',
        'confidentiality_level',
        'priority',
        'due_date',
        'reference',
        'documentation_channel',
        'impact_indicator',
        'form_scope',
        'header_meta',
        'payload',
        'issued_at',
        'approver_id',
        'approved_at',
        'review_notes',
        'submitted_by',
        'submitted_at',
        'vp_signature_data',
        'vp_signed_at',
        'approver_signature_data',
        'archived_at',
        'archived_by',
    ];

    protected function casts(): array
    {
        return [
            'department' => SchoolFormDepartment::class,
            'form_key' => SchoolFormKey::class,
            'status' => SchoolFormStatus::class,
            'is_confidential' => 'boolean',
            'header_meta' => 'array',
            'payload' => 'array',
            'issued_at' => 'datetime',
            'approved_at' => 'datetime',
            'submitted_at' => 'datetime',
            'vp_signed_at' => 'datetime',
            'archived_at' => 'datetime',
            'due_date' => 'date',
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

    public function customTemplate(): BelongsTo
    {
        return $this->belongsTo(CustomFormTemplate::class, 'custom_template_id');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approver_id');
    }

    public function submitter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'submitted_by');
    }

    public function signatureLinks(): HasMany
    {
        return $this->hasMany(FormSignatureLink::class);
    }

    public function histories(): HasMany
    {
        return $this->hasMany(SchoolFormRecordHistory::class);
    }
}
