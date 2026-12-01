<?php

namespace App\Models;

use App\Enums\AcademicCalendarRegion;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AcademicCalendar extends Model
{
    protected $fillable = [
        'academic_year',
        'region',
        'label',
        'source_url',
        'milestones',
        'stats',
        'synced_at',
    ];

    protected function casts(): array
    {
        return [
            'region' => AcademicCalendarRegion::class,
            'milestones' => 'array',
            'stats' => 'array',
            'synced_at' => 'datetime',
        ];
    }

    public function events(): HasMany
    {
        return $this->hasMany(AcademicCalendarEvent::class);
    }
}
