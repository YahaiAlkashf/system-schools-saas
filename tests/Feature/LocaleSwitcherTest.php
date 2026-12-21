<?php

namespace Tests\Feature;

use App\Enums\EducationType;
use App\Enums\UserRole;
use App\Models\School;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LocaleSwitcherTest extends TestCase
{
    use RefreshDatabase;

    public function test_government_school_defaults_to_arabic_rtl(): void
    {
        $school = School::create([
            'name' => 'مدرسة حكومية',
            'email' => 'gov-'.uniqid().'@example.test',
            'education_type' => EducationType::GOVERNMENT,
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        $this->actingAs($principal)
            ->get('/principal/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('locale', 'ar')
                ->where('dir', 'rtl')
                ->where('translations', fn ($tr) => ($tr['nav.dashboard'] ?? null) === 'الرئيسية')
            );
    }

    public function test_international_school_defaults_to_english_ltr(): void
    {
        $school = School::create([
            'name' => 'Riyadh International Academy',
            'email' => 'intl-'.uniqid().'@example.test',
            'education_type' => EducationType::INTERNATIONAL,
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        $this->actingAs($principal)
            ->get('/principal/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('locale', 'en')
                ->where('dir', 'ltr')
                ->where('translations', fn ($tr) => ($tr['nav.dashboard'] ?? null) === 'Dashboard')
            );
    }

    public function test_user_can_toggle_locale_and_override_default_and_invalid_locale_is_rejected(): void
    {
        $school = School::create([
            'name' => 'Global School',
            'email' => 'global-'.uniqid().'@example.test',
            'education_type' => EducationType::INTERNATIONAL,
            'is_active' => true,
        ]);

        $principal = User::factory()->create([
            'school_id' => $school->id,
            'role' => UserRole::PRINCIPAL,
        ]);

        // Reject invalid locale
        $this->actingAs($principal)
            ->postJson('/locale', ['locale' => 'fr'])
            ->assertStatus(422);

        // International school user switches manually to Arabic (RTL)
        $this->actingAs($principal)
            ->postJson('/locale', ['locale' => 'ar'])
            ->assertOk()
            ->assertJsonPath('locale', 'ar')
            ->assertJsonPath('dir', 'rtl');

        $this->actingAs($principal)
            ->get('/principal/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('locale', 'ar')
                ->where('dir', 'rtl')
                ->where('translations', fn ($tr) => ($tr['nav.dashboard'] ?? null) === 'الرئيسية')
            );

        // Switch back to English (LTR)
        $this->actingAs($principal)
            ->postJson('/locale', ['locale' => 'en'])
            ->assertOk()
            ->assertJsonPath('locale', 'en')
            ->assertJsonPath('dir', 'ltr');

        $this->actingAs($principal)
            ->get('/principal/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('locale', 'en')
                ->where('dir', 'ltr')
                ->where('translations', fn ($tr) => ($tr['nav.dashboard'] ?? null) === 'Dashboard')
            );
    }
}
