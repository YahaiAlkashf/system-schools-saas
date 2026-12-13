<?php

namespace App\Models;

use App\Enums\BloomLevel;
use App\Enums\QuestionDifficulty;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolQuestion extends Model
{
    use SoftDeletes;

    protected $table = 'school_question_bank';

    protected $fillable = [
        'school_id',
        'subject_name',
        'grade_name',
        'unit_name',
        'bloom_level',
        'difficulty',
        'question_text',
        'options',
        'correct_option',
        'points',
        'created_by',
    ];

    protected $casts = [
        'bloom_level' => BloomLevel::class,
        'difficulty' => QuestionDifficulty::class,
        'options' => 'array',
        'points' => 'integer',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
