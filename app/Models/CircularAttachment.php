<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CircularAttachment extends Model
{
    use HasFactory;

    protected $fillable = [
        'circular_id',
        'school_id',
        'original_name',
        'file_path',
        'mime_type',
        'file_size',
    ];

    public function circular(): BelongsTo
    {
        return $this->belongsTo(Circular::class);
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
