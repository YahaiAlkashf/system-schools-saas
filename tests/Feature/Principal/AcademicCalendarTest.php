<?php

namespace Tests\Feature\Principal;

use App\Enums\CalendarEventType;
use App\Enums\UserRole;
use App\Models\AcademicCalendar;
use App\Models\AcademicCalendarEvent;
use App\Models\School;
use App\Models\User;
use App\Services\FawazCalendarSyncService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class AcademicCalendarTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipal(string $schoolName = 'مدرسة الاختبار'): array
    {
        $school = School::create([
            'name' => $schoolName,
            'stage' => 'ثانوي',
            'city' => 'الرياض',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        return [$school, $principal];
    }

    private function sampleFawazHtml(): string
    {
        return <<<'HTML'
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head><title>منصة التقويم الدراسي ١٤٤٨ - ١٤٤٩</title></head>
<body>
<script>
const REG={
 west:{
  label:'مكة المكرمة - المدينة المنورة - جدة - الطائف',
  adminReturn:'2026-08-16',teachersReturn:'2026-08-23',t1Start:'2026-08-30',t1Exam:'2027-01-03',
  t2Start:'2027-01-17',t2Exam:'2027-06-27',returnFitr:'2027-03-14',returnAdha:'2027-05-23',
  holidays:[
   {k:'national',n:'إجازة اليوم الوطني',e:'🇸🇦',f:'2026-09-23',t:'2026-09-26',term:1},
   {k:'fitr',n:'إجازة عيد الفطر المبارك',e:'🌙',f:'2027-02-26',t:'2027-03-13',term:2}
  ],
  stats:{weeks:37,hol:6,study:181,holDays:63}
 },
 rest:{
  label:'بقية الإدارات التعليمية بالمملكة',
  adminReturn:'2026-08-11',teachersReturn:'2026-08-16',t1Start:'2026-08-23',t1Exam:'2027-01-03',
  t2Start:'2027-01-17',t2Exam:'2027-06-20',returnFitr:'2027-03-14',returnAdha:'2027-05-23',
  holidays:[
   {k:'national',n:'إجازة اليوم الوطني',e:'🇸🇦',f:'2026-09-23',t:'2026-09-26',term:1},
   {k:'extra1',n:'إجازة إضافية',e:'🎁',f:'2026-10-25',t:'2026-10-25',term:1,extra:true}
  ],
  stats:{weeks:37,hol:6,study:181,holDays:63}
 }
};
const OCC=[
['2026-09-23','اليوم الوطني للمملكة العربية السعودية'],
['2026-10-05','اليوم العالمي للمعلم','مناسبة تربوية']
];
</script>
</body>
</html>
HTML;
    }

    public function test_principal_can_sync_fawaz_calendar_idempotently_and_switch_region(): void
    {
        Http::fake([
            FawazCalendarSyncService::SOURCE_URL => Http::response($this->sampleFawazHtml(), 200),
        ]);

        [$school, $principal] = $this->createPrincipal();

        $this->actingAs($principal)
            ->get('/principal/calendar')
            ->assertStatus(200);

        $syncRes = $this->actingAs($principal)
            ->postJson('/principal/calendar/sync');

        $syncRes->assertStatus(200)
            ->assertJsonPath('sync.calendars_synced', 2)
            ->assertJsonPath('summary.is_synced', true);

        $this->assertDatabaseCount('academic_calendars', 2);
        $firstCount = AcademicCalendarEvent::count();
        $this->assertGreaterThan(10, $firstCount);

        // Re-sync must be idempotent (no duplicates)
        $this->actingAs($principal)
            ->postJson('/principal/calendar/sync')
            ->assertStatus(200);

        $this->assertSame($firstCount, AcademicCalendarEvent::count());

        // Switch region to west
        $this->actingAs($principal)
            ->putJson('/principal/calendar/region', ['region' => 'west'])
            ->assertStatus(200)
            ->assertJsonPath('summary.region', 'west');

        $school->refresh();
        $this->assertSame('west', $school->calendar_region);

        // Summary endpoint works
        $this->actingAs($principal)
            ->getJson('/principal/calendar/summary')
            ->assertStatus(200)
            ->assertJsonPath('summary.is_synced', true);
    }

    public function test_principal_can_manage_school_events_with_strict_isolation(): void
    {
        [$schoolA, $principalA] = $this->createPrincipal('مدرسة أ');
        [, $principalB] = $this->createPrincipal('مدرسة ب');

        // Ministry event cannot be deleted
        $ministryEvent = AcademicCalendarEvent::create([
            'school_id' => null,
            'region' => 'rest',
            'type' => CalendarEventType::HOLIDAY,
            'title' => 'إجازة رسمية',
            'start_date' => '2026-09-23',
            'end_date' => '2026-09-26',
        ]);

        $this->actingAs($principalA)
            ->deleteJson("/principal/calendar/events/{$ministryEvent->id}")
            ->assertStatus(403);

        // School A creates a custom event
        $createRes = $this->actingAs($principalA)
            ->postJson('/principal/calendar/events', [
                'title' => 'أسبوع الموهبة والابتكار',
                'start_date' => '2026-11-10',
                'end_date' => '2026-11-14',
                'notes' => 'أنشطة لجميع الفصول',
            ]);

        $createRes->assertStatus(201)
            ->assertJsonPath('event.is_school_event', true);

        $eventId = $createRes->json('event.id');

        // School B cannot delete School A's event
        $this->actingAs($principalB)
            ->deleteJson("/principal/calendar/events/{$eventId}")
            ->assertStatus(403);

        // School A can delete its own event
        $this->actingAs($principalA)
            ->deleteJson("/principal/calendar/events/{$eventId}")
            ->assertStatus(200);

        $this->assertDatabaseMissing('academic_calendar_events', ['id' => $eventId]);
    }
}
