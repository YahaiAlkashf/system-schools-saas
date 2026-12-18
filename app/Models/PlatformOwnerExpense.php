<?php

namespace App\Models;

use App\Enums\OwnerExpenseCategory;
use Illuminate\Database\Eloquent\Model;

class PlatformOwnerExpense extends Model
{
    protected $fillable = [
        'title',
        'category',
        'amount',
        'billing_cycle',
        'expense_date',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'category' => OwnerExpenseCategory::class,
        'amount' => 'decimal:2',
        'expense_date' => 'date',
    ];
}
