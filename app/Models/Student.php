<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Student extends Model
{
    use HasFactory;

    protected $fillable = [
        'school_id',
        'name',
        'academic_year',
        'classroom',
        'parent_phone',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
