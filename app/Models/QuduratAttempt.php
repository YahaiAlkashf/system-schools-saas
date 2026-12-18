<?php

namespace App\Models;

use App\Enums\QuduratTrack;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuduratAttempt extends Model
{
    protected $fillable = [
        'school_id',
        'student_id',
        'user_id',
        'track',
        'total_questions',
        'correct_answers',
        'score_percentage',
        'duration_seconds',
        'answers',
        'completed_at',
    ];

    protected $casts = [
        'track' => QuduratTrack::class,
        'total_questions' => 'integer',
        'correct_answers' => 'integer',
        'score_percentage' => 'integer',
        'duration_seconds' => 'integer',
        'answers' => 'array',
        'completed_at' => 'datetime',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
