<?php

namespace Tests\Feature\Principal;

use App\Enums\IhsanCampaignStatus;
use App\Enums\IhsanPaymentMethod;
use App\Enums\UserRole;
use App\Models\IhsanCampaign;
use App\Models\IhsanDonation;
use App\Models\School;
use App\Models\SchoolClassroom;
use App\Models\Student;
use App\Models\TimetableEntry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_principal_dashboard_returns_isolated_live_school_stats(): void
    {
        $schoolA = School::create(['name' => 'مدرسة أ', 'stage' => 'ابتدائي', 'city' => 'الرياض']);
        $schoolB = School::create(['name' => 'مدرسة ب', 'stage' => 'ابتدائي', 'city' => 'جدة']);

        $principalA = User::factory()->create(['school_id' => $schoolA->id, 'role' => UserRole::PRINCIPAL->value]);
        $teacherA = User::factory()->create(['school_id' => $schoolA->id, 'role' => UserRole::TEACHER->value]);
        User::factory()->create(['school_id' => $schoolA->id, 'role' => UserRole::VICE_PRINCIPAL->value]);
        User::factory()->create(['school_id' => $schoolA->id, 'role' => UserRole::COUNSELOR->value]);
        User::factory()->create(['school_id' => $schoolB->id, 'role' => UserRole::TEACHER->value]);

        Student::create([
            'school_id' => $schoolA->id,
            'name' => 'طالب أ',
            'grade' => 'أول',
            'classroom' => 'أول / أ',
            'parent_phone' => '0501111111',
            'academic_year' => '1448هـ',
        ]);
        Student::create([
            'school_id' => $schoolB->id,
            'name' => 'طالب ب',
            'grade' => 'أول',
            'classroom' => 'أول / أ',
            'parent_phone' => '0502222222',
            'academic_year' => '1448هـ',
        ]);

        $classroomA = SchoolClassroom::create(['school_id' => $schoolA->id, 'name' => 'أول / أ', 'periods_per_day' => 7]);
        TimetableEntry::create([
            'school_id' => $schoolA->id,
            'classroom_id' => $classroomA->id,
            'teacher_user_id' => $teacherA->id,
            'day_of_week' => 0,
            'period_number' => 1,
            'subject' => 'الرياضيات',
        ]);

        $campaign = IhsanCampaign::create([
            'school_id' => $schoolA->id,
            'title' => 'حملة تجريبية',
            'target_amount' => 1000,
            'status' => IhsanCampaignStatus::ACTIVE->value,
            'public_token' => Str::random(24),
        ]);

        IhsanDonation::create([
            'school_id' => $schoolA->id,
            'campaign_id' => $campaign->id,
            'donor_name' => 'فاعل خير',
            'amount' => 250,
            'payment_method' => IhsanPaymentMethod::CASH->value,
            'receipt_number' => 'IHS-TEST-1',
            'donated_at' => now(),
        ]);

        $this->actingAs($principalA)
            ->get('/principal/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Principal/Dashboard')
                ->where('stats.students_count', 1)
                ->where('stats.classrooms_count', 1)
                ->where('stats.teachers_count', 1)
                ->where('stats.timetable_entries_count', 1)
                ->where('stats.vice_principals_count', 1)
                ->where('stats.counselors_count', 1)
                ->where('stats.admin_team_total', 2)
                ->where('stats.ihsan.active_campaigns_count', 1)
                ->where('stats.ihsan.total_raised', 250)
                ->where('stats.ihsan.progress_percent', 25)
            );
    }
}
