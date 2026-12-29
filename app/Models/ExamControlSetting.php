<?php

namespace App\Models;

use App\Enums\ExamControlImportSource;
use App\Enums\ExamControlTerm;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExamControlSetting extends Model
{
    protected $fillable = [
        'school_id',
        'academic_year',
        'term',
        'committee_chair',
        'control_head',
        'total_students',
        'total_halls',
        'total_proctors',
        'exams_start_date',
        'exams_end_date',
        'import_source',
        'imported_roster',
        'updated_by',
    ];

    protected $casts = [
        'term' => ExamControlTerm::class,
        'import_source' => ExamControlImportSource::class,
        'exams_start_date' => 'date',
        'exams_end_date' => 'date',
        'imported_roster' => 'array',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
