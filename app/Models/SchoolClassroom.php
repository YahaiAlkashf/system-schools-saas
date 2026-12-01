<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SchoolClassroom extends Model
{
    protected $fillable = [
        'school_id',
        'name',
        'grade',
        'periods_per_day',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'periods_per_day' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function entries(): HasMany
    {
        return $this->hasMany(TimetableEntry::class, 'classroom_id');
    }
}
