<?php

namespace App\Services;

use App\Enums\PlatformNotificationType;
use App\Enums\UserRole;
use App\Models\SchoolFormRecord;
use App\Models\TeacherAbsenceInquiry;
use App\Models\User;
use App\Notifications\SchoolWorkflowNotification;
use Illuminate\Support\Facades\Schema;

class SchoolNotificationService
{
    public function notifyPrincipalsOfFormSubmission(SchoolFormRecord $record, User $submitter): void
    {
        if (! Schema::hasTable('notifications')) {
            return;
        }

        $principals = User::where('school_id', $record->school_id)
            ->where('role', UserRole::PRINCIPAL->value)
            ->where('id', '!=', $submitter->id)
            ->get();

        $notification = new SchoolWorkflowNotification(
            type: PlatformNotificationType::APPROVAL_SUBMITTED,
            title: "طلب اعتماد جديد: {$record->title}",
            body: "رُفع بواسطة {$submitter->name} بانتظار المراجعة والاعتماد.",
            url: '/principal/approvals',
            schoolId: $record->school_id,
            actorName: $submitter->name,
        );

        foreach ($principals as $principal) {
            $principal->notify($notification);
        }
    }

    public function notifySubmitterOfFormDecision(
        SchoolFormRecord $record,
        User $principal,
        bool $approved,
        ?string $notes = null
    ): void {
        if (! Schema::hasTable('notifications')) {
            return;
        }

        $recipientId = $record->submitted_by ?: $record->created_by;
        if (! $recipientId || $recipientId === $principal->id) {
            return;
        }

        $recipient = User::find($recipientId);
        if (! $recipient) {
            return;
        }

        $url = match ($recipient->role) {
            UserRole::VICE_PRINCIPAL => '/vice-principal/approvals',
            UserRole::COUNSELOR => '/counselor/approvals',
            UserRole::ADMIN_STAFF => '/admin-staff/approvals',
            default => '/dashboard',
        };

        $type = $approved
            ? PlatformNotificationType::APPROVAL_APPROVED
            : PlatformNotificationType::APPROVAL_RETURNED;

        $title = $approved
            ? "تم اعتماد معاملتك: {$record->title}"
            : "تمت إعادة معاملتك للتعديل: {$record->title}";

        $body = $approved
            ? "اعتمدها مدير المدرسة ({$principal->name}) بالختم والتوقيع وهي جاهزة للطباعة."
            : ($notes ? "ملاحظات المدير: {$notes}" : "أعادها مدير المدرسة ({$principal->name}) للمراجعة والتعديل.");

        $recipient->notify(new SchoolWorkflowNotification(
            type: $type,
            title: $title,
            body: $body,
            url: $url,
            schoolId: $record->school_id,
            actorName: $principal->name,
        ));
    }

    public function notifyPrincipalsOfAbsenceInquiry(TeacherAbsenceInquiry $inquiry, User $vp): void
    {
        if (! Schema::hasTable('notifications')) {
            return;
        }

        $inquiry->loadMissing('teacher:id,name');
        $teacherName = $inquiry->teacher?->name ?? 'معلم';

        $principals = User::where('school_id', $inquiry->school_id)
            ->where('role', UserRole::PRINCIPAL->value)
            ->where('id', '!=', $vp->id)
            ->get();

        $notification = new SchoolWorkflowNotification(
            type: PlatformNotificationType::ABSENCE_INQUIRY_FORWARDED,
            title: "استفسار غياب مرفوع للاعتماد — أ. {$teacherName}",
            body: "حُوّل من الوكيل {$vp->name} بانتظار اعتماد مدير المدرسة.",
            url: '/principal/approvals',
            schoolId: $inquiry->school_id,
            actorName: $vp->name,
        );

        foreach ($principals as $principal) {
            $principal->notify($notification);
        }
    }

    public function notifyVpOfAbsenceInquiryDecision(
        TeacherAbsenceInquiry $inquiry,
        User $principal,
        bool $approved,
        ?string $notes = null
    ): void {
        if (! Schema::hasTable('notifications')) {
            return;
        }

        $inquiry->loadMissing('teacher:id,name');
        $teacherName = $inquiry->teacher?->name ?? 'معلم';

        $recipients = collect();
        if ($inquiry->created_by && $inquiry->created_by !== $principal->id) {
            if ($creator = User::find($inquiry->created_by)) {
                $recipients->push($creator);
            }
        }

        if ($recipients->isEmpty()) {
            $recipients = User::where('school_id', $inquiry->school_id)
                ->where('role', UserRole::VICE_PRINCIPAL->value)
                ->get();
        }

        $type = $approved
            ? PlatformNotificationType::ABSENCE_INQUIRY_APPROVED
            : PlatformNotificationType::ABSENCE_INQUIRY_RETURNED;

        $title = $approved
            ? "تم اعتماد استفسار غياب — أ. {$teacherName}"
            : "تمت إعادة استفسار غياب للمراجعة — أ. {$teacherName}";

        $body = $approved
            ? "اعتمد مدير المدرسة ({$principal->name}) الاستفسار نهائياً بالختم والتوقيع."
            : ($notes ? "ملاحظات المدير: {$notes}" : "أعاد مدير المدرسة ({$principal->name}) الاستفسار للمراجعة.");

        $notification = new SchoolWorkflowNotification(
            type: $type,
            title: $title,
            body: $body,
            url: '/vice-principal/approvals',
            schoolId: $inquiry->school_id,
            actorName: $principal->name,
        );

        foreach ($recipients as $recipient) {
            $recipient->notify($notification);
        }
    }

    public function notifySenderOfTeacherAbsenceReply(TeacherAbsenceInquiry $inquiry): void
    {
        if (! Schema::hasTable('notifications')) {
            return;
        }

        $inquiry->loadMissing(['teacher:id,name', 'creator:id,name,role']);
        $teacherName = $inquiry->teacher?->name ?? 'معلم';
        $typeLabel = $inquiry->inquiry_type?->label() ?? 'استفسار غياب/تأخر';

        $recipients = collect();
        if ($inquiry->creator) {
            $recipients->push($inquiry->creator);
        } else {
            $recipients = User::where('school_id', $inquiry->school_id)
                ->where('role', UserRole::VICE_PRINCIPAL->value)
                ->get();
        }

        foreach ($recipients as $recipient) {
            $url = $recipient->isPrincipal()
                ? '/principal/approvals'
                : '/vice-principal/school-affairs/attendance-inquiries';

            $recipient->notify(new SchoolWorkflowNotification(
                type: PlatformNotificationType::ABSENCE_INQUIRY_TEACHER_SUBMITTED,
                title: "ردّ المعلم أ. {$teacherName} على {$typeLabel}",
                body: "قام المعلم بتعبئة العذر والتوقيع الإلكتروني على الاستفسار ({$inquiry->inquiry_number}) بانتظار المراجعة والاعتماد.",
                url: $url,
                schoolId: $inquiry->school_id,
                actorName: $teacherName,
            ));
        }
    }
}
