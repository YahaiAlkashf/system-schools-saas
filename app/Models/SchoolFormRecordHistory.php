<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SchoolFormRecordHistory extends Model
{
    protected $fillable = [
        'school_form_record_id',
        'user_id',
        'action',
        'from_status',
        'to_status',
        'notes',
        'changes',
    ];

    protected function casts(): array
    {
        return [
            'changes' => 'array',
        ];
    }

    public function record(): BelongsTo
    {
        return $this->belongsTo(SchoolFormRecord::class, 'school_form_record_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
