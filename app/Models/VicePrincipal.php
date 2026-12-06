<?php

namespace App\Models;

use App\Enums\VpTrack;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VicePrincipal extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'school_id',
        'national_id',
        'vp_track',
        'job_number',
        'qualification',
        'specialty',
        'hire_date',
    ];

    protected function casts(): array
    {
        return [
            'vp_track' => VpTrack::class,
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
