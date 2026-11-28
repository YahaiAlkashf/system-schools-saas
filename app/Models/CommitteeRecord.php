<?php

namespace App\Models;

use App\Enums\CommitteeStatus;
use App\Enums\CommitteeTemplateKey;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class CommitteeRecord extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'school_id',
        'created_by',
        'template_key',
        'title',
        'academic_year',
        'status',
        'school_name',
        'region_name',
        'principal_name',
        'members_count',
        'members',
        'duties',
        'issued_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'template_key' => CommitteeTemplateKey::class,
            'status' => CommitteeStatus::class,
            'members' => 'array',
            'duties' => 'array',
            'issued_at' => 'datetime',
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
