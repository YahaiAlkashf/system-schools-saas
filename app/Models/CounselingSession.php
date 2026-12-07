<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CounselingSession extends Model
{
    use HasFactory;

    protected $fillable = [
        'counseling_case_id',
        'school_id',
        'counselor_id',
        'session_date',
        'session_type',
        'notes',
        'recommendations',
        'next_session_date',
    ];

    protected function casts(): array
    {
        return [
            'session_date' => 'date',
            'next_session_date' => 'date',
        ];
    }

    public function sessionTypeLabel(): string
    {
        return match ($this->session_type) {
            'individual' => 'جلسة فردية مع الطالب',
            'parent_meeting' => 'لقاء مع ولي الأمر',
            'teacher_coordination' => 'تنسيق مع معلم / وكيل',
            'group' => 'جلسة إرشادية جماعية',
            'follow_up' => 'متابعة هاتفية',
            default => $this->session_type,
        };
    }

    public function counselingCase(): BelongsTo
    {
        return $this->belongsTo(CounselingCase::class);
    }

    public function counselor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'counselor_id');
    }
}
