<?php

namespace App\Models;

use App\Enums\InvoiceStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class PlatformInvoice extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'invoice_number',
        'school_id',
        'plan_id',
        'coupon_id',
        'affiliate_id',
        'seller_name',
        'seller_vat_number',
        'subtotal',
        'discount_amount',
        'vat_rate',
        'vat_amount',
        'total_amount',
        'status',
        'issued_at',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'status' => InvoiceStatus::class,
        'subtotal' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'vat_rate' => 'decimal:2',
        'vat_amount' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'issued_at' => 'date',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function plan(): BelongsTo
    {
        return $this->belongsTo(SubscriptionPlan::class, 'plan_id');
    }

    public function coupon(): BelongsTo
    {
        return $this->belongsTo(DiscountCoupon::class, 'coupon_id');
    }

    public function affiliate(): BelongsTo
    {
        return $this->belongsTo(PlatformAffiliate::class, 'affiliate_id');
    }

    /**
     * ZATCA Phase 1 TLV Base64 QR Payload (Tags 1..5).
     */
    public function zatcaQrBase64(): string
    {
        $fields = [
            1 => (string) $this->seller_name,
            2 => (string) $this->seller_vat_number,
            3 => ($this->issued_at?->format('Y-m-d') ?? now()->format('Y-m-d')).'T12:00:00Z',
            4 => number_format((float) $this->total_amount, 2, '.', ''),
            5 => number_format((float) $this->vat_amount, 2, '.', ''),
        ];

        $tlv = '';
        foreach ($fields as $tag => $value) {
            $tlv .= chr($tag).chr(strlen($value)).$value;
        }

        return base64_encode($tlv);
    }
}
