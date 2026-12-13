<?php

namespace App\Models;

use App\Enums\EducationTrackType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolCurriculumPlan extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'academic_year',
        'term',
        'education_track',
        'stage',
        'grade_name',
        'subject_name',
        'teacher_name',
        'weeks',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'education_track' => EducationTrackType::class,
        'weeks' => 'array',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function completionPercentage(): int
    {
        $weeks = is_array($this->weeks) ? $this->weeks : [];
        if (count($weeks) === 0) {
            return 0;
        }

        $done = collect($weeks)->where('completed', true)->count();

        return (int) round(($done / count($weeks)) * 100);
    }
}
