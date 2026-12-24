<?php

namespace App\Models;

use App\Enums\RadioThemeCategory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SchoolRadioTemplate extends Model
{
    protected $table = 'school_radio_templates';

    protected $fillable = [
        'school_id',
        'title',
        'theme_category',
        'segments',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'theme_category' => RadioThemeCategory::class,
            'segments' => 'array',
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
