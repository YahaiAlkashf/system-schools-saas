<?php

namespace App\Models;

use App\Enums\LibraryResourceType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolDigitalResource extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'title',
        'resource_type',
        'subject_name',
        'grade_name',
        'description',
        'file_path',
        'external_url',
        'downloads_count',
        'uploaded_by',
    ];

    protected $casts = [
        'resource_type' => LibraryResourceType::class,
        'downloads_count' => 'integer',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
