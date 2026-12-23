<?php

namespace App\Models;

use App\Enums\TeacherInquiryDecision;
use App\Enums\TeacherInquiryStatus;
use App\Enums\TeacherInquiryType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TeacherAbsenceInquiry extends Model
{
    protected $fillable = [
        'school_id',
        'teacher_id',
        'created_by',
        'inquiry_number',
        'token',
        'inquiry_type',
        'incident_date',
        'period_number',
        'subject_name',
        'vp_initial_notes',
        'teacher_phone',
        'status',
        'whatsapp_delivery_status',
        'whatsapp_sent_at',
        'opened_at',
        'opened_count',
        'teacher_excuse',
        'attachment_path',
        'teacher_signature',
        'teacher_submitted_at',
        'teacher_submitted_ip',
        'vp_decision',
        'vp_review_notes',
        'vp_signature',
        'vp_forwarded_at',
        'principal_id',
        'principal_decision',
        'principal_notes',
        'principal_signature',
        'principal_decided_at',
    ];

    protected function casts(): array
    {
        return [
            'inquiry_type' => TeacherInquiryType::class,
            'status' => TeacherInquiryStatus::class,
            'vp_decision' => TeacherInquiryDecision::class,
            'principal_decision' => TeacherInquiryDecision::class,
            'incident_date' => 'date',
            'period_number' => 'integer',
            'whatsapp_sent_at' => 'datetime',
            'opened_at' => 'datetime',
            'opened_count' => 'integer',
            'teacher_submitted_at' => 'datetime',
            'vp_forwarded_at' => 'datetime',
            'principal_decided_at' => 'datetime',
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function principal(): BelongsTo
    {
        return $this->belongsTo(User::class, 'principal_id');
    }
}
