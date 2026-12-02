<?php

namespace App\Console\Commands;

use App\Models\School;
use Illuminate\Console\Command;

class ExpireSchoolSubscriptionsCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'schools:expire-subscriptions';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'مراجعة اشتراكات المدارس والحسابات التجريبية وتعطيل المنتهي منها تلقائياً';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $today = now()->toDateString();

        $expiredSchools = School::query()
            ->where('is_active', true)
            ->whereNotNull('subscription_ends_at')
            ->whereDate('subscription_ends_at', '<', $today)
            ->get(['id', 'name', 'is_trial', 'subscription_ends_at']);

        if ($expiredSchools->isEmpty()) {
            $this->info('لا توجد مدارس منتهية الاشتراك حالياً.');

            return self::SUCCESS;
        }

        $paidCount = $expiredSchools->where('is_trial', false)->count();
        $trialCount = $expiredSchools->where('is_trial', true)->count();

        School::query()
            ->whereIn('id', $expiredSchools->pluck('id'))
            ->update(['is_active' => false]);

        $this->info("تم تعطيل {$expiredSchools->count()} مدرسة تلقائياً (اشتراكات: {$paidCount} | تجريبية: {$trialCount}).");

        return self::SUCCESS;
    }
}
