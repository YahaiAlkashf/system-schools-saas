<?php

namespace App\Models;

use App\Enums\DutySlotType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DailyDutySchedule extends Model
{
    use HasFactory;

    protected $fillable = [
        'school_id',
        'day_of_week',
        'slot_type',
        'teacher_user_id',
        'location',
        'notes',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'day_of_week' => 'integer',
            'slot_type' => DutySlotType::class,
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_user_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
