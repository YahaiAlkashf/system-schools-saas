<?php

namespace App\Models;

use App\Enums\SchoolToolkitKey;
use App\Services\ToolkitPermissionService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SchoolToolkitSetting extends Model
{
    protected static function booted(): void
    {
        $invalidate = static function (self $setting): void {
            if ($setting->school_id) {
                app(ToolkitPermissionService::class)->forgetSchoolCache((int) $setting->school_id);
            }
        };

        static::saved($invalidate);
        static::deleted($invalidate);
    }
    protected $fillable = [
        'school_id',
        'toolkit_key',
        'is_enabled',
        'allowed_roles',
        'allowed_user_ids',
        'updated_by',
    ];

    protected $casts = [
        'toolkit_key' => SchoolToolkitKey::class,
        'is_enabled' => 'boolean',
        'allowed_roles' => 'array',
        'allowed_user_ids' => 'array',
    ];

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }
}
