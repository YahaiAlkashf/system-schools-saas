<?php

namespace Tests\Feature\Principal;

use App\Enums\SelfUpdateTargetType;
use App\Enums\UserRole;
use App\Enums\WhatsAppConnectionStatus;
use App\Enums\WhatsAppMessageStatus;
use App\Enums\WhatsAppMessageType;
use App\Models\School;
use App\Models\SelfUpdateRequest;
use App\Models\Student;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class WhatsAppHubTest extends TestCase
{
    use RefreshDatabase;

    private function createPrincipalWithSchool(string $name = 'مدرسة الواتساب'): array
    {
        $school = School::create(['name' => $name, 'stage' => 'الثانوية', 'city' => 'الرياض', 'is_active' => true]);
        $principal = User::factory()->create(['school_id' => $school->id, 'role' => UserRole::PRINCIPAL]);

        return [$school, $principal];
    }

    public function test_principal_can_connect_gowa_qr_and_send_messages(): void
    {
        config([
            'services.gowa.url' => 'http://localhost:3000',
            'services.gowa.username' => 'admin',
            'services.gowa.password' => 'saad-gowa-secret',
        ]);

        Http::fake([
            'http://localhost:3000/devices' => Http::sequence()
                ->push(['results' => [['id' => 'school_1', 'state' => 'logged_in', 'jid' => '966550000001@s.whatsapp.net']]], 200),
            'http://localhost:3000/devices/*' => Http::response(['code' => 'SUCCESS'], 200),
            'http://localhost:3000/app/login' => Http::response(['results' => ['base64' => 'data:image/png;base64,FAKEGOWAQR']], 200),
            'http://localhost:3000/app/devices' => Http::response(['results' => [['device' => 'school_1', 'jid' => '966550000001@s.whatsapp.net']]], 200),
            'http://localhost:3000/send/message' => Http::response(['results' => ['message_id' => 'GOWA-MSG-123']], 200),
            'http://localhost:3000/app/logout' => Http::response(['code' => 'SUCCESS'], 200),
        ]);

        [, $principal] = $this->createPrincipalWithSchool();

        $this->actingAs($principal)->get('/principal/whatsapp')->assertOk();

        // 1. Connect & Fetch QR
        $this->actingAs($principal)
            ->postJson('/principal/whatsapp/connect')
            ->assertOk()
            ->assertJsonPath('qr_image', 'data:image/png;base64,FAKEGOWAQR');

        // 2. Refresh status -> connected
        $this->actingAs($principal)
            ->getJson('/principal/whatsapp/status')
            ->assertOk()
            ->assertJsonPath('status', WhatsAppConnectionStatus::CONNECTED->value)
            ->assertJsonPath('phone_number', '966550000001');

        // 3. Send WhatsApp message -> normalizes 0551234567 to 966551234567
        $this->actingAs($principal)
            ->postJson('/principal/whatsapp/send', [
                'recipient_name' => 'ولي أمر خالد',
                'recipient_phone' => '0551234567',
                'message_type' => WhatsAppMessageType::ABSENCE_LATE->value,
                'message_body' => 'إشعار غياب الطالب اليوم',
            ])
            ->assertCreated()
            ->assertJsonPath('record.status', WhatsAppMessageStatus::SENT->value)
            ->assertJsonPath('record.recipient_phone', '966551234567');

        // 4. Disconnect
        $this->actingAs($principal)->postJson('/principal/whatsapp/disconnect')->assertOk();
    }

    public function test_external_form_sign_and_self_update_portals_work_end_to_end(): void
    {
        config(['services.gowa.url' => '', 'services.gowa.username' => '', 'services.gowa.password' => '']);

        [$school, $principal] = $this->createPrincipalWithSchool();

        $student = Student::create([
            'school_id' => $school->id,
            'name' => 'خالد القديم',
            'grade' => 'الأول الثانوي',
            'classroom' => 'أ',
            'academic_year' => '1447-1448',
            'parent_phone' => '0500000000',
        ]);

        // 1. Create External Sign Link & submit without login
        $signRes = $this->actingAs($principal)
            ->postJson('/principal/whatsapp/sign-links', [
                'title' => 'إشعار مخالفة سلوكية',
                'recipient_name' => 'أبو خالد',
                'recipient_phone' => '0551112222',
                'document_summary' => 'تأخر صباحي متكرر',
            ])
            ->assertCreated();

        $signToken = $signRes->json('sign_link.token');

        $this->get("/forms/sign/{$signToken}")->assertOk();
        $this->postJson("/forms/sign/{$signToken}", [
            'statement_text' => 'تم الاطلاع وسيتم متابعة الطالب.',
            'signature_data' => 'data:image/png;base64,SIG123',
        ])->assertOk();

        // 2. Create Student Self-Update Link, submit publicly, then approve as Principal
        $updRes = $this->actingAs($principal)
            ->postJson('/principal/whatsapp/self-updates', [
                'target_type' => SelfUpdateTargetType::STUDENT->value,
                'target_id' => $student->id,
                'target_name' => $student->name,
                'target_phone' => '0500000000',
            ])
            ->assertCreated();

        $updId = $updRes->json('request.id');
        $updToken = $updRes->json('request.token');

        $this->get("/update/student/{$updToken}")->assertOk();
        $this->postJson("/update/student/{$updToken}", [
            'name' => 'خالد المحدّث',
            'phone' => '0559998888',
        ])->assertOk();

        $this->actingAs($principal)
            ->postJson("/principal/whatsapp/self-updates/{$updId}/approve")
            ->assertOk();

        $this->assertDatabaseHas('students', [
            'id' => $student->id,
            'name' => 'خالد المحدّث',
            'parent_phone' => '0559998888',
        ]);
    }

    public function test_principal_cannot_approve_other_school_self_update(): void
    {
        [$schoolA] = $this->createPrincipalWithSchool('أ');
        [, $principalB] = $this->createPrincipalWithSchool('ب');

        $req = SelfUpdateRequest::create([
            'school_id' => $schoolA->id,
            'token' => 'tok-other-school',
            'target_type' => SelfUpdateTargetType::TEACHER,
            'target_name' => 'معلم أ',
        ]);

        $this->actingAs($principalB)
            ->postJson("/principal/whatsapp/self-updates/{$req->id}/approve")
            ->assertForbidden();
    }
}
