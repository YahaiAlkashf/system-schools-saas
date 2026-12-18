<?php

namespace Tests\Feature\SuperAdmin;

use App\Enums\UserRole;
use App\Models\AdministrativeStaff;
use App\Models\Counselor;
use App\Models\School;
use App\Models\Teacher;
use App\Models\User;
use App\Models\VicePrincipal;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SchoolManagementTest extends TestCase
{
    use RefreshDatabase;

    protected User $superAdmin;
    protected User $regularUser;

    protected function setUp(): void
    {
        parent::setUp();

        $this->superAdmin = User::factory()->superAdmin()->create();
        $this->regularUser = User::factory()->create(['role' => UserRole::TEACHER]);
    }

    public function test_super_admin_can_create_a_school(): void
    {
        $response = $this->actingAs($this->superAdmin)->post(route('super-admin.schools.store'), [
            'name' => 'مدرسة الأمل الثانوية',
            'education_type' => 'government',
            'is_active' => true,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('schools', [
            'name' => 'مدرسة الأمل الثانوية',
            'is_active' => 1,
        ]);
    }

    public function test_school_name_must_be_unique_and_required(): void
    {
        School::create(['name' => 'المدرسة النموذجية', 'is_active' => true]);

        // Duplicate name
        $response = $this->actingAs($this->superAdmin)->post(route('super-admin.schools.store'), [
            'name' => 'المدرسة النموذجية',
        ]);
        $response->assertSessionHasErrors(['name']);

        // Empty name
        $response = $this->actingAs($this->superAdmin)->post(route('super-admin.schools.store'), [
            'name' => '',
        ]);
        $response->assertSessionHasErrors(['name']);
    }

    public function test_super_admin_can_update_a_school(): void
    {
        $school = School::create(['name' => 'مدرسة القدس', 'is_active' => true]);

        $response = $this->actingAs($this->superAdmin)->put(route('super-admin.schools.update', $school), [
            'name' => 'مدرسة القدس الحديثة',
            'is_active' => false,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('schools', [
            'id' => $school->id,
            'name' => 'مدرسة القدس الحديثة',
            'is_active' => 0,
        ]);
    }

    public function test_super_admin_can_toggle_school_status(): void
    {
        $school = School::create(['name' => 'مدرسة النور', 'is_active' => true]);

        $response = $this->actingAs($this->superAdmin)->patch(route('super-admin.schools.toggle-status', $school));

        $response->assertRedirect();
        $this->assertDatabaseHas('schools', [
            'id' => $school->id,
            'is_active' => 0,
        ]);
    }

    public function test_super_admin_can_delete_a_school(): void
    {
        $school = School::create(['name' => 'مدرسة للمسح', 'is_active' => true]);

        $response = $this->actingAs($this->superAdmin)->delete(route('super-admin.schools.destroy', $school));

        $response->assertRedirect();
        $this->assertDatabaseMissing('schools', [
            'id' => $school->id,
        ]);
    }

    public function test_super_admin_can_add_a_teacher_user_to_a_school(): void
    {
        $school = School::create(['name' => 'مدرسة التفوق', 'is_active' => true]);

        $response = $this->actingAs($this->superAdmin)->post(route('super-admin.schools.users.store', $school), [
            'school_id' => $school->id,
            'name' => 'أستاذ محمود',
            'email' => 'mahmoud@school.com',
            'phone' => '0599999999',
            'password' => 'password123',
            'role' => UserRole::TEACHER->value,
            'subject' => 'الرياضيات المتقدمة',
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $user = User::where('email', 'mahmoud@school.com')->first();
        $this->assertNotNull($user);
        $this->assertEquals($school->id, $user->school_id);
        $this->assertEquals(UserRole::TEACHER, $user->role);

        // Teacher profile created
        $this->assertDatabaseHas('teachers', [
            'user_id' => $user->id,
            'school_id' => $school->id,
            'subject' => 'الرياضيات المتقدمة',
        ]);
    }

    public function test_super_admin_can_add_vice_principal_counselor_and_admin_staff(): void
    {
        $school = School::create(['name' => 'مدرسة الريادة', 'is_active' => true]);

        // Add Vice Principal
        $this->actingAs($this->superAdmin)->post(route('super-admin.users.store'), [
            'school_id' => $school->id,
            'name' => 'الوكيل سمير',
            'email' => 'sameer@school.com',
            'password' => 'secret123',
            'role' => UserRole::VICE_PRINCIPAL->value,
        ])->assertSessionHas('success');

        $vpUser = User::where('email', 'sameer@school.com')->first();
        $this->assertDatabaseHas('vice_principals', [
            'user_id' => $vpUser->id,
            'school_id' => $school->id,
        ]);

        // Add Counselor
        $this->actingAs($this->superAdmin)->post(route('super-admin.users.store'), [
            'school_id' => $school->id,
            'name' => 'الموجه طارق',
            'email' => 'tariq@school.com',
            'password' => 'secret123',
            'role' => UserRole::COUNSELOR->value,
        ])->assertSessionHas('success');

        $counselorUser = User::where('email', 'tariq@school.com')->first();
        $this->assertDatabaseHas('counselors', [
            'user_id' => $counselorUser->id,
            'school_id' => $school->id,
        ]);

        // Add Admin Staff
        $this->actingAs($this->superAdmin)->post(route('super-admin.users.store'), [
            'school_id' => $school->id,
            'name' => 'الإداري زياد',
            'email' => 'ziad@school.com',
            'password' => 'secret123',
            'role' => UserRole::ADMIN_STAFF->value,
        ])->assertSessionHas('success');

        $adminUser = User::where('email', 'ziad@school.com')->first();
        $this->assertDatabaseHas('administrative_staff', [
            'user_id' => $adminUser->id,
            'school_id' => $school->id,
        ]);
    }

    public function test_super_admin_can_update_user_role_and_profile_syncs(): void
    {
        $school = School::create(['name' => 'مدرسة التقدم', 'is_active' => true]);

        $teacherUser = User::create([
            'school_id' => $school->id,
            'name' => 'الأستاذ وائل',
            'email' => 'wael@school.com',
            'password' => 'password123',
            'role' => UserRole::TEACHER,
        ]);
        Teacher::create([
            'user_id' => $teacherUser->id,
            'school_id' => $school->id,
            'subject' => 'الكيمياء',
        ]);

        // Update teacher to counselor
        $response = $this->actingAs($this->superAdmin)->put(route('super-admin.users.update', $teacherUser), [
            'name' => 'الموجه وائل',
            'email' => 'wael@school.com',
            'role' => UserRole::COUNSELOR->value,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseMissing('teachers', ['user_id' => $teacherUser->id]);
        $this->assertDatabaseHas('counselors', ['user_id' => $teacherUser->id, 'school_id' => $school->id]);
    }

    public function test_super_admin_can_delete_school_user(): void
    {
        $school = School::create(['name' => 'مدرسة المستقبل', 'is_active' => true]);

        $user = User::create([
            'school_id' => $school->id,
            'name' => 'معلم للحذف',
            'email' => 'delete_me@school.com',
            'password' => 'password123',
            'role' => UserRole::TEACHER,
        ]);
        Teacher::create([
            'user_id' => $user->id,
            'school_id' => $school->id,
            'subject' => 'تاريخ',
        ]);

        $response = $this->actingAs($this->superAdmin)->delete(route('super-admin.users.destroy', $user));

        $response->assertRedirect();
        $this->assertDatabaseMissing('users', ['id' => $user->id]);
        $this->assertDatabaseMissing('teachers', ['user_id' => $user->id]);
    }

    public function test_non_super_admin_cannot_manage_schools_or_users(): void
    {
        $school = School::create(['name' => 'مدرسة ممنوعة', 'is_active' => true]);

        // Create school forbidden
        $this->actingAs($this->regularUser)
            ->post(route('super-admin.schools.store'), ['name' => 'محاولة ممنوعة'])
            ->assertForbidden();

        // Add user forbidden
        $this->actingAs($this->regularUser)
            ->post(route('super-admin.schools.users.store', $school), [
                'name' => 'ممنوع',
                'email' => 'forbidden@test.com',
                'password' => '123456',
                'role' => UserRole::TEACHER->value,
            ])
            ->assertForbidden();
    }

    public function test_axios_can_fetch_dashboard_data(): void
    {
        School::create(['name' => 'مدرسة تجريبية 1', 'is_active' => true]);
        School::create(['name' => 'مدرسة تجريبية 2', 'is_active' => false]);

        $response = $this->actingAs($this->superAdmin)
            ->getJson(route('super-admin.dashboard.data'));

        $response->assertOk();
        $response->assertJsonStructure([
            'stats' => [
                'total_schools',
                'active_schools',
                'inactive_schools',
                'new_schools_this_month',
                'total_users',
                'total_staff',
                'total_students',
                'total_teachers',
            ],
            'recent_schools',
        ]);
        $response->assertJsonPath('stats.total_schools', 2);
        $response->assertJsonPath('stats.active_schools', 1);
        $response->assertJsonPath('stats.inactive_schools', 1);
    }

    public function test_axios_can_create_school_and_receive_json(): void
    {
        $response = $this->actingAs($this->superAdmin)
            ->postJson(route('super-admin.schools.store'), [
                'name' => 'مدرسة عبر أكسيوس',
                'education_type' => 'government',
                'is_active' => true,
            ]);

        $response->assertCreated();
        $response->assertJson([
            'message' => 'تم إنشاء المدرسة بنجاح.',
        ]);
        $response->assertJsonPath('school.name', 'مدرسة عبر أكسيوس');

        $this->assertDatabaseHas('schools', ['name' => 'مدرسة عبر أكسيوس']);
    }

    public function test_axios_can_toggle_school_status(): void
    {
        $school = School::create(['name' => 'مدرسة تبديل الحالة', 'is_active' => true]);

        $response = $this->actingAs($this->superAdmin)
            ->patchJson(route('super-admin.schools.toggle-status', $school));

        $response->assertOk();
        $response->assertJson([
            'message' => 'تم تعطيل المدرسة بنجاح.',
        ]);
        $this->assertDatabaseHas('schools', ['id' => $school->id, 'is_active' => 0]);
    }

    public function test_axios_can_create_school_user(): void
    {
        $school = School::create(['name' => 'مدرسة المنسوبين', 'is_active' => true]);

        $response = $this->actingAs($this->superAdmin)
            ->postJson(route('super-admin.schools.users.store', $school), [
                'school_id' => $school->id,
                'name' => 'معلم أكسيوس',
                'email' => 'teacher.axios@school.com',
                'password' => 'password123',
                'role' => UserRole::TEACHER->value,
                'subject' => 'لغة عربية',
            ]);

        $response->assertCreated();
        $response->assertJson([
            'message' => 'تم إضافة مستخدم المدرسة بنجاح.',
        ]);
        $response->assertJsonPath('user.email', 'teacher.axios@school.com');

        $this->assertDatabaseHas('users', ['email' => 'teacher.axios@school.com']);
        $this->assertDatabaseHas('teachers', ['subject' => 'لغة عربية']);
    }

    public function test_axios_validation_errors_return_422_json(): void
    {
        $response = $this->actingAs($this->superAdmin)
            ->postJson(route('super-admin.schools.store'), [
                'name' => '',
            ]);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors(['name']);
    }

    public function test_super_admin_can_export_schools_csv(): void
    {
        School::create(['name' => 'مدرسة التصدير', 'stage' => 'ثانوي', 'city' => 'الرياض', 'is_active' => true]);

        $response = $this->actingAs($this->superAdmin)->get(route('super-admin.schools.export'));

        $response->assertOk();
        $response->assertHeader('Content-Disposition', 'attachment; filename="schools_export_' . date('Y-m-d') . '.csv"');
    }

    public function test_super_admin_can_view_school_details_and_fetch_filtered_users_via_axios(): void
    {
        $school = School::create(['name' => 'مدرسة سعد السهلي', 'is_active' => true]);

        $teacher = User::create([
            'school_id' => $school->id,
            'name' => 'أ. فيصل العتيبي',
            'email' => 'faisal@school.com',
            'phone' => '+966501234567',
            'password' => 'password123',
            'role' => UserRole::TEACHER,
        ]);
        Teacher::create(['user_id' => $teacher->id, 'school_id' => $school->id, 'subject' => 'اللغة العربية']);

        // 1. Page renders OK
        $this->actingAs($this->superAdmin)
            ->get(route('super-admin.schools.show', $school))
            ->assertOk();

        // 2. Axios fetch filtered by role returns users & roleCounts
        $jsonRes = $this->actingAs($this->superAdmin)
            ->getJson(route('super-admin.schools.users', ['school' => $school, 'role' => 'teacher']));

        $jsonRes->assertOk()
            ->assertJsonPath('roleCounts.teacher', 1)
            ->assertJsonPath('users.data.0.name', 'أ. فيصل العتيبي')
            ->assertJsonPath('users.data.0.subject', 'اللغة العربية');

        // 3. Export school staff CSV
        $this->actingAs($this->superAdmin)
            ->get(route('super-admin.schools.users.export', ['school' => $school, 'role' => 'teacher']))
            ->assertOk();
    }

    public function test_super_admin_can_manage_school_students_as_data_only_without_user_accounts(): void
    {
        $school = School::create(['name' => 'مدرسة الطلاب', 'is_active' => true]);
        $initialUsersCount = User::count();

        // 1. Create student via Axios
        $createRes = $this->actingAs($this->superAdmin)
            ->postJson(route('super-admin.schools.students.store', $school), [
                'name' => 'عمر بن ياسر',
                'academic_year' => '2026/2027',
                'classroom' => 'الأول ثانوي - أ',
                'parent_phone' => '+966551112222',
            ]);

        $createRes->assertCreated()
            ->assertJsonPath('student.name', 'عمر بن ياسر');

        $this->assertDatabaseHas('students', [
            'school_id' => $school->id,
            'name' => 'عمر بن ياسر',
            'classroom' => 'الأول ثانوي - أ',
        ]);

        // Verify NO user account was created in users table
        $this->assertEquals($initialUsersCount, User::count());

        $studentId = $createRes->json('student.id');

        // 2. List students via Axios
        $this->actingAs($this->superAdmin)
            ->getJson(route('super-admin.schools.students', $school))
            ->assertOk()
            ->assertJsonPath('studentsCount', 1)
            ->assertJsonPath('students.data.0.name', 'عمر بن ياسر');

        // 3. Update student via Axios
        $this->actingAs($this->superAdmin)
            ->putJson(route('super-admin.students.update', $studentId), [
                'name' => 'عمر بن ياسر العتيبي',
                'academic_year' => '2026/2027',
                'classroom' => 'الثاني ثانوي - ب',
                'parent_phone' => '+966559998888',
            ])
            ->assertOk();

        $this->assertDatabaseHas('students', [
            'id' => $studentId,
            'classroom' => 'الثاني ثانوي - ب',
        ]);

        // 4. Export students CSV
        $this->actingAs($this->superAdmin)
            ->get(route('super-admin.schools.students.export', $school))
            ->assertOk();

        // 5. Delete student via Axios
        $this->actingAs($this->superAdmin)
            ->deleteJson(route('super-admin.students.destroy', $studentId))
            ->assertOk();

        $this->assertDatabaseMissing('students', ['id' => $studentId]);
    }
}
