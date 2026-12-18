<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ContractTemplate extends Model
{
    protected $fillable = [
        'name',
        'body',
        'is_default',
        'updated_by',
    ];

    protected $casts = [
        'is_default' => 'boolean',
    ];
}
