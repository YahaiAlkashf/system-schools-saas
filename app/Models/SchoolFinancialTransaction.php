<?php

namespace App\Models;

use App\Enums\BudgetCategory;
use App\Enums\FinancialTransactionType;
use App\Enums\PaymentMethod;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolFinancialTransaction extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'academic_year',
        'voucher_number',
        'type',
        'budget_category',
        'payment_method',
        'amount',
        'party_name',
        'reference_no',
        'description',
        'transaction_date',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'type' => FinancialTransactionType::class,
            'budget_category' => BudgetCategory::class,
            'payment_method' => PaymentMethod::class,
            'amount' => 'decimal:2',
            'transaction_date' => 'date',
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
