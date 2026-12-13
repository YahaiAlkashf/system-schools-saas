<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExternalFormSignature extends Model
{
    protected $fillable = [
        'school_id',
        'token',
        'form_record_id',
        'title',
        'recipient_name',
        'recipient_phone',
        'document_summary',
        'statement_text',
        'signature_data',
        'signed_at',
        'expires_at',
        'created_by',
    ];

    protected $casts = [
        'signed_at' => 'datetime',
        'expires_at' => 'datetime',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
