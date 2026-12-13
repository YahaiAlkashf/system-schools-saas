<?php

namespace App\Models;

use App\Enums\VendorCategory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolVendor extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'name',
        'category',
        'contact_person',
        'phone',
        'contract_number',
        'rating',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'category' => VendorCategory::class,
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
