<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SchoolExamSubmission extends Model
{
    protected $fillable = [
        'school_id',
        'exam_id',
        'student_id',
        'student_name',
        'classroom_name',
        'answers',
        'score',
        'max_score',
        'percentage',
        'passed',
        'graded_by',
    ];

    protected $casts = [
        'answers' => 'array',
        'score' => 'decimal:2',
        'max_score' => 'decimal:2',
        'percentage' => 'integer',
        'passed' => 'boolean',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function exam(): BelongsTo
    {
        return $this->belongsTo(SchoolSmartExam::class, 'exam_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
