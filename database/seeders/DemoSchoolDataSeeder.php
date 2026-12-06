<?php

namespace Database\Seeders;

use App\Enums\IhsanCampaignStatus;
use App\Enums\IhsanPaymentMethod;
use App\Enums\UserRole;
use App\Enums\VpTrack;
use App\Models\AdministrativeStaff;
use App\Models\Counselor;
use App\Models\IhsanCampaign;
use App\Models\IhsanDonation;
use App\Models\School;
use App\Models\SchoolClassroom;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\TimetableEntry;
use App\Models\User;
use App\Models\VicePrincipal;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DemoSchoolDataSeeder extends Seeder
{
    public function run(): void
    {
        // Target the principal's school (مدرسة سعد السهلى)
        $principal = User::where('role', UserRole::PRINCIPAL->value)->first();
        $school = $principal?->school ?? School::first();

        if (! $school) {
            $this->command?->warn('لم يتم العثور على مدرسة لإضافة البيانات التجريبية.');

            return;
        }

        $schoolId = $school->id;
        $password = Hash::make('12345678');

        // 1. Vice Principals (2)
        $vps = [
            [
                'name' => 'أ. سلطان بن ناصر العتيبي',
                'email' => 'vp1@saad-school.test',
                'phone' => '0551100201',
                'national_id' => '1045123401',
                'vp_track' => VpTrack::EDUCATIONAL->value,
                'job_number' => 'VP-101',
                'qualification' => 'ماجستير إدارة تربوية',
                'specialty' => 'الإدارة التربوية',
                'hire_date' => '2016-09-01',
            ],
            [
                'name' => 'أ. بندر بن خالد القحطاني',
                'email' => 'vp2@saad-school.test',
                'phone' => '0551100202',
                'national_id' => '1045123402',
                'vp_track' => VpTrack::SCHOOL_AFFAIRS->value,
                'job_number' => 'VP-102',
                'qualification' => 'بكالوريوس تربية',
                'specialty' => 'القيادة المدرسية',
                'hire_date' => '2018-08-25',
            ],
        ];

        foreach ($vps as $item) {
            $user = User::updateOrCreate(
                ['email' => $item['email']],
                [
                    'school_id' => $schoolId,
                    'name' => $item['name'],
                    'phone' => $item['phone'],
                    'password' => $password,
                    'role' => UserRole::VICE_PRINCIPAL->value,
                ]
            );
            VicePrincipal::updateOrCreate(
                ['user_id' => $user->id],
                [
                    'school_id' => $schoolId,
                    'national_id' => $item['national_id'],
                    'vp_track' => $item['vp_track'],
                    'job_number' => $item['job_number'],
                    'qualification' => $item['qualification'],
                    'specialty' => $item['specialty'],
                    'hire_date' => $item['hire_date'],
                ]
            );
        }

        // 2. Counselors (2)
        $counselors = [
            [
                'name' => 'أ. فهد بن عبدالعزيز الدوسري',
                'email' => 'counselor1@saad-school.test',
                'phone' => '0551100301',
                'national_id' => '1045123501',
                'job_number' => 'CN-201',
                'qualification' => 'بكالوريوس علم نفس',
                'specialty' => 'التوجيه والإرشاد الطلابي',
                'assigned_grades' => 'الصفوف الأولية (1-3)',
                'hire_date' => '2019-09-01',
            ],
            [
                'name' => 'أ. ماجد بن إبراهيم الزهراني',
                'email' => 'counselor2@saad-school.test',
                'phone' => '0551100302',
                'national_id' => '1045123502',
                'job_number' => 'CN-202',
                'qualification' => 'بكالوريوس خدمة اجتماعية',
                'specialty' => 'الإرشاد الطلابي',
                'assigned_grades' => 'الصفوف العليا (4-6)',
                'hire_date' => '2020-09-01',
            ],
        ];

        foreach ($counselors as $item) {
            $user = User::updateOrCreate(
                ['email' => $item['email']],
                [
                    'school_id' => $schoolId,
                    'name' => $item['name'],
                    'phone' => $item['phone'],
                    'password' => $password,
                    'role' => UserRole::COUNSELOR->value,
                ]
            );
            Counselor::updateOrCreate(
                ['user_id' => $user->id],
                [
                    'school_id' => $schoolId,
                    'national_id' => $item['national_id'],
                    'job_number' => $item['job_number'],
                    'qualification' => $item['qualification'],
                    'specialty' => $item['specialty'],
                    'assigned_grades' => $item['assigned_grades'],
                    'hire_date' => $item['hire_date'],
                ]
            );
        }

        // 3. Administrative Staff (2)
        $admins = [
            [
                'name' => 'أ. طارق بن سعد الحربي',
                'email' => 'admin1@saad-school.test',
                'phone' => '0551100401',
                'national_id' => '1045123601',
                'job_title' => 'مساعد إداري',
                'job_number' => 'AD-301',
                'department' => 'شؤون الموظفين والاتصالات الإدارية',
                'qualification' => 'بكالوريوس إدارة أعمال',
                'hire_date' => '2021-01-10',
            ],
            [
                'name' => 'أ. نواف بن محمد العنزي',
                'email' => 'admin2@saad-school.test',
                'phone' => '0551100402',
                'national_id' => '1045123602',
                'job_title' => 'مسجل معلومات',
                'job_number' => 'AD-302',
                'department' => 'شؤون الطلاب ونظام نور',
                'qualification' => 'دبلوم حاسب آلي',
                'hire_date' => '2022-03-15',
            ],
        ];

        foreach ($admins as $item) {
            $user = User::updateOrCreate(
                ['email' => $item['email']],
                [
                    'school_id' => $schoolId,
                    'name' => $item['name'],
                    'phone' => $item['phone'],
                    'password' => $password,
                    'role' => UserRole::ADMIN_STAFF->value,
                ]
            );
            AdministrativeStaff::updateOrCreate(
                ['user_id' => $user->id],
                [
                    'school_id' => $schoolId,
                    'national_id' => $item['national_id'],
                    'job_title' => $item['job_title'],
                    'job_number' => $item['job_number'],
                    'department' => $item['department'],
                    'qualification' => $item['qualification'],
                    'hire_date' => $item['hire_date'],
                ]
            );
        }

        // 4. Teachers (6)
        $teachersData = [
            ['key' => 'math', 'name' => 'أ. عبدالله بن صالح الشمري', 'email' => 't1@saad-school.test', 'phone' => '0551100501', 'subject' => 'الرياضيات', 'nid' => '1045123701', 'job_no' => 'TC-401', 'rank' => 'معلم متقدم', 'quota' => 22],
            ['key' => 'arabic', 'name' => 'أ. عبدالرحمن بن علي الغامدي', 'email' => 't2@saad-school.test', 'phone' => '0551100502', 'subject' => 'لغتي', 'nid' => '1045123702', 'job_no' => 'TC-402', 'rank' => 'معلم ممارس', 'quota' => 24],
            ['key' => 'science', 'name' => 'أ. فيصل بن حمد المطيري', 'email' => 't3@saad-school.test', 'phone' => '0551100503', 'subject' => 'العلوم', 'nid' => '1045123703', 'job_no' => 'TC-403', 'rank' => 'معلم ممارس', 'quota' => 24],
            ['key' => 'english', 'name' => 'أ. عمر بن يوسف السبيعي', 'email' => 't4@saad-school.test', 'phone' => '0551100504', 'subject' => 'اللغة الإنجليزية', 'nid' => '1045123704', 'job_no' => 'TC-404', 'rank' => 'معلم ممارس', 'quota' => 24],
            ['key' => 'islamic', 'name' => 'أ. سعود بن راشد الشهري', 'email' => 't5@saad-school.test', 'phone' => '0551100505', 'subject' => 'الدراسات الإسلامية', 'nid' => '1045123705', 'job_no' => 'TC-405', 'rank' => 'معلم خبير', 'quota' => 18],
            ['key' => 'cs', 'name' => 'أ. تركي بن فهد البقمي', 'email' => 't6@saad-school.test', 'phone' => '0551100506', 'subject' => 'المهارات الرقمية', 'nid' => '1045123706', 'job_no' => 'TC-406', 'rank' => 'معلم ممارس', 'quota' => 24],
        ];

        $teacherUsers = [];
        foreach ($teachersData as $item) {
            $user = User::updateOrCreate(
                ['email' => $item['email']],
                [
                    'school_id' => $schoolId,
                    'name' => $item['name'],
                    'phone' => $item['phone'],
                    'password' => $password,
                    'role' => UserRole::TEACHER->value,
                ]
            );
            Teacher::updateOrCreate(
                ['user_id' => $user->id],
                [
                    'school_id' => $schoolId,
                    'subject' => $item['subject'],
                    'national_id' => $item['nid'],
                    'job_number' => $item['job_no'],
                    'job_title' => 'معلم',
                    'rank_level' => $item['rank'],
                    'current_work' => 'تدريس',
                    'specialty' => $item['subject'],
                    'qualification' => 'بكالوريوس',
                    'professional_license' => 'سارية',
                    'weekly_quota' => $item['quota'],
                    'hire_date' => '2019-08-20',
                ]
            );
            $teacherUsers[$item['key']] = $user;
        }

        // 5. Students (9 across 3 classrooms)
        $studentsData = [
            ['name' => 'محمد بن خالد العتيبي', 'nid' => '1120010001', 'grade' => 'الصف الأول الابتدائي', 'classroom' => 'أول / أ', 'guardian' => 'خالد العتيبي', 'phone' => '0502200101', 'health' => 'سليم', 'transport' => 'نقل خاص'],
            ['name' => 'سعد بن فهد السهلي', 'nid' => '1120010002', 'grade' => 'الصف الأول الابتدائي', 'classroom' => 'أول / أ', 'guardian' => 'فهد السهلي', 'phone' => '0502200102', 'health' => 'سليم', 'transport' => 'حافلة مدرسية'],
            ['name' => 'يزيد بن عبدالله الحربي', 'nid' => '1120010003', 'grade' => 'الصف الأول الابتدائي', 'classroom' => 'أول / أ', 'guardian' => 'عبدالله الحربي', 'phone' => '0502200103', 'health' => 'ربو خفيف', 'transport' => 'نقل خاص'],

            ['name' => 'عمر بن ناصر القحطاني', 'nid' => '1120010004', 'grade' => 'الصف الأول الابتدائي', 'classroom' => 'أول / ب', 'guardian' => 'ناصر القحطاني', 'phone' => '0502200104', 'health' => 'سليم', 'transport' => 'حافلة مدرسية'],
            ['name' => 'ريان بن سلمان الدوسري', 'nid' => '1120010005', 'grade' => 'الصف الأول الابتدائي', 'classroom' => 'أول / ب', 'guardian' => 'سلمان الدوسري', 'phone' => '0502200105', 'health' => 'سليم', 'transport' => 'نقل خاص'],
            ['name' => 'تميم بن عبدالعزيز الشمري', 'nid' => '1120010006', 'grade' => 'الصف الأول الابتدائي', 'classroom' => 'أول / ب', 'guardian' => 'عبدالعزيز الشمري', 'phone' => '0502200106', 'health' => 'سليم', 'transport' => 'مشي'],

            ['name' => 'فيصل بن ماجد الزهراني', 'nid' => '1120010007', 'grade' => 'الصف الثاني الابتدائي', 'classroom' => 'ثاني / أ', 'guardian' => 'ماجد الزهراني', 'phone' => '0502200107', 'health' => 'سليم', 'transport' => 'حافلة مدرسية'],
            ['name' => 'نواف بن طارق الغامدي', 'nid' => '1120010008', 'grade' => 'الصف الثاني الابتدائي', 'classroom' => 'ثاني / أ', 'guardian' => 'طارق الغامدي', 'phone' => '0502200108', 'health' => 'حساسية غذائية', 'transport' => 'نقل خاص'],
            ['name' => 'أنس بن بدر المطيري', 'nid' => '1120010009', 'grade' => 'الصف الثاني الابتدائي', 'classroom' => 'ثاني / أ', 'guardian' => 'بدر المطيري', 'phone' => '0502200109', 'health' => 'سليم', 'transport' => 'نقل خاص'],
        ];

        $seededStudents = [];
        foreach ($studentsData as $s) {
            $seededStudents[] = Student::updateOrCreate(
                ['school_id' => $schoolId, 'national_id' => $s['nid']],
                [
                    'name' => $s['name'],
                    'nationality' => 'سعودي',
                    'birth_date' => '2018-05-12',
                    'academic_year' => '1448هـ',
                    'grade' => $s['grade'],
                    'classroom' => $s['classroom'],
                    'guardian_name' => $s['guardian'],
                    'guardian_relation' => 'الأب',
                    'parent_phone' => $s['phone'],
                    'emergency_phone' => $s['phone'],
                    'health_status' => $s['health'],
                    'transport_type' => $s['transport'],
                    'address' => 'الرياض - حي الملقا',
                ]
            );
        }

        // 6. Classrooms (3)
        $classroomsMap = [];
        foreach ([
            ['name' => 'أول / أ', 'grade' => 'الصف الأول الابتدائي'],
            ['name' => 'أول / ب', 'grade' => 'الصف الأول الابتدائي'],
            ['name' => 'ثاني / أ', 'grade' => 'الصف الثاني الابتدائي'],
        ] as $c) {
            $classroomsMap[$c['name']] = SchoolClassroom::firstOrCreate(
                ['school_id' => $schoolId, 'name' => $c['name']],
                ['grade' => $c['grade'], 'periods_per_day' => 7, 'is_active' => true]
            );
        }

        // 7. Conflict-free sample Timetable Entries (Sunday=0 .. Tuesday=2, periods 1..4)
        $schedule = [
            // Sunday (0)
            ['class' => 'أول / أ', 'day' => 0, 'period' => 1, 't' => 'math', 'subject' => 'الرياضيات'],
            ['class' => 'أول / أ', 'day' => 0, 'period' => 2, 't' => 'arabic', 'subject' => 'لغتي'],
            ['class' => 'أول / أ', 'day' => 0, 'period' => 3, 't' => 'science', 'subject' => 'العلوم'],
            ['class' => 'أول / أ', 'day' => 0, 'period' => 4, 't' => 'islamic', 'subject' => 'الدراسات الإسلامية'],

            ['class' => 'أول / ب', 'day' => 0, 'period' => 1, 't' => 'arabic', 'subject' => 'لغتي'],
            ['class' => 'أول / ب', 'day' => 0, 'period' => 2, 't' => 'math', 'subject' => 'الرياضيات'],
            ['class' => 'أول / ب', 'day' => 0, 'period' => 3, 't' => 'english', 'subject' => 'اللغة الإنجليزية'],

            ['class' => 'ثاني / أ', 'day' => 0, 'period' => 1, 't' => 'science', 'subject' => 'العلوم'],
            ['class' => 'ثاني / أ', 'day' => 0, 'period' => 2, 't' => 'islamic', 'subject' => 'الدراسات الإسلامية'],
            ['class' => 'ثاني / أ', 'day' => 0, 'period' => 3, 't' => 'cs', 'subject' => 'المهارات الرقمية', 'room' => 'معمل الحاسب'],

            // Monday (1)
            ['class' => 'أول / أ', 'day' => 1, 'period' => 1, 't' => 'islamic', 'subject' => 'الدراسات الإسلامية'],
            ['class' => 'أول / أ', 'day' => 1, 'period' => 2, 't' => 'math', 'subject' => 'الرياضيات'],
            ['class' => 'أول / أ', 'day' => 1, 'period' => 3, 't' => 'english', 'subject' => 'اللغة الإنجليزية'],

            ['class' => 'أول / ب', 'day' => 1, 'period' => 1, 't' => 'math', 'subject' => 'الرياضيات'],
            ['class' => 'أول / ب', 'day' => 1, 'period' => 2, 't' => 'science', 'subject' => 'العلوم'],
            ['class' => 'أول / ب', 'day' => 1, 'period' => 3, 't' => 'arabic', 'subject' => 'لغتي'],

            ['class' => 'ثاني / أ', 'day' => 1, 'period' => 1, 't' => 'arabic', 'subject' => 'لغتي'],
            ['class' => 'ثاني / أ', 'day' => 1, 'period' => 2, 't' => 'english', 'subject' => 'اللغة الإنجليزية'],
            ['class' => 'ثاني / أ', 'day' => 1, 'period' => 3, 't' => 'math', 'subject' => 'الرياضيات'],

            // Tuesday (2)
            ['class' => 'أول / أ', 'day' => 2, 'period' => 1, 't' => 'cs', 'subject' => 'المهارات الرقمية', 'room' => 'معمل الحاسب'],
            ['class' => 'أول / أ', 'day' => 2, 'period' => 2, 't' => 'arabic', 'subject' => 'لغتي'],
            ['class' => 'أول / ب', 'day' => 2, 'period' => 1, 't' => 'islamic', 'subject' => 'الدراسات الإسلامية'],
            ['class' => 'ثاني / أ', 'day' => 2, 'period' => 1, 't' => 'math', 'subject' => 'الرياضيات'],
        ];

        foreach ($schedule as $row) {
            $classroom = $classroomsMap[$row['class']];
            $teacher = $teacherUsers[$row['t']];

            TimetableEntry::updateOrCreate(
                [
                    'school_id' => $schoolId,
                    'classroom_id' => $classroom->id,
                    'day_of_week' => $row['day'],
                    'period_number' => $row['period'],
                ],
                [
                    'teacher_user_id' => $teacher->id,
                    'subject' => $row['subject'],
                    'room' => $row['room'] ?? null,
                ]
            );
        }

        // 8. Sample Ihsan Campaign + 2 Donations
        $campaign = IhsanCampaign::firstOrCreate(
            ['school_id' => $schoolId, 'title' => 'حملة كسوة الشتاء للطلاب المستحقين'],
            [
                'description' => 'مبادرة تكافل مدرسية لتوفير كسوة الشتاء والمستلزمات المدرسية.',
                'target_amount' => 5000,
                'status' => IhsanCampaignStatus::ACTIVE->value,
                'starts_at' => now()->subDays(3)->toDateString(),
                'ends_at' => now()->addDays(25)->toDateString(),
                'public_token' => Str::random(24),
                'created_by' => $principal?->id,
            ]
        );

        if ($campaign->donations()->count() === 0 && count($seededStudents) >= 2) {
            IhsanDonation::create([
                'school_id' => $schoolId,
                'campaign_id' => $campaign->id,
                'student_id' => $seededStudents[0]->id,
                'donor_name' => $seededStudents[0]->name,
                'amount' => 150,
                'payment_method' => IhsanPaymentMethod::CASH->value,
                'is_anonymous' => false,
                'receipt_number' => 'IHS-'.now()->format('Y').'-0001',
                'recorded_by' => $principal?->id,
            ]);
            IhsanDonation::create([
                'school_id' => $schoolId,
                'campaign_id' => $campaign->id,
                'student_id' => $seededStudents[3]->id,
                'donor_name' => $seededStudents[3]->name,
                'amount' => 250,
                'payment_method' => IhsanPaymentMethod::TRANSFER->value,
                'is_anonymous' => false,
                'receipt_number' => 'IHS-'.now()->format('Y').'-0002',
                'recorded_by' => $principal?->id,
            ]);
        }
    }
}
