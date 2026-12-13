<?php

namespace App\Models;

use App\Enums\WhatsAppConnectionStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SchoolWhatsAppInstance extends Model
{
    protected $table = 'school_whatsapp_instances';

    protected $fillable = [
        'school_id',
        'instance_name',
        'status',
        'phone_number',
        'qr_code_base64',
        'connected_at',
        'auto_notify_settings',
    ];

    protected $casts = [
        'status' => WhatsAppConnectionStatus::class,
        'connected_at' => 'datetime',
        'auto_notify_settings' => 'array',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
