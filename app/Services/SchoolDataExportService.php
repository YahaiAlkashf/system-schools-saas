<?php

namespace App\Services;

use App\Models\School;
use App\Models\SchoolExamSubmission;
use App\Models\SchoolFormRecord;
use App\Models\SchoolMeetingSession;
use App\Models\SchoolRadioBroadcast;
use App\Models\SchoolTrainingWorkshop;
use App\Models\Student;
use App\Models\TimetableEntry;
use App\Models\User;
use RuntimeException;
use ZipArchive;

class SchoolDataExportService
{
    /**
     * Build a complete ZIP archive of a school's data (UTF-8 BOM CSVs + JSON metadata)
     * and return the temporary file path.
     */
    public function buildZipArchive(School $school): string
    {
        $school->loadMissing(['branches', 'subscriptionPlan']);

        $tempDir = storage_path('app/temp-exports');
        if (! is_dir($tempDir)) {
            mkdir($tempDir, 0755, true);
        }

        $zipPath = $tempDir . DIRECTORY_SEPARATOR . "school-{$school->id}-export-" . now()->format('Ymd-His') . '.zip';
        $files = [];

        // 1. School profile & branches JSON
        $profile = [
            'exported_at' => now()->toIso8601String(),
            'school' => [
                'id' => $school->id,
                'name' => $school->name,
                'ministry_code' => $school->ministry_code,
                'is_complex' => (bool) $school->is_complex,
                'stage' => $school->stage,
                'city' => $school->city,
                'education_type' => $school->educationTypeLabel(),
                'subscription_ends_at' => $school->subscription_ends_at?->toDateString(),
            ],
            'branches' => $school->branches->map(fn ($b) => [
                'name' => $b->name,
                'ministry_code' => $b->ministry_code,
            ])->values()->all(),
        ];
        $files['school_profile.json'] = json_encode($profile, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);

        // 2. Students CSV
        $students = Student::where('school_id', $school->id)->orderBy('id')->get();
        $files['students.csv'] = $this->toCsv(
            ['الرقم', 'الاسم', 'رقم الهوية', 'الصف', 'الفصل', 'جوال ولي الأمر', 'الحالة'],
            $students->map(fn (Student $s) => [
                $s->id,
                $s->name,
                $s->national_id ?? '',
                $s->grade ?? '',
                $s->classroom ?? ($s->class_section ?? ''),
                $s->guardian_phone ?? ($s->parent_phone ?? ''),
                $s->status ?? '',
            ])->all()
        );

        // 3. Staff & Users CSV
        $staff = User::where('school_id', $school->id)->orderBy('id')->get();
        $files['staff.csv'] = $this->toCsv(
            ['الرقم', 'الاسم', 'البريد الإلكتروني', 'رقم الهوية', 'الجوال', 'الدور الوظيفي'],
            $staff->map(fn (User $u) => [
                $u->id,
                $u->name,
                $u->email,
                $u->national_id ?? '',
                $u->phone ?? '',
                $u->role instanceof \BackedEnum ? $u->role->value : (string) $u->role,
            ])->all()
        );

        // 4. Timetable CSV
        $timetable = TimetableEntry::with(['classroom:id,name', 'teacher:id,name'])
            ->where('school_id', $school->id)
            ->orderBy('classroom_id')
            ->orderBy('day_of_week')
            ->orderBy('period_number')
            ->get();
        $files['timetable.csv'] = $this->toCsv(
            ['الفصل', 'اليوم (0=الأحد..4=الخميس)', 'رقم الحصة', 'المادة', 'المعلم', 'القاعة'],
            $timetable->map(fn (TimetableEntry $e) => [
                $e->classroom?->name ?? '',
                $e->day_of_week,
                $e->period_number,
                $e->subject,
                $e->teacher?->name ?? '',
                $e->room ?? '',
            ])->all()
        );

        // 5. Forms & Drafts CSV
        $forms = SchoolFormRecord::where('school_id', $school->id)->latest('id')->get();
        $files['forms_records.csv'] = $this->toCsv(
            ['الرقم', 'النوع', 'العنوان', 'المعني', 'الحالة', 'تاريخ الإنشاء'],
            $forms->map(fn (SchoolFormRecord $f) => [
                $f->id,
                $f->form_key instanceof \BackedEnum ? $f->form_key->value : (string) ($f->form_key ?? ''),
                $f->title ?? '',
                $f->subject_name ?? '',
                $f->status instanceof \BackedEnum ? $f->status->value : (string) ($f->status ?? ''),
                $f->created_at?->toDateTimeString() ?? '',
            ])->all()
        );

        // 6. Meetings CSV
        $meetings = SchoolMeetingSession::where('school_id', $school->id)->latest('id')->get();
        $files['meetings.csv'] = $this->toCsv(
            ['الرقم', 'العنوان', 'اللجنة', 'التاريخ', 'الوقت', 'الرئيس', 'الحضور', 'المحضر'],
            $meetings->map(fn (SchoolMeetingSession $m) => [
                $m->id,
                $m->title,
                $m->committee_name ?? '',
                $m->meeting_date?->toDateString() ?? '',
                $m->start_time ?? '',
                $m->chairperson_name ?? '',
                implode('، ', $m->attendees ?? []),
                $m->summary_minutes ?? '',
            ])->all()
        );

        // 7. Trainings & Attendees CSV
        $workshops = SchoolTrainingWorkshop::with('attendees')->where('school_id', $school->id)->latest('id')->get();
        $trainingRows = [];
        foreach ($workshops as $w) {
            if ($w->attendees->isEmpty()) {
                $trainingRows[] = [$w->title, $w->trainer_name, $w->workshop_date?->toDateString() ?? '', $w->hours, '', '', ''];
            } else {
                foreach ($w->attendees as $a) {
                    $trainingRows[] = [
                        $w->title,
                        $w->trainer_name,
                        $w->workshop_date?->toDateString() ?? '',
                        $w->hours,
                        $a->attendee_name,
                        $a->attended ? 'حاضر' : 'غائب',
                        $a->certificate_code ?? '',
                    ];
                }
            }
        }
        $files['trainings_and_certificates.csv'] = $this->toCsv(
            ['الورشة', 'المدرب', 'التاريخ', 'الساعات', 'المتدرب', 'الحضور', 'رقم الشهادة'],
            $trainingRows
        );

        // 8. Smart Exam Submissions CSV
        $submissions = SchoolExamSubmission::with('exam:id,exam_code,title')
            ->where('school_id', $school->id)
            ->latest('id')
            ->get();
        $files['exams_results.csv'] = $this->toCsv(
            ['رمز الاختبار', 'الاختبار', 'الطالب', 'الفصل', 'الدرجة', 'العظمى', 'النسبة %'],
            $submissions->map(fn (SchoolExamSubmission $s) => [
                $s->exam?->exam_code ?? '',
                $s->exam?->title ?? '',
                $s->student_name,
                $s->classroom_name ?? '',
                $s->score,
                $s->max_score,
                $s->percentage,
            ])->all()
        );

        // 9. Radio Broadcasts CSV
        $radios = SchoolRadioBroadcast::where('school_id', $school->id)->latest('id')->get();
        $files['radio_broadcasts.csv'] = $this->toCsv(
            ['العنوان', 'الوصف', 'التاريخ', 'الفصل', 'المشرف'],
            $radios->map(fn (SchoolRadioBroadcast $r) => [
                $r->title,
                $r->description ?? '',
                $r->broadcast_date?->toDateString() ?? '',
                $r->classroom_name ?? '',
                $r->supervisor_name ?? '',
            ])->all()
        );

        $this->writeZipFiles($zipPath, $files);

        return $zipPath;
    }

    /**
     * Write files into a valid ZIP archive using ZipArchive when available,
     * or a pure-PHP RFC-1951 ZIP writer fallback so it works on any server.
     *
     * @param  array<string, string>  $files
     */
    private function writeZipFiles(string $zipPath, array $files): void
    {
        if (class_exists(ZipArchive::class)) {
            $zip = new ZipArchive();
            if ($zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
                throw new RuntimeException('تعذّر إنشاء ملف الأرشيف ZIP.');
            }
            foreach ($files as $name => $content) {
                $zip->addFromString($name, $content);
            }
            $zip->close();

            return;
        }

        // Pure-PHP ZIP (Store method, standard PKZIP format)
        $data = '';
        $centralDir = '';
        $offset = 0;
        $count = 0;

        foreach ($files as $name => $content) {
            $nameBytes = (string) $name;
            $contentBytes = (string) $content;
            $crc = crc32($contentBytes);
            $len = strlen($contentBytes);
            $nameLen = strlen($nameBytes);

            $localHeader = pack(
                'VvvvvvVVVvv',
                0x04034B50, // Local file header signature
                20,         // Version needed
                0x0800,     // UTF-8 filename flag
                0,          // Compression: store
                0,          // Mod time
                0,          // Mod date
                $crc,
                $len,
                $len,
                $nameLen,
                0           // Extra field length
            );

            $data .= $localHeader . $nameBytes . $contentBytes;

            $centralDir .= pack(
                'VvvvvvvVVVvvvvvVV',
                0x02014B50, // Central directory header signature
                20,         // Version made by
                20,         // Version needed
                0x0800,     // UTF-8 flag
                0,          // Compression: store
                0,          // Mod time
                0,          // Mod date
                $crc,
                $len,
                $len,
                $nameLen,
                0,          // Extra length
                0,          // Comment length
                0,          // Disk number
                0,          // Internal attrs
                0,          // External attrs
                $offset
            ) . $nameBytes;

            $offset += strlen($localHeader) + $nameLen + $len;
            $count++;
        }

        $eocd = pack(
            'VvvvvVVv',
            0x06054B50, // End of central directory signature
            0,
            0,
            $count,
            $count,
            strlen($centralDir),
            $offset,
            0
        );

        file_put_contents($zipPath, $data . $centralDir . $eocd);
    }

    /**
     * @param  array<int, string>  $headers
     * @param  array<int, array<int, mixed>>  $rows
     */
    private function toCsv(array $headers, array $rows): string
    {
        $handle = fopen('php://temp', 'r+');
        fwrite($handle, "\xEF\xBB\xBF"); // UTF-8 BOM for Arabic Excel compatibility
        fputcsv($handle, $headers);
        foreach ($rows as $row) {
            fputcsv($handle, array_map(fn ($value) => $this->normalizeCsvCell($value), $row));
        }
        rewind($handle);
        $csv = stream_get_contents($handle);
        fclose($handle);

        return (string) $csv;
    }

    private function normalizeCsvCell(mixed $value): string
    {
        if ($value === null) {
            return '';
        }
        if ($value instanceof \BackedEnum) {
            return (string) $value->value;
        }
        if ($value instanceof \UnitEnum) {
            return $value->name;
        }
        if ($value instanceof \DateTimeInterface) {
            return $value->format('Y-m-d H:i:s');
        }
        if (is_bool($value)) {
            return $value ? '1' : '0';
        }
        if (is_array($value)) {
            return json_encode($value, JSON_UNESCAPED_UNICODE) ?: '';
        }
        if (is_object($value)) {
            return method_exists($value, '__toString')
                ? (string) $value
                : (json_encode($value, JSON_UNESCAPED_UNICODE) ?: '');
        }

        return (string) $value;
    }
}
