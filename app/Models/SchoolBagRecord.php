<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SchoolBagRecord extends Model
{
    protected $fillable = [
        'school_id',
        'bag_id',
        'subbag_id',
        'record_code',
        'record_title',
        'academic_year',
        'record_date',
        'prepared_by',
        'approved_by',
        'status',
        'summary',
        'rows',
        'meta',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'record_date' => 'date',
        'rows' => 'array',
        'meta' => 'array',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
