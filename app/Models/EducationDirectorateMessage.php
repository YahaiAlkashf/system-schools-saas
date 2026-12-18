<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EducationDirectorateMessage extends Model
{
    protected $fillable = [
        'directorate_name',
        'reference_number',
        'subject',
        'message_body',
        'status',
        'sent_at',
        'created_by',
    ];

    protected $casts = [
        'sent_at' => 'datetime',
    ];
}
