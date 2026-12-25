<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class SchoolBranch extends Model
{
    use HasFactory;

    protected $fillable = [
        'school_id',
        'name',
        'ministry_code',
        'official_stamp_path',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
        ];
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    /**
     * Return this branch's official stamp as an inline base64 data URI (for A4 print & Word export).
     */
    public function getOfficialStampDataUri(): ?string
    {
        if (! $this->official_stamp_path) {
            return null;
        }

        if (! Storage::disk('local')->exists($this->official_stamp_path)) {
            return null;
        }

        $contents = Storage::disk('local')->get($this->official_stamp_path);
        $ext = strtolower(pathinfo($this->official_stamp_path, PATHINFO_EXTENSION));
        $mime = match ($ext) {
            'jpg', 'jpeg' => 'image/jpeg',
            'webp' => 'image/webp',
            default => 'image/png',
        };

        return 'data:' . $mime . ';base64,' . base64_encode($contents);
    }
}
