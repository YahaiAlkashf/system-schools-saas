<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FormSignatureLink extends Model
{
    protected $fillable = [
        'school_form_record_id',
        'created_by',
        'token_hash',
        'signer_name',
        'signer_role',
        'expires_at',
        'signed_at',
        'signature_data',
        'revoked_at',
    ];

    protected $hidden = [
        'token_hash',
        'signature_data',
    ];

    protected function casts(): array
    {
        return [
            'expires_at' => 'datetime',
            'signed_at' => 'datetime',
            'revoked_at' => 'datetime',
        ];
    }

    public function record(): BelongsTo
    {
        return $this->belongsTo(SchoolFormRecord::class, 'school_form_record_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Whether the link can still be used to sign.
     */
    public function isUsable(): bool
    {
        return $this->signed_at === null
            && $this->revoked_at === null
            && $this->expires_at->isFuture();
    }

    public function stateLabel(): string
    {
        return match (true) {
            $this->signed_at !== null => 'تم التوقيع',
            $this->revoked_at !== null => 'ملغى',
            $this->expires_at->isPast() => 'منتهي',
            default => 'فعّال',
        };
    }
}
