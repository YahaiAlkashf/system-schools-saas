<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Counselor extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'school_id',
        'national_id',
        'job_number',
        'qualification',
        'specialty',
        'assigned_grades',
        'hire_date',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
