<?php

namespace App\Enums;

enum CircularCategory: string
{
    case ADMINISTRATIVE = 'تعميم إداري';
    case EDUCATIONAL = 'تعميم تعليمي';
    case REGULATION = 'لائحة تنظيمية';
    case MINISTERIAL = 'توجيه وزاري';
}
