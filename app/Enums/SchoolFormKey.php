<?php

namespace App\Enums;

enum SchoolFormKey: string
{
    // التعليم والتعلم — الجدول المدرسي وحصص الانتظار
    case FORM_03_OPERATIONAL_READINESS = 'form_03_operational_readiness';
    case FORM_25_TIMETABLE_QUOTAS = 'form_25_timetable_quotas';
    case FORM_38_WEEKLY_WAITING_SCHEDULE = 'form_38_weekly_waiting_schedule';

    // التعليم والتعلم — متابعة الخطط الدراسية والمناهج
    case FORM_11_ASSISTANT_TEACHER_SUPPORT = 'form_11_assistant_teacher_support';
    case FORM_13_SCIENCE_LAB_EXPERIMENT = 'form_13_science_lab_experiment';
    case FORM_14_LEARNING_RESOURCES_BOOKING = 'form_14_learning_resources_booking';

    // التعليم والتعلم — الاختبارات والتحصيل الدراسي والخطط العلاجية
    case FORM_07_LEARNING_OUTCOMES = 'form_07_learning_outcomes';
    case FORM_08_GIFTED_ENRICHMENT = 'form_08_gifted_enrichment';
    case FORM_09_IEP_LEARNING_DIFFICULTIES = 'form_09_iep_learning_difficulties';
    case FORM_10_IEP_DISABILITIES = 'form_10_iep_disabilities';
    case FORM_26_EXAMS_CONTROL_COMMITTEE = 'form_26_exams_control_committee';
    case FORM_35_EXAM_RESULTS_ANALYSIS = 'form_35_exam_results_analysis';

    // الموارد البشرية — تقويم الأداء الوظيفي والزيارات الصفية
    case FORM_01_OPERATIONAL_PERFORMANCE = 'form_01_operational_performance';
    case FORM_02_CLASSROOM_VISIT = 'form_02_classroom_visit';
    case FORM_51_SUPERVISORS_VISITS = 'form_51_supervisors_visits';
    case FORM_57_COORDINATOR_SUPERVISOR_VISIT = 'form_57_coordinator_supervisor_visit';
    case FORM_58_ADMIN_SUPERVISOR_VISIT = 'form_58_admin_supervisor_visit';

    // الموارد البشرية — الاحتياجات التدريبية ومجتمعات التعلم
    case FORM_42_FIELD_FOLLOWUP_PLAN = 'form_42_field_followup_plan';
    case FORM_47_PROFESSIONAL_DEV_PLC = 'form_47_professional_dev_plc';

    // الموارد البشرية — التشكيلات وشؤون الموظفين
    case FORM_15_CORRESPONDENCE_LOG = 'form_15_correspondence_log';
    case FORM_34_STAFFING_DEFICIT_SURPLUS = 'form_34_staffing_deficit_surplus';
    case FORM_37_CONFIDENTIAL_ACCOUNTABILITY = 'form_37_confidential_accountability';
    case FORM_41_OFFICIAL_LETTER_DRAFT = 'form_41_official_letter_draft';
    case FORM_54_COMMENCEMENT_CLEARANCE = 'form_54_commencement_clearance';

    // الشؤون المالية والمرافق — الميزانية التشغيلية وأوجه الصرف
    case FORM_18_SCHOOL_FUND_BUDGET = 'form_18_school_fund_budget';
    case FORM_22_CUSTODY_HANDOVER = 'form_22_custody_handover';
    case FORM_50_ANNUAL_INVENTORY = 'form_50_annual_inventory';
    case FORM_55_WAREHOUSE_NEEDS_RETURNS = 'form_55_warehouse_needs_returns';

    // الشؤون المالية والمرافق — الصيانة وجاهزية المبنى المدرسي
    case FORM_21_DAILY_DUTY_BOOKS = 'form_21_daily_duty_books';
    case FORM_33_DAILY_SUPERVISION_LOG = 'form_33_daily_supervision_log';
    case FORM_48_PREVENTIVE_MAINTENANCE = 'form_48_preventive_maintenance';
    case FORM_52_SCHOOL_READINESS_REPORT = 'form_52_school_readiness_report';

    // الشؤون المالية والمرافق — الأمن والسلامة وخطط الطوارئ
    case FORM_19_SAFETY_EVACUATION = 'form_19_safety_evacuation';
    case FORM_28_SCHOOL_BUS_DISMISSAL = 'form_28_school_bus_dismissal';
    case FORM_46_VISITORS_LOG = 'form_46_visitors_log';
    case FORM_56_EMERGENCY_INCIDENT_REPORT = 'form_56_emergency_incident_report';

    // الشؤون المالية والمرافق — المقصف المدرسي
    case FORM_27_CANTEEN_NUTRITION = 'form_27_canteen_nutrition';

    // شؤون الطلاب — السلوك والمواظبة والانضباط المدرسي
    case FORM_04_BEHAVIOR_ATTENDANCE = 'form_04_behavior_attendance';
    case FORM_31_VIOLATIONS_DISCIPLINE = 'form_31_violations_discipline';
    case FORM_32_GUIDANCE_PROTECTION = 'form_32_guidance_protection';
    case FORM_44_EARLY_DISMISSAL_LOG = 'form_44_early_dismissal_log';
    case FORM_45_DAILY_ABSENCE_TARDINESS = 'form_45_daily_absence_tardiness';
    case FORM_53_NAFIS_DISCIPLINE_REPORT = 'form_53_nafis_discipline_report';

    // شؤون الطلاب — التوجيه والرعاية الصحية والإنسانية
    case FORM_05_CASE_STUDY_INTERVENTION = 'form_05_case_study_intervention';
    case FORM_12_EMERGENCY_HEALTH_REFERRAL = 'form_12_emergency_health_referral';
    case FORM_30_NOOR_MADRASATI_DATA = 'form_30_noor_madrasati_data';
    case FORM_39_QR_ACCOUNTS_HANDOVER = 'form_39_qr_accounts_handover';
    case FORM_59B_LOW_INCOME_HUMANITARIAN = 'form_59b_low_income_humanitarian';
    case FORM_60_CRITICAL_FAMILY_CASES = 'form_60_critical_family_cases';

    // شؤون الطلاب — الأنشطة غير الصفية
    case FORM_06_ACTIVITY_PLAN_EVAL = 'form_06_activity_plan_eval';
    case FORM_29_EXTRACURRICULAR_TRIPS = 'form_29_extracurricular_trips';
    case FORM_36_VOLUNTEERING_INITIATIVES = 'form_36_volunteering_initiatives';
    case FORM_43_MORNING_BROADCAST_EVENTS = 'form_43_morning_broadcast_events';
    case FORM_49_AWARDS_EXCELLENCE = 'form_49_awards_excellence';

    // شؤون الطلاب — شراكة أولياء الأمور والمجتمع المحلي
    case FORM_20_COMMUNITY_PARTNERSHIP = 'form_20_community_partnership';
    case FORM_59A_PARENT_CONSENTS = 'form_59a_parent_consents';

    // التخطيط والحوكمة — محاضر الاجتماعات والتقويم الذاتي
    case FORM_16_COUNCIL_MEETING_MINUTES = 'form_16_council_meeting_minutes';
    case FORM_17_SELF_EVALUATION_INDICATORS = 'form_17_self_evaluation_indicators';
    case FORM_23_SWOT_ANALYSIS = 'form_23_swot_analysis';
    case FORM_24_OPERATIONAL_PLAN_MATRIX = 'form_24_operational_plan_matrix';
    case FORM_40_GUIDANCE_MEETING_MINUTES = 'form_40_guidance_meeting_minutes';

    // نماذج وكيل المدرسة التشغيلية (منظومة وكلاء المدرسة)
    case VP_08_OPEN_EXAM_ENVELOPES = 'vp_08_open_exam_envelopes';
    case VP_09_EXAM_DAILY_ABSENCE = 'vp_09_exam_daily_absence';
    case VP_10_ANSWER_SHEETS_HANDOVER = 'vp_10_answer_sheets_handover';
    case VP_11_CONTROL_ROOM_HANDOVER = 'vp_11_control_room_handover';
    case VP_12_GRADE_MODIFICATION = 'vp_12_grade_modification';
    case VP_13_PLACEMENT_TEST = 'vp_13_placement_test';
    case VP_17_REFUSAL_TO_SIGN = 'vp_17_refusal_to_sign';
    case VP_18_ADMIN_SUMMONS = 'vp_18_admin_summons';
    case VP_19_VP_HANDOVER = 'vp_19_vp_handover';
    case VP_22_EDUCATION_DEPT_REFERRAL = 'vp_22_education_dept_referral';
    case VP_27_POSITIVE_BEHAVIOR = 'vp_27_positive_behavior';

    // نماذج الموجّه الطلابي المتخصصة (التوجيه والإرشاد الطلابي)
    case CN_01_COUNSELING_SESSIONS_LOG = 'cn_01_counseling_sessions_log';
    case CN_02_BEHAVIOR_MODIFICATION_PLAN = 'cn_02_behavior_modification_plan';
    case CN_03_PARENT_MEETING_SUMMONS = 'cn_03_parent_meeting_summons';
    case CN_04_GUIDANCE_PROGRAMS_PLAN = 'cn_04_guidance_programs_plan';
    case CN_05_GUIDANCE_TERM_REPORT = 'cn_05_guidance_term_report';

    // نماذج المساعد الإداري / السكرتير (حقيبة المساعد الإداري)
    case AS_01_STAFF_PERMISSION = 'as_01_staff_permission';
    case AS_02_LEAVE_REQUEST = 'as_02_leave_request';
    case AS_03_MONTHLY_ABSENCE_REPORT = 'as_03_monthly_absence_report';
    case AS_04_EXTRA_TASKS_ASSIGNMENT = 'as_04_extra_tasks_assignment';
    case AS_05_STUDENT_ADMISSION = 'as_05_student_admission';
    case AS_06_DROPOUT_STUDENTS_LOG = 'as_06_dropout_students_log';
    case AS_07_STUDENT_FILE_HANDOVER = 'as_07_student_file_handover';
    case AS_08_ELECTRONIC_CORRESPONDENCE = 'as_08_electronic_correspondence';
    case AS_09_CIRCULARS_DISTRIBUTION_LOG = 'as_09_circulars_distribution_log';
    case AS_10_CIRCULAR_ACKNOWLEDGEMENT = 'as_10_circular_acknowledgement';
    case AS_11_INTERNAL_DECISIONS_ARCHIVE = 'as_11_internal_decisions_archive';
    // نماذج حقيبة الصحة المدرسية المعتمدة (الدليل الإجرائي للموجه الصحي — 16 نموذجاً)
    case SH_MT100_HEALTH_COUNSELOR_PLAN = 'sh_mt100_health_counselor_plan';
    case SH_MT101_PROGRAMS_TIMELINE = 'sh_mt101_programs_timeline';
    case SH_MT102_HEALTH_COMMITTEE_FORMATION = 'sh_mt102_health_committee_formation';
    case SH_MT103_COMMITTEE_MEETINGS_TIMELINE = 'sh_mt103_committee_meetings_timeline';
    case SH_MT104_COMMITTEE_MEETING_MINUTES = 'sh_mt104_committee_meeting_minutes';
    case SH_MT105_CLINIC_STANDARDS_EVAL = 'sh_mt105_clinic_standards_eval';
    case SH_MT106_ENV_INSPECTION_TIMELINE = 'sh_mt106_env_inspection_timeline';
    case SH_MT107_ENV_INSPECTION_FORM = 'sh_mt107_env_inspection_form';
    case SH_MT109_CHRONIC_DAILY_FOLLOWUP = 'sh_mt109_chronic_daily_followup';
    case SH_MT110_ANNUAL_HEALTH_REPORT = 'sh_mt110_annual_health_report';
    case SH_MS100_CLINIC_REGISTRY = 'sh_ms100_clinic_registry';
    case SH_MS101_HEALTH_CENTER_REFERRALS = 'sh_ms101_health_center_referrals';
    case SH_MS102_CHRONIC_CASES_REGISTRY = 'sh_ms102_chronic_cases_registry';
    case SH_MS103_INFECTIOUS_CASES_REGISTRY = 'sh_ms103_infectious_cases_registry';
    case SH_MS104_INCOMING_HEALTH_CORRESPONDENCE = 'sh_ms104_incoming_health_correspondence';
    case SH_MN108_UNHEALTHY_HABITS_FOLLOWUP = 'sh_mn108_unhealthy_habits_followup';

    public function code(): string
    {
        return match ($this) {
            self::FORM_01_OPERATIONAL_PERFORMANCE => '01',
            self::FORM_02_CLASSROOM_VISIT => '02',
            self::FORM_03_OPERATIONAL_READINESS => '03',
            self::FORM_04_BEHAVIOR_ATTENDANCE => '04',
            self::FORM_05_CASE_STUDY_INTERVENTION => '05',
            self::FORM_06_ACTIVITY_PLAN_EVAL => '06',
            self::FORM_07_LEARNING_OUTCOMES => '07',
            self::FORM_08_GIFTED_ENRICHMENT => '08',
            self::FORM_09_IEP_LEARNING_DIFFICULTIES => '09',
            self::FORM_10_IEP_DISABILITIES => '10',
            self::FORM_11_ASSISTANT_TEACHER_SUPPORT => '11',
            self::FORM_12_EMERGENCY_HEALTH_REFERRAL => '12',
            self::FORM_13_SCIENCE_LAB_EXPERIMENT => '13',
            self::FORM_14_LEARNING_RESOURCES_BOOKING => '14',
            self::FORM_15_CORRESPONDENCE_LOG => '15',
            self::FORM_16_COUNCIL_MEETING_MINUTES => '16',
            self::FORM_17_SELF_EVALUATION_INDICATORS => '17',
            self::FORM_18_SCHOOL_FUND_BUDGET => '18',
            self::FORM_19_SAFETY_EVACUATION => '19',
            self::FORM_20_COMMUNITY_PARTNERSHIP => '20',
            self::FORM_21_DAILY_DUTY_BOOKS => '21',
            self::FORM_22_CUSTODY_HANDOVER => '22',
            self::FORM_23_SWOT_ANALYSIS => '23',
            self::FORM_24_OPERATIONAL_PLAN_MATRIX => '24',
            self::FORM_25_TIMETABLE_QUOTAS => '25',
            self::FORM_26_EXAMS_CONTROL_COMMITTEE => '26',
            self::FORM_27_CANTEEN_NUTRITION => '27',
            self::FORM_28_SCHOOL_BUS_DISMISSAL => '28',
            self::FORM_29_EXTRACURRICULAR_TRIPS => '29',
            self::FORM_30_NOOR_MADRASATI_DATA => '30',
            self::FORM_31_VIOLATIONS_DISCIPLINE => '31',
            self::FORM_32_GUIDANCE_PROTECTION => '32',
            self::FORM_33_DAILY_SUPERVISION_LOG => '33',
            self::FORM_34_STAFFING_DEFICIT_SURPLUS => '34',
            self::FORM_35_EXAM_RESULTS_ANALYSIS => '35',
            self::FORM_36_VOLUNTEERING_INITIATIVES => '36',
            self::FORM_37_CONFIDENTIAL_ACCOUNTABILITY => '37',
            self::FORM_38_WEEKLY_WAITING_SCHEDULE => '38',
            self::FORM_39_QR_ACCOUNTS_HANDOVER => '39',
            self::FORM_40_GUIDANCE_MEETING_MINUTES => '40',
            self::FORM_41_OFFICIAL_LETTER_DRAFT => '41',
            self::FORM_42_FIELD_FOLLOWUP_PLAN => '42',
            self::FORM_43_MORNING_BROADCAST_EVENTS => '43',
            self::FORM_44_EARLY_DISMISSAL_LOG => '44',
            self::FORM_45_DAILY_ABSENCE_TARDINESS => '45',
            self::FORM_46_VISITORS_LOG => '46',
            self::FORM_47_PROFESSIONAL_DEV_PLC => '47',
            self::FORM_48_PREVENTIVE_MAINTENANCE => '48',
            self::FORM_49_AWARDS_EXCELLENCE => '49',
            self::FORM_50_ANNUAL_INVENTORY => '50',
            self::FORM_51_SUPERVISORS_VISITS => '51',
            self::FORM_52_SCHOOL_READINESS_REPORT => '52',
            self::FORM_53_NAFIS_DISCIPLINE_REPORT => '53',
            self::FORM_54_COMMENCEMENT_CLEARANCE => '54',
            self::FORM_55_WAREHOUSE_NEEDS_RETURNS => '55',
            self::FORM_56_EMERGENCY_INCIDENT_REPORT => '56',
            self::FORM_57_COORDINATOR_SUPERVISOR_VISIT => '57',
            self::FORM_58_ADMIN_SUPERVISOR_VISIT => '58',
            self::FORM_59A_PARENT_CONSENTS => '59-أ',
            self::FORM_59B_LOW_INCOME_HUMANITARIAN => '59-ب',
            self::FORM_60_CRITICAL_FAMILY_CASES => '60',
            self::VP_08_OPEN_EXAM_ENVELOPES => 'VP-08',
            self::VP_09_EXAM_DAILY_ABSENCE => 'VP-09',
            self::VP_10_ANSWER_SHEETS_HANDOVER => 'VP-10',
            self::VP_11_CONTROL_ROOM_HANDOVER => 'VP-11',
            self::VP_12_GRADE_MODIFICATION => 'VP-12',
            self::VP_13_PLACEMENT_TEST => 'VP-13',
            self::VP_17_REFUSAL_TO_SIGN => 'VP-17',
            self::VP_18_ADMIN_SUMMONS => 'VP-18',
            self::VP_19_VP_HANDOVER => 'VP-19',
            self::VP_22_EDUCATION_DEPT_REFERRAL => 'VP-22',
            self::VP_27_POSITIVE_BEHAVIOR => 'VP-27',
            self::CN_01_COUNSELING_SESSIONS_LOG => 'CN-01',
            self::CN_02_BEHAVIOR_MODIFICATION_PLAN => 'CN-02',
            self::CN_03_PARENT_MEETING_SUMMONS => 'CN-03',
            self::CN_04_GUIDANCE_PROGRAMS_PLAN => 'CN-04',
            self::CN_05_GUIDANCE_TERM_REPORT => 'CN-05',
            self::AS_01_STAFF_PERMISSION => 'AS-01',
            self::AS_02_LEAVE_REQUEST => 'AS-02',
            self::AS_03_MONTHLY_ABSENCE_REPORT => 'AS-03',
            self::AS_04_EXTRA_TASKS_ASSIGNMENT => 'AS-04',
            self::AS_05_STUDENT_ADMISSION => 'AS-05',
            self::AS_06_DROPOUT_STUDENTS_LOG => 'AS-06',
            self::AS_07_STUDENT_FILE_HANDOVER => 'AS-07',
            self::AS_08_ELECTRONIC_CORRESPONDENCE => 'AS-08',
            self::AS_09_CIRCULARS_DISTRIBUTION_LOG => 'AS-09',
            self::AS_10_CIRCULAR_ACKNOWLEDGEMENT => 'AS-10',
            self::AS_11_INTERNAL_DECISIONS_ARCHIVE => 'AS-11',
            self::SH_MT100_HEALTH_COUNSELOR_PLAN => 'م ت 100',
            self::SH_MT101_PROGRAMS_TIMELINE => 'م ت 101',
            self::SH_MT102_HEALTH_COMMITTEE_FORMATION => 'م ت 102',
            self::SH_MT103_COMMITTEE_MEETINGS_TIMELINE => 'م ت 103',
            self::SH_MT104_COMMITTEE_MEETING_MINUTES => 'م ت 104',
            self::SH_MT105_CLINIC_STANDARDS_EVAL => 'م ت 105',
            self::SH_MT106_ENV_INSPECTION_TIMELINE => 'م ت 106',
            self::SH_MT107_ENV_INSPECTION_FORM => 'م ت 107',
            self::SH_MT109_CHRONIC_DAILY_FOLLOWUP => 'م ت 109',
            self::SH_MT110_ANNUAL_HEALTH_REPORT => 'م ت 110',
            self::SH_MS100_CLINIC_REGISTRY => 'م س 100',
            self::SH_MS101_HEALTH_CENTER_REFERRALS => 'م س 101',
            self::SH_MS102_CHRONIC_CASES_REGISTRY => 'م س 102',
            self::SH_MS103_INFECTIOUS_CASES_REGISTRY => 'م س 103',
            self::SH_MS104_INCOMING_HEALTH_CORRESPONDENCE => 'م س 104',
            self::SH_MN108_UNHEALTHY_HABITS_FOLLOWUP => 'م ن 108',
        };
    }

    public function department(): SchoolFormDepartment
    {
        return match ($this) {
            self::FORM_03_OPERATIONAL_READINESS,
            self::FORM_25_TIMETABLE_QUOTAS,
            self::FORM_38_WEEKLY_WAITING_SCHEDULE,
            self::FORM_11_ASSISTANT_TEACHER_SUPPORT,
            self::FORM_13_SCIENCE_LAB_EXPERIMENT,
            self::FORM_14_LEARNING_RESOURCES_BOOKING,
            self::FORM_07_LEARNING_OUTCOMES,
            self::FORM_08_GIFTED_ENRICHMENT,
            self::FORM_09_IEP_LEARNING_DIFFICULTIES,
            self::FORM_10_IEP_DISABILITIES,
            self::FORM_26_EXAMS_CONTROL_COMMITTEE,
            self::FORM_35_EXAM_RESULTS_ANALYSIS,
            self::VP_08_OPEN_EXAM_ENVELOPES,
            self::VP_09_EXAM_DAILY_ABSENCE,
            self::VP_10_ANSWER_SHEETS_HANDOVER,
            self::VP_11_CONTROL_ROOM_HANDOVER,
            self::VP_12_GRADE_MODIFICATION,
            self::VP_13_PLACEMENT_TEST => SchoolFormDepartment::TEACHING_LEARNING,

            self::FORM_01_OPERATIONAL_PERFORMANCE,
            self::FORM_02_CLASSROOM_VISIT,
            self::FORM_51_SUPERVISORS_VISITS,
            self::FORM_57_COORDINATOR_SUPERVISOR_VISIT,
            self::FORM_58_ADMIN_SUPERVISOR_VISIT,
            self::FORM_42_FIELD_FOLLOWUP_PLAN,
            self::FORM_47_PROFESSIONAL_DEV_PLC,
            self::FORM_15_CORRESPONDENCE_LOG,
            self::FORM_34_STAFFING_DEFICIT_SURPLUS,
            self::FORM_37_CONFIDENTIAL_ACCOUNTABILITY,
            self::FORM_41_OFFICIAL_LETTER_DRAFT,
            self::FORM_54_COMMENCEMENT_CLEARANCE,
            self::VP_17_REFUSAL_TO_SIGN,
            self::VP_18_ADMIN_SUMMONS,
            self::VP_19_VP_HANDOVER,
            self::VP_22_EDUCATION_DEPT_REFERRAL,
            self::AS_01_STAFF_PERMISSION,
            self::AS_02_LEAVE_REQUEST,
            self::AS_03_MONTHLY_ABSENCE_REPORT,
            self::AS_04_EXTRA_TASKS_ASSIGNMENT,
            self::AS_08_ELECTRONIC_CORRESPONDENCE,
            self::AS_09_CIRCULARS_DISTRIBUTION_LOG,
            self::AS_10_CIRCULAR_ACKNOWLEDGEMENT,
            self::AS_11_INTERNAL_DECISIONS_ARCHIVE => SchoolFormDepartment::HUMAN_RESOURCES,

            self::FORM_18_SCHOOL_FUND_BUDGET,
            self::FORM_22_CUSTODY_HANDOVER,
            self::FORM_50_ANNUAL_INVENTORY,
            self::FORM_55_WAREHOUSE_NEEDS_RETURNS,
            self::FORM_21_DAILY_DUTY_BOOKS,
            self::FORM_33_DAILY_SUPERVISION_LOG,
            self::FORM_48_PREVENTIVE_MAINTENANCE,
            self::FORM_52_SCHOOL_READINESS_REPORT,
            self::FORM_19_SAFETY_EVACUATION,
            self::FORM_28_SCHOOL_BUS_DISMISSAL,
            self::FORM_46_VISITORS_LOG,
            self::FORM_56_EMERGENCY_INCIDENT_REPORT,
            self::FORM_27_CANTEEN_NUTRITION => SchoolFormDepartment::FINANCE_FACILITIES,

            self::FORM_04_BEHAVIOR_ATTENDANCE,
            self::FORM_31_VIOLATIONS_DISCIPLINE,
            self::FORM_32_GUIDANCE_PROTECTION,
            self::FORM_44_EARLY_DISMISSAL_LOG,
            self::FORM_45_DAILY_ABSENCE_TARDINESS,
            self::FORM_53_NAFIS_DISCIPLINE_REPORT,
            self::FORM_05_CASE_STUDY_INTERVENTION,
            self::FORM_12_EMERGENCY_HEALTH_REFERRAL,
            self::FORM_30_NOOR_MADRASATI_DATA,
            self::FORM_39_QR_ACCOUNTS_HANDOVER,
            self::FORM_59B_LOW_INCOME_HUMANITARIAN,
            self::FORM_60_CRITICAL_FAMILY_CASES,
            self::FORM_06_ACTIVITY_PLAN_EVAL,
            self::FORM_29_EXTRACURRICULAR_TRIPS,
            self::FORM_36_VOLUNTEERING_INITIATIVES,
            self::FORM_43_MORNING_BROADCAST_EVENTS,
            self::FORM_49_AWARDS_EXCELLENCE,
            self::FORM_20_COMMUNITY_PARTNERSHIP,
            self::FORM_59A_PARENT_CONSENTS,
            self::VP_27_POSITIVE_BEHAVIOR,
            self::CN_01_COUNSELING_SESSIONS_LOG,
            self::CN_02_BEHAVIOR_MODIFICATION_PLAN,
            self::CN_03_PARENT_MEETING_SUMMONS,
            self::CN_04_GUIDANCE_PROGRAMS_PLAN,
            self::CN_05_GUIDANCE_TERM_REPORT,
            self::AS_05_STUDENT_ADMISSION,
            self::AS_06_DROPOUT_STUDENTS_LOG,
            self::AS_07_STUDENT_FILE_HANDOVER,
            self::SH_MT100_HEALTH_COUNSELOR_PLAN,
            self::SH_MT101_PROGRAMS_TIMELINE,
            self::SH_MT102_HEALTH_COMMITTEE_FORMATION,
            self::SH_MT103_COMMITTEE_MEETINGS_TIMELINE,
            self::SH_MT104_COMMITTEE_MEETING_MINUTES,
            self::SH_MT105_CLINIC_STANDARDS_EVAL,
            self::SH_MT106_ENV_INSPECTION_TIMELINE,
            self::SH_MT107_ENV_INSPECTION_FORM,
            self::SH_MT109_CHRONIC_DAILY_FOLLOWUP,
            self::SH_MT110_ANNUAL_HEALTH_REPORT,
            self::SH_MS100_CLINIC_REGISTRY,
            self::SH_MS101_HEALTH_CENTER_REFERRALS,
            self::SH_MS102_CHRONIC_CASES_REGISTRY,
            self::SH_MS103_INFECTIOUS_CASES_REGISTRY,
            self::SH_MS104_INCOMING_HEALTH_CORRESPONDENCE,
            self::SH_MN108_UNHEALTHY_HABITS_FOLLOWUP => SchoolFormDepartment::STUDENT_AFFAIRS,

            self::FORM_16_COUNCIL_MEETING_MINUTES,
            self::FORM_17_SELF_EVALUATION_INDICATORS,
            self::FORM_23_SWOT_ANALYSIS,
            self::FORM_24_OPERATIONAL_PLAN_MATRIX,
            self::FORM_40_GUIDANCE_MEETING_MINUTES => SchoolFormDepartment::PLANNING_GOVERNANCE,
        };
    }

    public function section(): string
    {
        return match ($this) {
            self::FORM_03_OPERATIONAL_READINESS,
            self::FORM_25_TIMETABLE_QUOTAS,
            self::FORM_38_WEEKLY_WAITING_SCHEDULE => 'timetable-waiting',

            self::FORM_11_ASSISTANT_TEACHER_SUPPORT,
            self::FORM_13_SCIENCE_LAB_EXPERIMENT,
            self::FORM_14_LEARNING_RESOURCES_BOOKING => 'curriculum-resources',

            self::FORM_07_LEARNING_OUTCOMES,
            self::FORM_08_GIFTED_ENRICHMENT,
            self::FORM_09_IEP_LEARNING_DIFFICULTIES,
            self::FORM_10_IEP_DISABILITIES,
            self::FORM_26_EXAMS_CONTROL_COMMITTEE,
            self::FORM_35_EXAM_RESULTS_ANALYSIS,
            self::VP_08_OPEN_EXAM_ENVELOPES,
            self::VP_09_EXAM_DAILY_ABSENCE,
            self::VP_10_ANSWER_SHEETS_HANDOVER,
            self::VP_11_CONTROL_ROOM_HANDOVER,
            self::VP_12_GRADE_MODIFICATION,
            self::VP_13_PLACEMENT_TEST => 'achievement-exams',

            self::FORM_01_OPERATIONAL_PERFORMANCE,
            self::FORM_02_CLASSROOM_VISIT,
            self::FORM_51_SUPERVISORS_VISITS,
            self::FORM_57_COORDINATOR_SUPERVISOR_VISIT,
            self::FORM_58_ADMIN_SUPERVISOR_VISIT => 'performance-visits',

            self::FORM_42_FIELD_FOLLOWUP_PLAN,
            self::FORM_47_PROFESSIONAL_DEV_PLC => 'training-plc',

            self::FORM_15_CORRESPONDENCE_LOG,
            self::FORM_34_STAFFING_DEFICIT_SURPLUS,
            self::FORM_37_CONFIDENTIAL_ACCOUNTABILITY,
            self::FORM_41_OFFICIAL_LETTER_DRAFT,
            self::FORM_54_COMMENCEMENT_CLEARANCE,
            self::VP_17_REFUSAL_TO_SIGN,
            self::VP_18_ADMIN_SUMMONS,
            self::VP_19_VP_HANDOVER,
            self::VP_22_EDUCATION_DEPT_REFERRAL,
            self::AS_01_STAFF_PERMISSION,
            self::AS_02_LEAVE_REQUEST,
            self::AS_03_MONTHLY_ABSENCE_REPORT,
            self::AS_04_EXTRA_TASKS_ASSIGNMENT,
            self::AS_08_ELECTRONIC_CORRESPONDENCE,
            self::AS_09_CIRCULARS_DISTRIBUTION_LOG,
            self::AS_10_CIRCULAR_ACKNOWLEDGEMENT,
            self::AS_11_INTERNAL_DECISIONS_ARCHIVE => 'staff-affairs',

            self::FORM_18_SCHOOL_FUND_BUDGET,
            self::FORM_22_CUSTODY_HANDOVER,
            self::FORM_50_ANNUAL_INVENTORY,
            self::FORM_55_WAREHOUSE_NEEDS_RETURNS => 'budget-custody',

            self::FORM_21_DAILY_DUTY_BOOKS,
            self::FORM_33_DAILY_SUPERVISION_LOG,
            self::FORM_48_PREVENTIVE_MAINTENANCE,
            self::FORM_52_SCHOOL_READINESS_REPORT => 'building-maintenance',

            self::FORM_19_SAFETY_EVACUATION,
            self::FORM_28_SCHOOL_BUS_DISMISSAL,
            self::FORM_46_VISITORS_LOG,
            self::FORM_56_EMERGENCY_INCIDENT_REPORT => 'safety-emergency',

            self::FORM_27_CANTEEN_NUTRITION => 'canteen',

            self::FORM_04_BEHAVIOR_ATTENDANCE,
            self::FORM_31_VIOLATIONS_DISCIPLINE,
            self::FORM_32_GUIDANCE_PROTECTION,
            self::FORM_44_EARLY_DISMISSAL_LOG,
            self::FORM_45_DAILY_ABSENCE_TARDINESS,
            self::FORM_53_NAFIS_DISCIPLINE_REPORT => 'behavior-attendance',

            self::FORM_05_CASE_STUDY_INTERVENTION,
            self::FORM_12_EMERGENCY_HEALTH_REFERRAL,
            self::FORM_30_NOOR_MADRASATI_DATA,
            self::FORM_39_QR_ACCOUNTS_HANDOVER,
            self::FORM_59B_LOW_INCOME_HUMANITARIAN,
            self::FORM_60_CRITICAL_FAMILY_CASES,
            self::CN_01_COUNSELING_SESSIONS_LOG,
            self::CN_02_BEHAVIOR_MODIFICATION_PLAN,
            self::CN_03_PARENT_MEETING_SUMMONS,
            self::CN_04_GUIDANCE_PROGRAMS_PLAN,
            self::CN_05_GUIDANCE_TERM_REPORT,
            self::AS_05_STUDENT_ADMISSION,
            self::AS_06_DROPOUT_STUDENTS_LOG,
            self::AS_07_STUDENT_FILE_HANDOVER => 'guidance-care',

            self::FORM_06_ACTIVITY_PLAN_EVAL,
            self::FORM_29_EXTRACURRICULAR_TRIPS,
            self::FORM_36_VOLUNTEERING_INITIATIVES,
            self::FORM_43_MORNING_BROADCAST_EVENTS,
            self::FORM_49_AWARDS_EXCELLENCE,
            self::VP_27_POSITIVE_BEHAVIOR => 'activities',

            self::FORM_20_COMMUNITY_PARTNERSHIP,
            self::FORM_59A_PARENT_CONSENTS => 'community-partnership',

            self::FORM_16_COUNCIL_MEETING_MINUTES,
            self::FORM_17_SELF_EVALUATION_INDICATORS,
            self::FORM_23_SWOT_ANALYSIS,
            self::FORM_24_OPERATIONAL_PLAN_MATRIX,
            self::FORM_40_GUIDANCE_MEETING_MINUTES => 'meetings-quality',

            self::SH_MT100_HEALTH_COUNSELOR_PLAN,
            self::SH_MT101_PROGRAMS_TIMELINE,
            self::SH_MT102_HEALTH_COMMITTEE_FORMATION,
            self::SH_MT103_COMMITTEE_MEETINGS_TIMELINE,
            self::SH_MT104_COMMITTEE_MEETING_MINUTES,
            self::SH_MT105_CLINIC_STANDARDS_EVAL,
            self::SH_MT106_ENV_INSPECTION_TIMELINE,
            self::SH_MT107_ENV_INSPECTION_FORM,
            self::SH_MT109_CHRONIC_DAILY_FOLLOWUP,
            self::SH_MT110_ANNUAL_HEALTH_REPORT,
            self::SH_MS100_CLINIC_REGISTRY,
            self::SH_MS101_HEALTH_CENTER_REFERRALS,
            self::SH_MS102_CHRONIC_CASES_REGISTRY,
            self::SH_MS103_INFECTIOUS_CASES_REGISTRY,
            self::SH_MS104_INCOMING_HEALTH_CORRESPONDENCE,
            self::SH_MN108_UNHEALTHY_HABITS_FOLLOWUP => 'school-health',
        };
    }

    public function isConfidential(): bool
    {
        return in_array($this, [
            self::FORM_05_CASE_STUDY_INTERVENTION,
            self::FORM_32_GUIDANCE_PROTECTION,
            self::FORM_37_CONFIDENTIAL_ACCOUNTABILITY,
            self::FORM_59B_LOW_INCOME_HUMANITARIAN,
            self::FORM_60_CRITICAL_FAMILY_CASES,
            self::VP_17_REFUSAL_TO_SIGN,
            self::CN_01_COUNSELING_SESSIONS_LOG,
            self::CN_02_BEHAVIOR_MODIFICATION_PLAN,
            self::SH_MT109_CHRONIC_DAILY_FOLLOWUP,
            self::SH_MS101_HEALTH_CENTER_REFERRALS,
            self::SH_MS102_CHRONIC_CASES_REGISTRY,
            self::SH_MS103_INFECTIOUS_CASES_REGISTRY,
            self::SH_MN108_UNHEALTHY_HABITS_FOLLOWUP,
        ], true);
    }

    public function label(): string
    {
        return match ($this) {
            self::FORM_01_OPERATIONAL_PERFORMANCE => 'تقويم الأداء التشغيلي ومتابعة المبادرات واللجان',
            self::FORM_02_CLASSROOM_VISIT => 'استمارة زيارة صفية ومتابعة الأداء التعليمي للمعلم',
            self::FORM_03_OPERATIONAL_READINESS => 'متابعة الجاهزية التشغيلية والانضباط اليومي وحصص الانتظار',
            self::FORM_04_BEHAVIOR_ATTENDANCE => 'استمارة ضبط السلوك والمواظبة ومتابعة المخالفات الطلابية',
            self::FORM_05_CASE_STUDY_INTERVENTION => 'استمارة دراسة حالة طالب وبناء خطة التدخل الإرشادي',
            self::FORM_06_ACTIVITY_PLAN_EVAL => 'استمارة تخطيط وتنفيذ وتقويم برنامج / نشاط طلابي',
            self::FORM_07_LEARNING_OUTCOMES => 'متابعة نواتج التعلم وتحليل أداء الطلاب وتقويمهم',
            self::FORM_08_GIFTED_ENRICHMENT => 'ترشيح واكتشاف طالب موهوب وبناء الخطة الإثرائية',
            self::FORM_09_IEP_LEARNING_DIFFICULTIES => 'الخطة التربوية الفردية (IEP) — صعوبات التعلم',
            self::FORM_10_IEP_DISABILITIES => 'الخطة التربوية الفردية والخدمات المساندة لذوي الإعاقة',
            self::FORM_11_ASSISTANT_TEACHER_SUPPORT => 'إسناد المهام ومتابعة الدعم الصفي لمساعد المعلم',
            self::FORM_12_EMERGENCY_HEALTH_REFERRAL => 'استمارة رصد حالة صحية طارئة وإسعاف أولي وتحويل طبي',
            self::FORM_13_SCIENCE_LAB_EXPERIMENT => 'طلب تجهيز تجربة علمية ومتابعة الأمن والسلامة والعهدة',
            self::FORM_14_LEARNING_RESOURCES_BOOKING => 'حجز قاعة مصادر التعلم واستعارة الأوعية والأجهزة',
            self::FORM_15_CORRESPONDENCE_LOG => 'قيد المعاملات الصادرة والواردة وتحديث الملفات الإدارية',
            self::FORM_16_COUNCIL_MEETING_MINUTES => 'محضر اجتماع مجلس المدرسة / اللجان المدرسية',
            self::FORM_17_SELF_EVALUATION_INDICATORS => 'سجل متابعة مؤشرات التقويم الذاتي المدرسي وخطط التحسين',
            self::FORM_18_SCHOOL_FUND_BUDGET => 'سجل لجنة الصندوق المدرسي وضبط بنود الميزانية التشغيلية',
            self::FORM_19_SAFETY_EVACUATION => 'سجل متابعة الأمن والسلامة وتقويم خطة الإخلاء الفرضية',
            self::FORM_20_COMMUNITY_PARTNERSHIP => 'سجل برامج الشراكة المجتمعية والتواصل مع الأسرة',
            self::FORM_21_DAILY_DUTY_BOOKS => 'سجل المناوبة اليومية والإشراف وتوزيع المقررات الدراسية',
            self::FORM_22_CUSTODY_HANDOVER => 'محضر تسليم واستلام عهدة وأجهزة وتجهيزات مدرسية',
            self::FORM_23_SWOT_ANALYSIS => 'مسودة التحليل الرباعي (SWOT)',
            self::FORM_24_OPERATIONAL_PLAN_MATRIX => 'مسودة مصفوفة الخطة التشغيلية ومتابعة البرامج',
            self::FORM_25_TIMETABLE_QUOTAS => 'سجل الجدول المدرسي وتوزيع الحصص والأنصبة',
            self::FORM_26_EXAMS_CONTROL_COMMITTEE => 'سجل لجان الاختبارات والكنترول ورصد الدرجات',
            self::FORM_27_CANTEEN_NUTRITION => 'سجل المتابعة اليومية للمقصف والتغذية المدرسية',
            self::FORM_28_SCHOOL_BUS_DISMISSAL => 'سجل الباص المدرسي والنقل وتنظيم الانصراف',
            self::FORM_29_EXTRACURRICULAR_TRIPS => 'سجل الأنشطة اللاصفية والمسابقات والرحلات الميدانية',
            self::FORM_30_NOOR_MADRASATI_DATA => 'سجل متابعة بيانات الطلاب في نظام نور ومنصة مدرستي',
            self::FORM_31_VIOLATIONS_DISCIPLINE => 'سجل المخالفات والإجراءات التأديبية والانضباط المدرسي',
            self::FORM_32_GUIDANCE_PROTECTION => 'سجل لجنة التوجيه الطلابي والحماية من الإيذاء والتنمر',
            self::FORM_33_DAILY_SUPERVISION_LOG => 'سجل الرصد اليومي للإشراف والمناوبة الصباحية والفسح والانصراف',
            self::FORM_34_STAFFING_DEFICIT_SURPLUS => 'متابعة التشكيلات المدرسية وحصر العجز والزيادة',
            self::FORM_35_EXAM_RESULTS_ANALYSIS => 'سجل تحليل نتائج الاختبارات وتحديد الفاقد التعليمي',
            self::FORM_36_VOLUNTEERING_INITIATIVES => 'سجل المبادرات النوعية والتطوع والعمل الخيري المدرسي',
            self::FORM_37_CONFIDENTIAL_ACCOUNTABILITY => 'سجل الصادر والوارد السري ومحاضر المساءلة الإدارية',
            self::FORM_38_WEEKLY_WAITING_SCHEDULE => 'مسودة جدول الحصص والانتظار الأسبوعي والتوزيع العام',
            self::FORM_39_QR_ACCOUNTS_HANDOVER => 'مسودة كشف تسليم البطاقات ورموز QR وحسابات نور ومدرستي',
            self::FORM_40_GUIDANCE_MEETING_MINUTES => 'مسودة محضر اجتماع لجنة التوجيه الطلابي والتحصيل الدراسي',
            self::FORM_41_OFFICIAL_LETTER_DRAFT => 'مسودة خطاب أو إفادة رسمية (داخلية / خارجية)',
            self::FORM_42_FIELD_FOLLOWUP_PLAN => 'مسودة خطة أسبوعية / شهرية للمتابعة الميدانية والإشرافية',
            self::FORM_43_MORNING_BROADCAST_EVENTS => 'سجل الإذاعة المدرسية والاصطفاف الصباحي والمناسبات الوطنية',
            self::FORM_44_EARLY_DISMISSAL_LOG => 'سجل استئذان الطلاب وانصرافهم المبكر أثناء اليوم الدراسي',
            self::FORM_45_DAILY_ABSENCE_TARDINESS => 'سجل رصد الغياب والتأخر الصباحي اليومي للطلاب والإشعارات',
            self::FORM_46_VISITORS_LOG => 'سجل الزوار وأولياء الأمور والمشرفين المراجعين للمدرسة',
            self::FORM_47_PROFESSIONAL_DEV_PLC => 'سجل التطوير المهني وتبادل الزيارات ومجتمعات التعلم (PLC)',
            self::FORM_48_PREVENTIVE_MAINTENANCE => 'سجل الصيانة الوقائية والنظافة اليومية للمبنى والمرافق',
            self::FORM_49_AWARDS_EXCELLENCE => 'سجل الجوائز والإنجازات والتميز للمدرسة والمنسوبين والطلاب',
            self::FORM_50_ANNUAL_INVENTORY => 'سجل الحصر والجرد السنوي للأثاث والمستودع والأجهزة',
            self::FORM_51_SUPERVISORS_VISITS => 'سجل زيارات المشرفين التربويين واللجان الإشرافية وتوصياتهم',
            self::FORM_52_SCHOOL_READINESS_REPORT => 'استمارة وتقرير جاهزية المدرسة (بداية العام / نهاية العام)',
            self::FORM_53_NAFIS_DISCIPLINE_REPORT => 'التقرير الإحصائي الدوري للانضباط والتحصيل ونتائج (نافس)',
            self::FORM_54_COMMENCEMENT_CLEARANCE => 'محضر مباشرة عمل / إخلاء طرف منسوب',
            self::FORM_55_WAREHOUSE_NEEDS_RETURNS => 'بيان حصر العهد والرجيع والاحتياج المرفوع لإدارة المستودعات',
            self::FORM_56_EMERGENCY_INCIDENT_REPORT => 'تقرير الإبلاغ الفوري عن الحوادث الطارئة والأزمات المدرسية',
            self::FORM_57_COORDINATOR_SUPERVISOR_VISIT => 'سجل زيارة المشرف المنسق للمدرسة والتوصيات',
            self::FORM_58_ADMIN_SUPERVISOR_VISIT => 'سجل زيارة مشرف الإدارة المدرسية والتوصيات',
            self::FORM_59A_PARENT_CONSENTS => 'سجل موافقات أولياء الأمور (الرحلات، التصوير، النشر، العلاجات، الأنشطة)',
            self::FORM_59B_LOW_INCOME_HUMANITARIAN => 'سجل الطلاب ذوي الدخل المحدود والحالات الإنسانية',
            self::FORM_60_CRITICAL_FAMILY_CASES => 'سجل الطلاب ذوي الحالات الحرجة والأسرية الخاصة',
            self::VP_08_OPEN_EXAM_ENVELOPES => 'محضر فتح مظاريف أسئلة الاختبارات',
            self::VP_09_EXAM_DAILY_ABSENCE => 'كشف الغياب اليومي للطلاب في الاختبارات',
            self::VP_10_ANSWER_SHEETS_HANDOVER => 'كشف تسليم أوراق الإجابة للمصححين والمراجعة',
            self::VP_11_CONTROL_ROOM_HANDOVER => 'بيان استلام وتسليم الكنترول ورصد الدرجات',
            self::VP_12_GRADE_MODIFICATION => 'استمارة تعديل درجة طالب (واعتماد مدير المدرسة)',
            self::VP_13_PLACEMENT_TEST => 'استمارة تحديد المستوى للطلاب المستجدين',
            self::VP_17_REFUSAL_TO_SIGN => 'محضر الامتناع عن التوقيع أو الاستلام (أمام شاهدين)',
            self::VP_18_ADMIN_SUMMONS => 'إشعار استدعاء أو حضور لجلسة / مناقشة إدارية',
            self::VP_19_VP_HANDOVER => 'محضر تسليم واستلام المهام بين الوكلاء',
            self::VP_22_EDUCATION_DEPT_REFERRAL => 'نموذج إحالة / رفع معاملة لإدارة التعليم',
            self::VP_27_POSITIVE_BEHAVIOR => 'استمارة رصد الحالات الإيجابية والتميز الفوري للطلاب',
            self::CN_01_COUNSELING_SESSIONS_LOG => 'سجل الجلسات الإرشادية الفردية والجماعية',
            self::CN_02_BEHAVIOR_MODIFICATION_PLAN => 'خطة تعديل السلوك ومتابعة تحسّن الطالب',
            self::CN_03_PARENT_MEETING_SUMMONS => 'إشعار واستدعاء ولي أمر لمقابلة الموجّه الطلابي',
            self::CN_04_GUIDANCE_PROGRAMS_PLAN => 'خطة برامج التوجيه الطلابي والأسابيع التوعوية',
            self::CN_05_GUIDANCE_TERM_REPORT => 'التقرير الفصلي والختامي لإنجازات التوجيه الطلابي',
            self::AS_01_STAFF_PERMISSION => 'استمارة استئذان موظف / معلم أثناء الدوام الرسمي',
            self::AS_02_LEAVE_REQUEST => 'نموذج طلب إجازة اضطرارية / مرضية لمنسوب',
            self::AS_03_MONTHLY_ABSENCE_REPORT => 'استمارة حصر الغياب والتأخر الشهري للمنسوبين',
            self::AS_04_EXTRA_TASKS_ASSIGNMENT => 'استمارة تكليف بمهام إضافية داخل المدرسة',
            self::AS_05_STUDENT_ADMISSION => 'استمارة تسجيل وقبول طالب جديد / منقول',
            self::AS_06_DROPOUT_STUDENTS_LOG => 'استمارة حصر ومتابعة الطلاب المنقطعين',
            self::AS_07_STUDENT_FILE_HANDOVER => 'نموذج تسليم واستلام ملف طالب رسمي',
            self::AS_08_ELECTRONIC_CORRESPONDENCE => 'سجل حصر المراسلات الإلكترونية والمنصات الوزارية',
            self::AS_09_CIRCULARS_DISTRIBUTION_LOG => 'سجل قيد وتوزيع التعاميم الوزارية والداخلية',
            self::AS_10_CIRCULAR_ACKNOWLEDGEMENT => 'نموذج توقيع المنسوبين بالعلم والاطلاع على التعميم',
            self::AS_11_INTERNAL_DECISIONS_ARCHIVE => 'أرشيف القرارات الإدارية الداخلية وتوزيع اللجان',
            self::SH_MT100_HEALTH_COUNSELOR_PLAN => 'خطة عمل الموجه الصحي للعام الدراسي (م ت 100)',
            self::SH_MT101_PROGRAMS_TIMELINE => 'الخطة الزمنية للبرامج والفعاليات الصحية (م ت 101)',
            self::SH_MT102_HEALTH_COMMITTEE_FORMATION => 'قرار تشكيل لجنة الصحة المدرسية (م ت 102)',
            self::SH_MT103_COMMITTEE_MEETINGS_TIMELINE => 'الخطة الزمنية لاجتماعات لجنة الصحة المدرسية (م ت 103)',
            self::SH_MT104_COMMITTEE_MEETING_MINUTES => 'محضر اجتماع لجنة الصحة المدرسية (م ت 104)',
            self::SH_MT105_CLINIC_STANDARDS_EVAL => 'تقييم توافر معايير العيادة المدرسية (م ت 105)',
            self::SH_MT106_ENV_INSPECTION_TIMELINE => 'الخطة الزمنية لتفقد البيئة المدرسية الصحية (م ت 106)',
            self::SH_MT107_ENV_INSPECTION_FORM => 'استمارة تفقد البيئة المدرسية الصحية (م ت 107)',
            self::SH_MT109_CHRONIC_DAILY_FOLLOWUP => 'المتابعة اليومية للأمراض المزمنة (م ت 109)',
            self::SH_MT110_ANNUAL_HEALTH_REPORT => 'التقرير السنوي أو الختامي للموجه الصحي (م ت 110)',
            self::SH_MS100_CLINIC_REGISTRY => 'سجل بيانات العيادة المدرسية والتجهيزات (م س 100)',
            self::SH_MS101_HEALTH_CENTER_REFERRALS => 'حصر الطلاب المحولين للمراكز الصحية (م س 101)',
            self::SH_MS102_CHRONIC_CASES_REGISTRY => 'حصر الحالات المرضية المزمنة (م س 102)',
            self::SH_MS103_INFECTIOUS_CASES_REGISTRY => 'حصر الحالات المعدية في المدرسة (م س 103)',
            self::SH_MS104_INCOMING_HEALTH_CORRESPONDENCE => 'سجل تصنيفات المعاملات الصحية الواردة (م س 104)',
            self::SH_MN108_UNHEALTHY_HABITS_FOLLOWUP => 'حصر ومتابعة السلوكيات والعادات الصحية الخاطئة (م ن 108)',
        };
    }
}
