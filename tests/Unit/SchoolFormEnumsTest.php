<?php

namespace Tests\Unit;

use App\Enums\SchoolFormStatus;
use App\Enums\VpTrack;
use PHPUnit\Framework\TestCase;

class SchoolFormEnumsTest extends TestCase
{
    public function test_school_form_status_keeps_the_existing_states_and_labels(): void
    {
        $this->assertSame('draft', SchoolFormStatus::DRAFT->value);
        $this->assertSame('مسودة', SchoolFormStatus::DRAFT->label());
        $this->assertSame('issued', SchoolFormStatus::ISSUED->value);
        $this->assertSame('معتمد', SchoolFormStatus::ISSUED->label());
    }

    public function test_school_form_status_covers_the_full_approval_lifecycle(): void
    {
        $this->assertSame('قيد التنفيذ والمتابعة', SchoolFormStatus::IN_PROGRESS->label());
        $this->assertSame('بانتظار اعتماد المدير', SchoolFormStatus::PENDING_APPROVAL->label());
        $this->assertSame('مُعاد للتعديل', SchoolFormStatus::RETURNED->label());
        $this->assertSame('مغلق ومحفوظ', SchoolFormStatus::CLOSED_OR_ARCHIVED->label());
        $this->assertSame('محال إلى إدارة التعليم', SchoolFormStatus::REFERRED_TO_EDUCATION_DEPARTMENT->label());

        $this->assertTrue(SchoolFormStatus::RETURNED->isEditable());
        $this->assertFalse(SchoolFormStatus::ISSUED->isEditable());
        $this->assertTrue(SchoolFormStatus::CLOSED_OR_ARCHIVED->isFinal());
    }

    public function test_vice_principal_tracks_use_stable_keys_with_arabic_labels(): void
    {
        $this->assertSame('educational', VpTrack::EDUCATIONAL->value);
        $this->assertSame('الشؤون التعليمية', VpTrack::EDUCATIONAL->label());
        $this->assertSame('school_affairs', VpTrack::SCHOOL_AFFAIRS->value);
        $this->assertSame('student_affairs', VpTrack::STUDENT_AFFAIRS->value);
        $this->assertSame('general', VpTrack::GENERAL->value);
        $this->assertSame('وكيل شامل', VpTrack::GENERAL->label());
        $this->assertSame('وكيل الشؤون التعليمية', VpTrack::EDUCATIONAL->title());
        $this->assertCount(4, VpTrack::options());
    }
}
