<?php

namespace App\Models;

use App\Enums\MediaPostStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolMediaPost extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'title',
        'category',
        'channel',
        'publish_date',
        'status',
        'content',
        'media_link',
        'coordinator_name',
        'created_by',
    ];

    protected $casts = [
        'status' => MediaPostStatus::class,
        'publish_date' => 'date',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
