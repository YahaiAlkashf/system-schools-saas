<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class SchoolEtecEvidence extends Model
{
    use SoftDeletes;

    protected $table = 'school_etec_evidences';

    protected $fillable = [
        'school_id',
        'indicator_id',
        'title',
        'description',
        'evidence_date',
        'file_path',
        'external_url',
        'uploaded_by',
    ];

    protected $casts = [
        'evidence_date' => 'date',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function indicator(): BelongsTo
    {
        return $this->belongsTo(SchoolEtecIndicator::class, 'indicator_id');
    }
}
