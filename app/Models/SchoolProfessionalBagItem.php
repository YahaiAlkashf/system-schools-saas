<?php

namespace App\Models;

use App\Enums\ProfessionalBagSection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SchoolProfessionalBagItem extends Model
{
    protected $fillable = [
        'school_id',
        'section',
        'target_person_name',
        'title',
        'status',
        'due_date',
        'completion_pct',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'section' => ProfessionalBagSection::class,
        'due_date' => 'date',
        'completion_pct' => 'integer',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
