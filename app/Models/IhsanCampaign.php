<?php

namespace App\Models;

use App\Enums\IhsanCampaignStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class IhsanCampaign extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'created_by',
        'title',
        'description',
        'target_amount',
        'status',
        'public_token',
        'starts_at',
        'ends_at',
    ];

    protected function casts(): array
    {
        return [
            'target_amount' => 'decimal:2',
            'status' => IhsanCampaignStatus::class,
            'starts_at' => 'date',
            'ends_at' => 'date',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (IhsanCampaign $campaign) {
            if (empty($campaign->public_token)) {
                $campaign->public_token = Str::random(24);
            }
        });
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function donations(): HasMany
    {
        return $this->hasMany(IhsanDonation::class, 'campaign_id');
    }
}
