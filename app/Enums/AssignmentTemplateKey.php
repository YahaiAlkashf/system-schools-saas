<?php

namespace App\Enums;

enum AssignmentTemplateKey: string
{
    case VICE_PRINCIPAL_EDUCATIONAL = 'vice_principal_educational';
    case VICE_PRINCIPAL_SCHOOL_AFFAIRS = 'vice_principal_school_affairs';
    case VICE_PRINCIPAL_STUDENT_AFFAIRS = 'vice_principal_student_affairs';
    case STUDENT_COUNSELOR = 'student_counselor';
    case ACTIVITY_LEADER = 'activity_leader';
    case HEALTH_COUNSELOR = 'health_counselor';
    case SUBJECT_TEACHER = 'subject_teacher';
    case SPECIAL_EDUCATION_TEACHER = 'special_education_teacher';
    case ADMIN_SECRETARY = 'admin_secretary';
    case DATA_REGISTRAR = 'data_registrar';
    case LEARNING_RESOURCES_KEEPER = 'learning_resources_keeper';
    case LAB_TECHNICIAN = 'lab_technician';
    case SCHOOL_GUARD = 'school_guard';
    case SERVICE_WORKER = 'service_worker';
    case GIFTED_TEACHER = 'gifted_teacher';

    public function label(): string
    {
        return match ($this) {
            self::VICE_PRINCIPAL_EDUCATIONAL => 'قرار تكليف وكيل الشؤون التعليمية',
            self::VICE_PRINCIPAL_SCHOOL_AFFAIRS => 'قرار تكليف وكيل المدرسة للشؤون المدرسية',
            self::VICE_PRINCIPAL_STUDENT_AFFAIRS => 'قرار تكليف وكيل المدرسة لشؤون الطلاب',
            self::STUDENT_COUNSELOR => 'قرار تكليف الموجه الطلابي',
            self::ACTIVITY_LEADER => 'قرار تكليف رائد النشاط',
            self::HEALTH_COUNSELOR => 'قرار تكليف الموجه الصحي',
            self::SUBJECT_TEACHER => 'قرار تكليف معلم المواد الدراسية',
            self::SPECIAL_EDUCATION_TEACHER => 'قرار تكليف معلم ذوي الإعاقة',
            self::ADMIN_SECRETARY => 'قرار تكليف المساعد الإداري (سكرتير)',
            self::DATA_REGISTRAR => 'قرار تكليف مسجل المعلومات',
            self::LEARNING_RESOURCES_KEEPER => 'قرار تكليف أمين مصادر التعلم',
            self::LAB_TECHNICIAN => 'قرار تكليف محضر المختبر',
            self::SCHOOL_GUARD => 'قرار تكليف حارس المدرسة',
            self::SERVICE_WORKER => 'قرار تكليف عامل الخدمات',
            self::GIFTED_TEACHER => 'قرار تكليف معلم الموهوبين',
        };
    }
}
