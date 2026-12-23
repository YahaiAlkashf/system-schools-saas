<?php

namespace Tests\Feature\VicePrincipal;

use App\Enums\TeacherInquiryDecision;
use App\Enums\TeacherInquiryStatus;
use App\Enums\TeacherInquiryType;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\TeacherAbsenceInquiry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TeacherAbsenceInquiryTest extends TestCase
{
    use RefreshDatabase;

    private function seedSchoolActors(): array
    {
        $school = School::create([
            'name' => 'ثانوية الرواد النموذجية',
            'email' => 'school-'.uniqid().'@example.test',
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
            'signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB',
        ]);

        $vp = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::VICE_PRINCIPAL,
            'signature_data' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB',
        ]);

        $teacher = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::TEACHER,
            'phone' => '0551234567',
        ]);

        return [$school, $principal, $vp, $teacher];
    }

    public function test_full_teacher_absence_inquiry_lifecycle_from_vp_to_teacher_to_principal(): void
    {
        [$school, $principal, $vp, $teacher] = $this->seedSchoolActors();

        // 1. VP sends absence inquiry (WhatsApp sandbox + wa.me link)
        $createRes = $this->actingAs($vp)
            ->postJson('/vice-principal/absence-inquiries', [
                'teacher_id' => $teacher->id,
                'inquiry_type' => TeacherInquiryType::CLASS_LATENESS->value,
                'incident_date' => '2026-12-19',
                'period_number' => 2,
                'subject_name' => 'الرياضيات',
                'vp_initial_notes' => 'تأخر 15 دقيقة عن بداية الحصة الثانية.',
                'send_whatsapp' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('inquiry.status', TeacherInquiryStatus::PENDING_TEACHER->value);

        $inquiryId = $createRes->json('inquiry.id');
        $token = $createRes->json('inquiry.token');
        $this->assertNotEmpty($token);
        $this->assertStringContainsString('/absence-inquiry/'.$token, $createRes->json('public_url'));
        $this->assertStringContainsString('wa.me/966551234567', $createRes->json('wa_me_url'));

        // VP cannot forward before teacher responds
        $this->actingAs($vp)
            ->postJson("/vice-principal/absence-inquiries/{$inquiryId}/forward", [
                'vp_decision' => TeacherInquiryDecision::ACCEPTED->value,
            ])
            ->assertStatus(422);

        // 2. Teacher opens public link without login -> records opened_at & opened_count
        $this->get("/absence-inquiry/{$token}")->assertOk();

        $openedInquiry = TeacherAbsenceInquiry::findOrFail($inquiryId);
        $this->assertNotNull($openedInquiry->opened_at);
        $this->assertSame(1, $openedInquiry->opened_count);

        // VP daily monitor reflects sent + opened_at before excuse
        $this->actingAs($vp)
            ->getJson('/vice-principal/absence-inquiries/daily-monitor?date=2026-12-19')
            ->assertOk()
            ->assertJsonPath('stats.inquiries_sent', 1)
            ->assertJsonPath('stats.links_opened', 1)
            ->assertJsonPath('stats.pending_vp_review', 0);

        $this->postJson("/absence-inquiry/{$token}", [
            'teacher_excuse' => 'كان لدي ظرف صحي طارئ في الطريق وأرفقت التقرير.',
            'teacher_signature' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB',
        ])->assertOk();

        // VP daily monitor now shows excuse received & pending VP review
        $this->actingAs($vp)
            ->getJson('/vice-principal/absence-inquiries/daily-monitor?date=2026-12-19')
            ->assertOk()
            ->assertJsonPath('stats.excuses_received', 1)
            ->assertJsonPath('stats.pending_vp_review', 1);

        // Duplicate submission is blocked
        $this->postJson("/absence-inquiry/{$token}", [
            'teacher_excuse' => 'محاولة تعديل بعد الإرسال.',
            'teacher_signature' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB',
        ])->assertStatus(422);

        $inquiry = TeacherAbsenceInquiry::findOrFail($inquiryId);
        $this->assertEquals(TeacherInquiryStatus::SUBMITTED_BY_TEACHER, $inquiry->status);

        // 3. VP reviews excuse and forwards to Principal
        $this->actingAs($vp)
            ->postJson("/vice-principal/absence-inquiries/{$inquiryId}/forward", [
                'vp_decision' => TeacherInquiryDecision::ACCEPTED->value,
                'vp_review_notes' => 'المعلم منضبط طوال الفصل والعذر مقبول.',
            ])
            ->assertOk()
            ->assertJsonPath('inquiry.status', TeacherInquiryStatus::FORWARDED_TO_PRINCIPAL->value);

        // 4. Principal lists forwarded inquiries & approves with final stamp
        $this->actingAs($principal)
            ->getJson('/principal/approvals/absence-inquiries')
            ->assertOk()
            ->assertJsonPath('counts.forwarded_to_principal', 1);

        $this->actingAs($principal)
            ->postJson("/principal/approvals/absence-inquiries/{$inquiryId}/review", [
                'action' => 'approve',
                'principal_decision' => TeacherInquiryDecision::ACCEPTED->value,
                'principal_notes' => 'تم قبول العذر والاعتماد.',
            ])
            ->assertOk();

        $inquiry->refresh();
        $this->assertEquals(TeacherInquiryStatus::APPROVED_BY_PRINCIPAL, $inquiry->status);
        $this->assertEquals(TeacherInquiryDecision::ACCEPTED, $inquiry->principal_decision);
        $this->assertNotNull($inquiry->principal_decided_at);
    }

    public function test_principal_can_return_inquiry_to_vp_and_cross_school_is_blocked(): void
    {
        [$schoolA, $principalA, $vpA, $teacherA] = $this->seedSchoolActors();
        [$schoolB, $principalB, $vpB] = $this->seedSchoolActors();

        $createRes = $this->actingAs($vpA)
            ->postJson('/vice-principal/absence-inquiries', [
                'teacher_id' => $teacherA->id,
                'inquiry_type' => TeacherInquiryType::FULL_DAY_ABSENCE->value,
                'incident_date' => '2026-12-19',
                'send_whatsapp' => false,
            ])
            ->assertCreated();

        $inquiryId = $createRes->json('inquiry.id');
        $token = $createRes->json('inquiry.token');

        $this->postJson("/absence-inquiry/{$token}", [
            'teacher_excuse' => 'ظرف عائلي طارئ.',
            'teacher_signature' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB',
        ])->assertOk();

        // Cross-school VP cannot forward
        $this->actingAs($vpB)
            ->postJson("/vice-principal/absence-inquiries/{$inquiryId}/forward", [
                'vp_decision' => TeacherInquiryDecision::REJECTED->value,
            ])
            ->assertForbidden();

        // School A VP forwards
        $this->actingAs($vpA)
            ->postJson("/vice-principal/absence-inquiries/{$inquiryId}/forward", [
                'vp_decision' => TeacherInquiryDecision::NEEDS_REVIEW->value,
            ])
            ->assertOk();

        // Cross-school Principal cannot review
        $this->actingAs($principalB)
            ->postJson("/principal/approvals/absence-inquiries/{$inquiryId}/review", [
                'action' => 'approve',
            ])
            ->assertForbidden();

        // School A Principal returns to VP
        $this->actingAs($principalA)
            ->postJson("/principal/approvals/absence-inquiries/{$inquiryId}/review", [
                'action' => 'return',
                'principal_notes' => 'يرجى إرفاق التقرير الطبي.',
            ])
            ->assertOk();

        $this->assertEquals(
            TeacherInquiryStatus::RETURNED_TO_VP,
            TeacherAbsenceInquiry::findOrFail($inquiryId)->status
        );
    }

    public function test_principal_can_send_inquiry_directly_and_teacher_reply_goes_straight_to_principal_approvals_while_visible_to_vp(): void
    {
        [$school, $principal, $vp, $teacher] = $this->seedSchoolActors();

        $createRes = $this->actingAs($principal)
            ->postJson('/principal/absence-inquiries', [
                'teacher_id' => $teacher->id,
                'inquiry_type' => TeacherInquiryType::FULL_DAY_ABSENCE->value,
                'incident_date' => '2026-12-23',
                'send_whatsapp' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('inquiry.sent_by_principal', true)
            ->assertJsonPath('inquiry.creator_role_label', 'مدير المدرسة');

        $inquiryId = $createRes->json('inquiry.id');
        $token = $createRes->json('inquiry.token');

        // Teacher opens & submits excuse
        $this->get("/absence-inquiry/{$token}")->assertOk();
        $this->postJson("/absence-inquiry/{$token}", [
            'teacher_excuse' => 'موعد طبي طارئ صباح اليوم.',
            'teacher_signature' => 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB',
        ])->assertOk();

        // Automatically routed to Principal Approvals
        $this->assertEquals(
            TeacherInquiryStatus::FORWARDED_TO_PRINCIPAL,
            TeacherAbsenceInquiry::findOrFail($inquiryId)->status
        );

        $this->actingAs($principal)
            ->getJson('/principal/approvals/absence-inquiries')
            ->assertOk()
            ->assertJsonPath('counts.forwarded_to_principal', 1)
            ->assertJsonPath('inquiries.0.sent_by_principal', true);

        // Also visible in VP daily monitor marked as sent by Principal
        $this->actingAs($vp)
            ->getJson('/vice-principal/absence-inquiries/daily-monitor?date=2026-12-23')
            ->assertOk()
            ->assertJsonPath('rows.0.latest_inquiry.sent_by_principal', true);

        // Principal can view their own daily monitor too
        $this->actingAs($principal)
            ->getJson('/principal/absence-inquiries/daily-monitor?date=2026-12-23')
            ->assertOk()
            ->assertJsonPath('stats.inquiries_sent', 1);
    }
}
