<?php

namespace Tests\Feature\Principal;

use App\Enums\MeetingRoomStatus;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\SchoolMeetingSession;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MeetingRoomTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipalWithSchool(string $name = 'مدرسة الاجتماعات'): array
    {
        $school = School::create(['name' => $name, 'stage' => 'الثانوية', 'city' => 'الرياض', 'is_active' => true]);
        $principal = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::PRINCIPAL]);

        return [$school, $principal];
    }

    public function test_principal_can_create_vote_update_and_delete_meeting_session(): void
    {
        [, $principal] = $this->createPrincipalWithSchool();

        $this->actingAs($principal)->get('/principal/meetings-room')->assertOk();

        $storeRes = $this->actingAs($principal)
            ->postJson('/principal/meetings-room', [
                'title' => 'اجتماع المجلس المدرسي الأول',
                'committee_name' => 'المجلس المدرسي',
                'meeting_date' => '2026-12-10',
                'start_time' => '10:00',
                'status' => MeetingRoomStatus::SCHEDULED->value,
                'attendees' => ['مدير المدرسة', 'وكيل المدرسة'],
                'agenda_items' => [
                    ['title' => 'مراجعة خطة التحصيل', 'duration_min' => 15, 'done' => false],
                ],
                'polls' => [
                    ['question' => 'اعتماد جدول المراجعات؟', 'yes' => 0, 'no' => 0, 'abstain' => 0],
                ],
            ])
            ->assertCreated();

        $meetingId = $storeRes->json('meeting.id');

        $this->actingAs($principal)
            ->postJson("/principal/meetings-room/{$meetingId}/vote", ['poll_index' => 0, 'choice' => 'yes'])
            ->assertOk()
            ->assertJsonPath('polls.0.yes', 1);

        $this->actingAs($principal)
            ->putJson("/principal/meetings-room/{$meetingId}", [
                'status' => MeetingRoomStatus::COMPLETED->value,
                'summary_minutes' => 'تم اعتماد جميع التوصيات بالإجماع.',
            ])
            ->assertOk()
            ->assertJsonPath('meeting.status', MeetingRoomStatus::COMPLETED->value);

        $this->actingAs($principal)->deleteJson("/principal/meetings-room/{$meetingId}")->assertOk();
    }

    public function test_principal_cannot_vote_or_delete_other_school_meeting(): void
    {
        [$schoolA] = $this->createPrincipalWithSchool('أ');
        [, $principalB] = $this->createPrincipalWithSchool('ب');

        $meeting = SchoolMeetingSession::create([
            'school_id' => $schoolA->id,
            'title' => 'اجتماع أ',
            'meeting_date' => '2026-12-10',
            'status' => MeetingRoomStatus::SCHEDULED,
            'agenda_items' => [['title' => 'بند', 'duration_min' => 10]],
            'polls' => [['question' => 'سؤال؟', 'yes' => 0, 'no' => 0, 'abstain' => 0]],
        ]);

        $this->actingAs($principalB)->postJson("/principal/meetings-room/{$meeting->id}/vote", ['poll_index' => 0, 'choice' => 'yes'])->assertForbidden();
        $this->actingAs($principalB)->postJson("/principal/meetings-room/{$meeting->id}/auto-attend", ['attendee_name' => 'متسلل'])->assertForbidden();
        $this->actingAs($principalB)->deleteJson("/principal/meetings-room/{$meeting->id}")->assertForbidden();
    }

    public function test_auto_attendance_records_unique_participants_and_ignores_duplicates(): void
    {
        [$school, $principal] = $this->createPrincipalWithSchool();

        $meeting = SchoolMeetingSession::create([
            'school_id' => $school->id,
            'title' => 'اجتماع الحضور التلقائي',
            'meeting_date' => '2026-12-10',
            'status' => MeetingRoomStatus::IN_PROGRESS,
            'attendees' => ['مدير المدرسة'],
        ]);

        $this->actingAs($principal)
            ->postJson("/principal/meetings-room/{$meeting->id}/auto-attend", ['attendee_name' => 'أ. محمد القحطاني'])
            ->assertOk()
            ->assertJsonPath('recorded', true);

        // Duplicate should not be added again
        $this->actingAs($principal)
            ->postJson("/principal/meetings-room/{$meeting->id}/auto-attend", ['attendee_name' => 'أ. محمد القحطاني'])
            ->assertOk()
            ->assertJsonPath('recorded', false);

        $this->assertCount(2, $meeting->fresh()->attendees);
    }
}
