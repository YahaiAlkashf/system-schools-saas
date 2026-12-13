<?php

namespace App\Models;

use App\Enums\WhatsAppMessageStatus;
use App\Enums\WhatsAppMessageType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SchoolWhatsAppMessage extends Model
{
    protected $table = 'school_whatsapp_messages';

    protected $fillable = [
        'school_id',
        'recipient_name',
        'recipient_phone',
        'message_type',
        'message_body',
        'status',
        'provider_message_id',
        'error_message',
        'sent_by',
    ];

    protected $casts = [
        'message_type' => WhatsAppMessageType::class,
        'status' => WhatsAppMessageStatus::class,
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
