<?php

namespace App\Models;

use App\Enums\AssetCategory;
use App\Enums\AssetCondition;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolAsset extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'asset_tag',
        'name',
        'category',
        'serial_number',
        'condition',
        'quantity',
        'unit_value',
        'location',
        'custodian_user_id',
        'acquired_at',
        'notes',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'category' => AssetCategory::class,
            'condition' => AssetCondition::class,
            'quantity' => 'integer',
            'unit_value' => 'decimal:2',
            'acquired_at' => 'date',
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function custodian(): BelongsTo
    {
        return $this->belongsTo(User::class, 'custodian_user_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
