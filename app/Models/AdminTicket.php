<?php

namespace App\Models;

use App\Enums\AdminTicketCategory;
use App\Enums\AdminTicketPriority;
use App\Enums\AdminTicketStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class AdminTicket extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'created_by',
        'ticket_number',
        'category',
        'priority',
        'status',
        'target_entity',
        'reference_no',
        'title',
        'details',
        'resolution_notes',
        'reported_at',
        'closed_at',
    ];

    protected function casts(): array
    {
        return [
            'category' => AdminTicketCategory::class,
            'priority' => AdminTicketPriority::class,
            'status' => AdminTicketStatus::class,
            'reported_at' => 'date',
            'closed_at' => 'date',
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
