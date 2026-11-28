<?php

namespace App\Models;

use App\Enums\OperationalPlanStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class OperationalPlan extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'school_id',
        'created_by',
        'academic_year',
        'title',
        'status',
        'principal_name',
        'goals_count',
        'programs_count',
        'school_info',
        'general_data',
        'admin_staff',
        'teachers',
        'identity',
        'committee',
        'swot',
        'goals',
        'approved_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => OperationalPlanStatus::class,
            'school_info' => 'array',
            'general_data' => 'array',
            'admin_staff' => 'array',
            'teachers' => 'array',
            'identity' => 'array',
            'committee' => 'array',
            'swot' => 'array',
            'goals' => 'array',
            'approved_at' => 'datetime',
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
