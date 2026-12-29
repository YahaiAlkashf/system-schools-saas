<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Migrate any deprecated 'admin_services' rows in school_toolkit_settings to 'school_finance_facilities'
        if (Schema::hasTable('school_toolkit_settings')) {
            $adminRows = DB::table('school_toolkit_settings')
                ->where('toolkit_key', 'admin_services')
                ->get();

            foreach ($adminRows as $row) {
                $hasFinance = DB::table('school_toolkit_settings')
                    ->where('school_id', $row->school_id)
                    ->where('toolkit_key', 'school_finance_facilities')
                    ->exists();

                if ($hasFinance) {
                    DB::table('school_toolkit_settings')->where('id', $row->id)->delete();
                } else {
                    DB::table('school_toolkit_settings')
                        ->where('id', $row->id)
                        ->update(['toolkit_key' => 'school_finance_facilities']);
                }
            }
        }

        // 2. Expand legacy allowed_toolkit_keys in subscription_plans so existing plans retain full access
        if (Schema::hasTable('subscription_plans') && Schema::hasColumn('subscription_plans', 'allowed_toolkit_keys')) {
            $plans = DB::table('subscription_plans')->select(['id', 'allowed_toolkit_keys'])->get();
            foreach ($plans as $plan) {
                $keys = json_decode((string) $plan->allowed_toolkit_keys, true);
                if (! is_array($keys)) {
                    continue;
                }
                $expanded = $this->expandLegacyKeys($keys);
                if ($expanded !== $keys) {
                    DB::table('subscription_plans')
                        ->where('id', $plan->id)
                        ->update(['allowed_toolkit_keys' => json_encode($expanded, JSON_UNESCAPED_UNICODE)]);
                }
            }
        }
    }

    /**
     * @param  list<string>  $keys
     * @return list<string>
     */
    private function expandLegacyKeys(array $keys): array
    {
        $out = $keys;
        if (in_array('admin_services', $out, true)) {
            $out[] = 'school_finance_facilities';
        }
        if (in_array('leadership', $out, true) && ! in_array('quality_evaluation', $out, true)) {
            $out[] = 'quality_evaluation';
        }
        if (in_array('educational_affairs', $out, true) && ! in_array('exams_assessment', $out, true)) {
            $out[] = 'exams_assessment';
        }
        if (in_array('school_finance_facilities', $out, true)) {
            if (! in_array('safety_security', $out, true)) {
                $out[] = 'safety_security';
            }
            if (! in_array('school_environment', $out, true)) {
                $out[] = 'school_environment';
            }
        }
        if (in_array('special_ed_gifted', $out, true) && ! in_array('school_health', $out, true)) {
            $out[] = 'school_health';
        }

        return array_values(array_unique(array_filter($out, fn (string $k) => $k !== 'admin_services')));
    }

    public function down(): void
    {
        // Data migration is intentionally non-destructive on rollback.
    }
};
