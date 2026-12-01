<?php

namespace App\Models;

use App\Enums\SchoolFormDepartment;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class CustomFormTemplate extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        'school_id',
        'created_by',
        'title',
        'subtitle',
        'department',
        'section',
        'icon',
        'is_confidential',
        'show_seal',
        'is_active',
        'schema_json',
    ];

    protected function casts(): array
    {
        return [
            'department' => SchoolFormDepartment::class,
            'is_confidential' => 'boolean',
            'show_seal' => 'boolean',
            'is_active' => 'boolean',
            'schema_json' => 'array',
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

    public function records(): HasMany
    {
        return $this->hasMany(SchoolFormRecord::class, 'custom_template_id');
    }

    public function getCodeAttribute(): string
    {
        return 'مخصص-' . $this->id;
    }

    /**
     * Convert this DB template into the exact FormEngine schema format used by FormsWorkspace.
     *
     * @return array<string, mixed>
     */
    public function toFormEngineSchema(): array
    {
        $schema = $this->schema_json ?? [];

        return [
            'key' => 'custom_' . $this->id,
            'customTemplateId' => $this->id,
            'isCustom' => true,
            'code' => $this->code,
            'title' => $this->title,
            'subtitle' => $this->subtitle ?? '',
            'department' => $this->department->value,
            'department_label' => $this->department->label(),
            'section' => $this->section,
            'icon' => $this->icon ?: 'post_add',
            'isConfidential' => (bool) $this->is_confidential,
            'showSeal' => (bool) $this->show_seal,
            'is_active' => (bool) $this->is_active,
            'sections' => $schema['sections'] ?? [],
            'signatures' => $schema['signatures'] ?? [
                ['key' => 'principal', 'role' => 'مدير المدرسة', 'defaultToPrincipal' => true],
            ],
            'updated_at' => $this->updated_at?->format('Y-m-d'),
        ];
    }
}
