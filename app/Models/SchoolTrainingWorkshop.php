<?php

namespace App\Models;

use App\Enums\TrainingDeliveryMode;
use App\Enums\TrainingWorkshopStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolTrainingWorkshop extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'academic_year',
        'title',
        'trainer_name',
        'delivery_mode',
        'workshop_date',
        'hours',
        'location_or_link',
        'status',
        'description',
        'created_by',
    ];

    protected $casts = [
        'delivery_mode' => TrainingDeliveryMode::class,
        'status' => TrainingWorkshopStatus::class,
        'workshop_date' => 'date',
        'hours' => 'integer',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function attendees(): HasMany
    {
        return $this->hasMany(SchoolTrainingAttendee::class, 'workshop_id');
    }
}
