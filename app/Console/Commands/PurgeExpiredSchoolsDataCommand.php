<?php

namespace App\Console\Commands;

use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolAiGeneration;
use App\Models\SchoolExamSubmission;
use App\Models\SchoolFormRecord;
use App\Models\SchoolMeetingSession;
use App\Models\SchoolQuestion;
use App\Models\SchoolRadioBroadcast;
use App\Models\SchoolSmartExam;
use App\Models\SchoolTrainingWorkshop;
use App\Models\Student;
use App\Models\TimetableEntry;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class PurgeExpiredSchoolsDataCommand extends Command
{
    protected $signature = 'schools:purge-expired-data {--dry-run : Preview schools eligible for purge without deleting}';

    protected $description = 'Apply due scheduled plan downgrades and purge data of schools whose 42-day post-expiration grace period has ended.';

    public function handle(): int
    {
        $dryRun = (bool) $this->option('dry-run');

        // 1. Apply any due scheduled plan changes
        $scheduledApplied = 0;
        School::whereNotNull('scheduled_plan_id')
            ->whereDate('scheduled_plan_effective_at', '<=', now()->toDateString())
            ->each(function (School $school) use ($dryRun, &$scheduledApplied) {
                if ($dryRun) {
                    $this->line("[DRY-RUN] Would apply scheduled plan #{$school->scheduled_plan_id} to school #{$school->id} ({$school->name}).");
                    $scheduledApplied++;

                    return;
                }
                if ($school->applyScheduledPlanIfDue()) {
                    $scheduledApplied++;
                }
            });

        // 2. Purge schools past the 42-day post-expiration grace window
        $purgedCount = 0;
        School::whereNull('data_purged_at')
            ->where(function ($q) {
                $q->whereNotNull('subscription_ends_at')
                    ->orWhereNotNull('trial_ends_at');
            })
            ->each(function (School $school) use ($dryRun, &$purgedCount) {
                if (! $school->isReadyForDataPurge()) {
                    return;
                }

                if ($dryRun) {
                    $this->warn("[DRY-RUN] Would purge school #{$school->id} ({$school->name}) — grace period ended {$school->gracePeriodEndsAt()?->toDateString()}.");
                    $purgedCount++;

                    return;
                }

                DB::transaction(function () use ($school) {
                    // Delete local stamp files for school & branches
                    if (Storage::disk('local')->exists("school-stamps/{$school->id}")) {
                        Storage::disk('local')->deleteDirectory("school-stamps/{$school->id}");
                    }

                    // Purge operational tables for this school
                    Student::where('school_id', $school->id)->delete();
                    TimetableEntry::where('school_id', $school->id)->delete();
                    SchoolFormRecord::where('school_id', $school->id)->delete();
                    SchoolMeetingSession::where('school_id', $school->id)->forceDelete();
                    SchoolTrainingWorkshop::where('school_id', $school->id)->forceDelete();
                    SchoolExamSubmission::where('school_id', $school->id)->delete();
                    SchoolSmartExam::where('school_id', $school->id)->forceDelete();
                    SchoolQuestion::where('school_id', $school->id)->forceDelete();
                    SchoolRadioBroadcast::where('school_id', $school->id)->forceDelete();
                    SchoolAiGeneration::where('school_id', $school->id)->forceDelete();
                    $school->branches()->delete();
                    $school->aiSetting()->delete();

                    // Remove non-super-admin users tied to this school
                    User::where('school_id', $school->id)
                        ->where('role', '!=', UserRole::SUPER_ADMIN->value)
                        ->delete();

                    $school->forceFill([
                        'is_active' => false,
                        'official_stamp_path' => null,
                        'data_purged_at' => now(),
                    ])->save();
                });

                $purgedCount++;
                $this->info("Purged expired school #{$school->id} ({$school->name}).");
            });

        $this->info("Done. Scheduled plans applied: {$scheduledApplied}, Expired schools purged: {$purgedCount}.");

        return self::SUCCESS;
    }
}
