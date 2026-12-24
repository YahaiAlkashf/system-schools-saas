<?php

namespace Tests\Feature;

use Tests\TestCase;

class LandingPageTest extends TestCase
{
    public function test_landing_page_loads_successfully_with_midrak_props(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
        $response->assertSee('Welcome');
        $response->assertSee('landingConfig');
        $response->assertDontSee('النقل المدرسي');
        $response->assertDontSee('تتبع الحافلات');
        $response->assertDontSee('حافلة المسار');
        $response->assertDontSee('+15 نقطة');
    }

    public function test_landing_components_do_not_contain_legacy_transport_or_fake_points_copy(): void
    {
        $files = glob(resource_path('js/Components/Landing/*.{js,jsx}'), GLOB_BRACE) ?: [];
        $this->assertNotEmpty($files);

        foreach ($files as $file) {
            $contents = (string) file_get_contents($file);
            $this->assertStringNotContainsString('النقل المدرسي', $contents, "Found transport copy in {$file}");
            $this->assertStringNotContainsString('تتبع الحافلات', $contents, "Found bus tracking copy in {$file}");
            $this->assertStringNotContainsString('حافلة المسار', $contents, "Found bus alert copy in {$file}");
            $this->assertStringNotContainsString('+15 نقطة', $contents, "Found fake Irtiqaa points copy in {$file}");
            $this->assertStringNotContainsString('innerHTML', $contents, "Found unsafe innerHTML in {$file}");
        }
    }
}
