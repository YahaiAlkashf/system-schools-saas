<?php

namespace App\Models;

use App\Enums\BudgetCategory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SchoolBudgetAllocation extends Model
{
    use HasFactory;

    protected $fillable = [
        'school_id',
        'academic_year',
        'category',
        'allocated_amount',
    ];

    protected function casts(): array
    {
        return [
            'category' => BudgetCategory::class,
            'allocated_amount' => 'decimal:2',
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
