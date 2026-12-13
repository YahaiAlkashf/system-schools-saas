<?php

namespace App\Models;

use App\Enums\ExamStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolSmartExam extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'exam_code',
        'academic_year',
        'title',
        'subject_name',
        'grade_name',
        'exam_date',
        'duration_min',
        'status',
        'question_ids',
        'total_points',
        'created_by',
    ];

    protected $casts = [
        'status' => ExamStatus::class,
        'exam_date' => 'date',
        'duration_min' => 'integer',
        'question_ids' => 'array',
        'total_points' => 'integer',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function submissions(): HasMany
    {
        return $this->hasMany(SchoolExamSubmission::class, 'exam_id');
    }
}
