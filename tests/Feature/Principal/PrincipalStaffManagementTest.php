<?php

namespace Tests\Feature\Principal;

use App\Enums\UserRole;
use App\Models\School;
use App\Models\Student;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PrincipalStaffManagementTest extends TestCase
{
    use RefreshDatabase;

    protected School $schoolA;
    protected School $schoolB;
    protected User $principalA;
    protected User $principalB;

    protected function setUp(): void
    {
        parent::setUp();

        $this->schoolA = School::create(['name' => 'مدرسة أ', 'is_active' => true]);
        $this->schoolB = School::create(['name' => 'مدرسة ب', 'is_active' => true]);

        $this->principalA = User::factory()->create([
            'school_id' => $this->schoolA->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        $this->principalB = User::factory()->create([
            'school_id' => $this->schoolB->id,
            'role' => UserRole::PRINCIPAL,
        ]);
    }

    public function test_principal_can_crud_vice_principals(): void
    {
        $create = $this->actingAs($this->principalA)->postJson(route('principal.staff.vice-principals.store'), [
            'name' => 'أ. فهد الوكيل',
            'email' => 'vp1@schoola.com',
            'phone' => '0501112222',
            'password' => 'secret123',
        ]);
        $create->assertCreated();
        $id = $create->json('item.id');

        $this->assertDatabaseHas('vice_principals', ['user_id' => $id, 'school_id' => $this->schoolA->id]);

        $this->actingAs($this->principalA)
            ->getJson(route('principal.staff.vice-principals'))
            ->assertOk()
            ->assertJsonPath('total', 1);

        $this->actingAs($this->principalA)->putJson(route('principal.staff.vice-principals.update', $id), [
            'name' => 'أ. فهد المحدث',
            'email' => 'vp1@schoola.com',
            'phone' => '0503334444',
        ])->assertOk();

        // Principal B cannot edit or delete Principal A's vice principal
        $this->actingAs($this->principalB)->deleteJson(route('principal.staff.vice-principals.destroy', $id))->assertForbidden();

        $this->actingAs($this->principalA)->deleteJson(route('principal.staff.vice-principals.destroy', $id))->assertOk();
        $this->assertDatabaseMissing('users', ['id' => $id]);
    }

    public function test_principal_can_crud_counselors(): void
    {
        $create = $this->actingAs($this->principalA)->postJson(route('principal.staff.counselors.store'), [
            'name' => 'أ. سلطان المرشد',
            'email' => 'c1@schoola.com',
            'password' => 'secret123',
        ]);
        $create->assertCreated();
        $id = $create->json('item.id');

        $this->assertDatabaseHas('counselors', ['user_id' => $id, 'school_id' => $this->schoolA->id]);

        $this->actingAs($this->principalA)->putJson(route('principal.staff.counselors.update', $id), [
            'name' => 'أ. سلطان المحدث',
            'email' => 'c1@schoola.com',
        ])->assertOk();

        $this->actingAs($this->principalA)->deleteJson(route('principal.staff.counselors.destroy', $id))->assertOk();
        $this->assertDatabaseMissing('counselors', ['user_id' => $id]);
    }

    public function test_principal_can_crud_admin_staff(): void
    {
        $create = $this->actingAs($this->principalA)->postJson(route('principal.staff.admin-staff.store'), [
            'name' => 'أ. بندر الإداري',
            'email' => 'a1@schoola.com',
            'password' => 'secret123',
        ]);
        $create->assertCreated();
        $id = $create->json('item.id');

        $this->assertDatabaseHas('administrative_staff', ['user_id' => $id, 'school_id' => $this->schoolA->id]);

        $this->actingAs($this->principalA)->putJson(route('principal.staff.admin-staff.update', $id), [
            'name' => 'أ. بندر المحدث',
            'email' => 'a1@schoola.com',
        ])->assertOk();

        $this->actingAs($this->principalA)->deleteJson(route('principal.staff.admin-staff.destroy', $id))->assertOk();
        $this->assertDatabaseMissing('administrative_staff', ['user_id' => $id]);
    }

    public function test_principal_can_crud_teachers_with_subject(): void
    {
        $create = $this->actingAs($this->principalA)->postJson(route('principal.staff.teachers.store'), [
            'name' => 'أ. محمد المعلم',
            'subject' => 'الرياضيات',
            'email' => 't1@schoola.com',
            'password' => 'secret123',
        ]);
        $create->assertCreated();
        $id = $create->json('item.id');

        $this->assertDatabaseHas('teachers', [
            'user_id' => $id,
            'school_id' => $this->schoolA->id,
            'subject' => 'الرياضيات',
        ]);

        $this->actingAs($this->principalA)->putJson(route('principal.staff.teachers.update', $id), [
            'name' => 'أ. محمد المحدث',
            'subject' => 'الفيزياء',
            'email' => 't1@schoola.com',
        ])->assertOk();

        $this->assertDatabaseHas('teachers', ['user_id' => $id, 'subject' => 'الفيزياء']);

        $this->actingAs($this->principalA)->deleteJson(route('principal.staff.teachers.destroy', $id))->assertOk();
        $this->assertDatabaseMissing('teachers', ['user_id' => $id]);
    }

    public function test_principal_can_crud_students_as_data_only_and_isolated_by_school(): void
    {
        $usersCountBefore = User::count();

        $create = $this->actingAs($this->principalA)->postJson(route('principal.staff.students.store'), [
            'name' => 'عمر الطالب',
            'academic_year' => '1446-1447',
            'classroom' => 'الأول ثانوي - أ',
            'parent_phone' => '0551112222',
        ]);
        $create->assertCreated();
        $studentId = $create->json('item.id');

        // Confirm no user account created
        $this->assertEquals($usersCountBefore, User::count());

        // Principal B cannot edit or delete Principal A's student
        $this->actingAs($this->principalB)->deleteJson(route('principal.staff.students.destroy', $studentId))->assertForbidden();

        $this->actingAs($this->principalA)->putJson(route('principal.staff.students.update', $studentId), [
            'name' => 'عمر الطالب المحدث',
            'academic_year' => '1446-1447',
            'classroom' => 'الثاني ثانوي - ب',
            'parent_phone' => '0559998888',
        ])->assertOk();

        $this->assertDatabaseHas('students', ['id' => $studentId, 'classroom' => 'الثاني ثانوي - ب']);

        $this->actingAs($this->principalA)->deleteJson(route('principal.staff.students.destroy', $studentId))->assertOk();
        $this->assertDatabaseMissing('students', ['id' => $studentId]);
    }
}
