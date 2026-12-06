<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Legacy stored values (English keys and Arabic labels written by the demo seeders)
     * mapped to the VpTrack keys. Anything else becomes "general".
     */
    private const LEGACY_MAP = [
        'general' => 'general',
        'academic' => 'educational',
        'educational' => 'educational',
        'school_affairs' => 'school_affairs',
        'student_affairs' => 'student_affairs',
        'الشؤون التعليمية' => 'educational',
        'وكيل الشؤون التعليمية' => 'educational',
        'الشؤون المدرسية' => 'school_affairs',
        'وكيل الشؤون المدرسية' => 'school_affairs',
        'شؤون الطلاب' => 'student_affairs',
        'وكيل شؤون الطلاب' => 'student_affairs',
        'وكيل شامل' => 'general',
    ];

    public function up(): void
    {
        $values = DB::table('vice_principals')->select('vp_track')->distinct()->pluck('vp_track');

        foreach ($values as $value) {
            if ($value === null) {
                DB::table('vice_principals')->whereNull('vp_track')->update(['vp_track' => 'general']);

                continue;
            }

            $normalized = self::LEGACY_MAP[trim((string) $value)] ?? 'general';

            if ($normalized !== $value) {
                DB::table('vice_principals')->where('vp_track', $value)->update(['vp_track' => $normalized]);
            }
        }
    }

    public function down(): void
    {
        // The legacy Arabic labels cannot be reconstructed reliably, so the normalized keys stay.
    }
};
