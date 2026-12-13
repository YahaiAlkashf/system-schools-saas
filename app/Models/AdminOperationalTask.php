<?php

namespace App\Models;

use App\Enums\AdminOperationalDomain;
use App\Enums\AdminOperationalTaskStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class AdminOperationalTask extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'created_by',
        'domain',
        'term',
        'title',
        'target_indicator',
        'evidence_summary',
        'evidence_link',
        'status',
        'due_date',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'domain' => AdminOperationalDomain::class,
            'status' => AdminOperationalTaskStatus::class,
            'term' => 'integer',
            'due_date' => 'date',
            'completed_at' => 'datetime',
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
