<?php

namespace App\Console\Commands;

use App\Models\SchoolBellSchedule;
use App\Models\TimetableEntry;
use App\Services\GowaWhatsAppService;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;

class SendTimetablePeriodAlertsCommand extends Command
{
    protected $signature = 'timetable:send-period-alerts';

    protected $description = 'Send WhatsApp reminders to teachers X minutes before their scheduled class period starts.';

    public function handle(GowaWhatsAppService $whatsapp): int
    {
        $now = Carbon::now();
        $dayOfWeek = $now->dayOfWeek; // 0=Sun..4=Thu
        if ($dayOfWeek > 4) {
            return self::SUCCESS;
        }

        $schedules = SchoolBellSchedule::query()
            ->with('school:id,name')
            ->where('whatsapp_period_alerts_enabled', true)
            ->get();

        $sentTotal = 0;

        foreach ($schedules as $schedule) {
            $minutesBefore = max(1, (int) ($schedule->whatsapp_alert_minutes_before ?? 5));
            $periods = is_array($schedule->periods_json) ? $schedule->periods_json : [];

            foreach ($periods as $idx => $p) {
                $periodNumber = (int) ($p['period'] ?? $p['number'] ?? ($idx + 1));
                $startStr = (string) ($p['start'] ?? '');
                if (! preg_match('/^\d{1,2}:\d{2}$/', $startStr)) {
                    continue;
                }

                $periodStart = Carbon::today()->setTimeFromTimeString($startStr);
                $diffMinutes = (int) round($now->diffInMinutes($periodStart, false));

                if ($diffMinutes !== $minutesBefore) {
                    continue;
                }

                $entries = TimetableEntry::query()
                    ->with(['teacher:id,name,phone', 'classroom:id,name'])
                    ->where('school_id', $schedule->school_id)
                    ->where('day_of_week', $dayOfWeek)
                    ->where('period_number', $periodNumber)
                    ->whereNotNull('teacher_user_id')
                    ->get();

                foreach ($entries as $entry) {
                    $phone = trim((string) ($entry->teacher?->phone ?? ''));
                    if ($phone === '') {
                        continue;
                    }

                    $dedupeKey = "wa_period_alert:{$schedule->school_id}:{$now->toDateString()}:{$periodNumber}:{$entry->teacher_user_id}";
                    if (! Cache::add($dedupeKey, true, now()->addHours(12))) {
                        continue;
                    }

                    $classroomName = $entry->classroom?->name ?? 'الفصل';
                    $schoolName = $schedule->school?->name ?? 'المدرسة';
                    $msg = "تنبيه حصة دراسية — {$schoolName}\n"
                        . "أ. {$entry->teacher->name}، تبدأ حصتكم بعد {$minutesBefore} دقائق.\n"
                        . "الحصة: {$periodNumber} ({$startStr}) | الفصل: {$classroomName} | المادة: {$entry->subject}";

                    try {
                        $whatsapp->sendText($phone, $msg, $schedule->school_id);
                        $sentTotal++;
                    } catch (\Throwable) {
                        // Do not abort loop for other teachers
                    }
                }
            }
        }

        $this->info("Sent {$sentTotal} WhatsApp period alerts.");

        return self::SUCCESS;
    }
}
