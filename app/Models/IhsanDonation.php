<?php

namespace App\Models;

use App\Enums\IhsanPaymentMethod;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class IhsanDonation extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'campaign_id',
        'student_id',
        'recorded_by',
        'donor_name',
        'classroom',
        'receipt_number',
        'amount',
        'payment_method',
        'is_anonymous',
        'notes',
        'donated_at',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'payment_method' => IhsanPaymentMethod::class,
            'is_anonymous' => 'boolean',
            'donated_at' => 'datetime',
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function campaign(): BelongsTo
    {
        return $this->belongsTo(IhsanCampaign::class, 'campaign_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
