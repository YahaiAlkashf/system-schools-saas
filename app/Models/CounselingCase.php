<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class CounselingCase extends Model
{
    use HasFactory;
    use SoftDeletes;

    public const STATUS_OPEN = 'open';
    public const STATUS_IN_PROGRESS = 'in_progress';
    public const STATUS_CLOSED = 'closed';

    protected $fillable = [
        'school_id',
        'student_id',
        'counselor_id',
        'case_number',
        'student_name',
        'grade',
        'classroom',
        'category',
        'severity',
        'status',
        'referral_source',
        'summary',
        'intervention_plan',
        'outcome_notes',
        'opened_at',
        'closed_at',
    ];

    protected function casts(): array
    {
        return [
            'opened_at' => 'date',
            'closed_at' => 'date',
        ];
    }

    public function categoryLabel(): string
    {
        return match ($this->category) {
            'psychological' => 'نفسية',
            'behavioral' => 'سلوكية',
            'health' => 'صحية',
            'family' => 'أسرية',
            'economic' => 'اقتصادية',
            'academic' => 'تعليمية / تأخر دراسي',
            default => $this->category,
        };
    }

    public function severityLabel(): string
    {
        return match ($this->severity) {
            'low' => 'منخفضة',
            'medium' => 'متوسطة',
            'high' => 'عاجلة / حرجة',
            default => $this->severity,
        };
    }

    public function statusLabel(): string
    {
        return match ($this->status) {
            self::STATUS_OPEN => 'مفتوحة',
            self::STATUS_IN_PROGRESS => 'قيد المتابعة',
            self::STATUS_CLOSED => 'مغلقة',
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

    public function counselor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'counselor_id');
    }

    public function sessions(): HasMany
    {
        return $this->hasMany(CounselingSession::class)->orderByDesc('session_date')->orderByDesc('id');
    }
}
