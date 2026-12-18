<?php

namespace App\Models;

use App\Enums\QuduratDifficulty;
use App\Enums\QuduratTrack;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuduratQuestion extends Model
{
    protected $fillable = [
        'school_id',
        'track',
        'difficulty',
        'question_text',
        'options',
        'correct_index',
        'explanation',
        'created_by',
    ];

    protected $casts = [
        'track' => QuduratTrack::class,
        'difficulty' => QuduratDifficulty::class,
        'options' => 'array',
        'correct_index' => 'integer',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
