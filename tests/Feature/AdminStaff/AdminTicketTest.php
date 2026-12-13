<?php

namespace Tests\Feature\AdminStaff;

use App\Enums\AdminTicketStatus;
use App\Enums\UserRole;
use App\Models\AdminTicket;
use App\Models\AdministrativeStaff;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminTicketTest extends TestCase
{
    use RefreshDatabase;

    private function createAdminStaff(string $schoolName = 'مدرسة التميز'): array
    {
        $school = School::create([
            'name' => $schoolName,
            'is_active' => true,
            'subscription_ends_at' => now()->addYear(),
        ]);

        $adminUser = User::factory()->create([
            'role' => UserRole::ADMIN_STAFF,
            'school_id' => $school->id,
        ]);

        AdministrativeStaff::create([
            'school_id' => $school->id,
            'user_id' => $adminUser->id,
            'job_title' => 'مساعد إداري',
        ]);

        return [$school, $adminUser];
    }

    public function test_admin_staff_can_create_list_update_close_and_delete_tickets(): void
    {
        [, $adminUser] = $this->createAdminStaff();

        $this->actingAs($adminUser)
            ->get('/admin-staff/tickets')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('AdminStaff/Tickets'));

        $createRes = $this->actingAs($adminUser)->postJson('/admin-staff/tickets', [
            'category' => 'maintenance',
            'priority' => 'urgent',
            'title' => 'عطل تكييف في الدور الثاني - فصل 2/أ',
            'target_entity' => 'إدارة التشغيل والصيانة',
            'reference_no' => 'MNT-4481',
        ]);

        $createRes->assertCreated()
            ->assertJsonPath('ticket.status', AdminTicketStatus::IN_PROGRESS->value);

        $ticketId = $createRes->json('ticket.id');

        $this->actingAs($adminUser)
            ->getJson('/admin-staff/tickets/records?category=maintenance')
            ->assertOk()
            ->assertJsonPath('counts.in_progress', 1)
            ->assertJsonPath('tickets.0.id', $ticketId);

        $this->actingAs($adminUser)
            ->putJson("/admin-staff/tickets/{$ticketId}", [
                'status' => AdminTicketStatus::CLOSED->value,
                'resolution_notes' => 'تم إصلاح الضاغط وتشغيل التكييف.',
            ])
            ->assertOk()
            ->assertJsonPath('ticket.status', AdminTicketStatus::CLOSED->value);

        $this->assertNotNull(AdminTicket::findOrFail($ticketId)->closed_at);

        $this->actingAs($adminUser)
            ->deleteJson("/admin-staff/tickets/{$ticketId}")
            ->assertOk();
    }

    public function test_admin_staff_cannot_modify_other_school_tickets(): void
    {
        [, $adminA] = $this->createAdminStaff('مدرسة أ');
        [, $adminB] = $this->createAdminStaff('مدرسة ب');

        $ticketB = $this->actingAs($adminB)->postJson('/admin-staff/tickets', [
            'category' => 'tech_support',
            'priority' => 'normal',
            'title' => 'مشكلة صلاحيات نظام نور',
        ])->assertCreated()->json('ticket.id');

        $this->actingAs($adminA)
            ->putJson("/admin-staff/tickets/{$ticketB}", ['status' => AdminTicketStatus::CLOSED->value])
            ->assertForbidden();

        $this->actingAs($adminA)
            ->deleteJson("/admin-staff/tickets/{$ticketB}")
            ->assertForbidden();
    }
}
