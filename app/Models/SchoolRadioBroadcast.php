<?php

namespace App\Models;

use App\Enums\RadioBroadcastStatus;
use App\Enums\RadioThemeCategory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolRadioBroadcast extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'academic_year',
        'title',
        'description',
        'theme_category',
        'broadcast_date',
        'supervisor_name',
        'classroom_name',
        'status',
        'segments',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'theme_category' => RadioThemeCategory::class,
        'status' => RadioBroadcastStatus::class,
        'broadcast_date' => 'date',
        'segments' => 'array',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
