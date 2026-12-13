<?php

namespace App\Models;

use App\Enums\LabResourceType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SchoolResource extends Model
{
    use HasFactory;

    protected $fillable = [
        'school_id',
        'type',
        'name',
        'capacity',
        'location',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'type' => LabResourceType::class,
            'capacity' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(ResourceBooking::class);
    }

    public static function ensureDefaultsForSchool(int $schoolId): void
    {
        if (self::where('school_id', $schoolId)->exists()) {
            return;
        }

        foreach (LabResourceType::cases() as $type) {
            self::create([
                'school_id' => $schoolId,
                'type' => $type,
                'name' => $type->label(),
                'capacity' => $type->defaultCapacity(),
                'is_active' => true,
            ]);
        }
    }
}
