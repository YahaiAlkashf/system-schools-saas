<?php

namespace App\Models;

use App\Enums\ResourceBookingStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class ResourceBooking extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'school_resource_id',
        'teacher_user_id',
        'classroom_id',
        'booking_date',
        'day_of_week',
        'period_number',
        'subject',
        'lesson_topic',
        'status',
        'execution_report',
        'room_condition',
        'rating',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'booking_date' => 'date',
            'day_of_week' => 'integer',
            'period_number' => 'integer',
            'status' => ResourceBookingStatus::class,
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function resource(): BelongsTo
    {
        return $this->belongsTo(SchoolResource::class, 'school_resource_id');
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_user_id');
    }

    public function classroom(): BelongsTo
    {
        return $this->belongsTo(SchoolClassroom::class, 'classroom_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
