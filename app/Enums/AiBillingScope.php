<?php

namespace App\Enums;

enum AiBillingScope: string
{
    /**
     *  Uses platform key & monthly plan quota first; automatically falls back
     *  to the school's own AI key if the monthly quota is exhausted.
     */
    case PLATFORM_WITH_SCHOOL_FALLBACK = 'platform_with_school_fallback';

    /**
     *  Always uses the school's own AI key (never consumes platform quota).
     */
    case SCHOOL_ONLY = 'school_only';

    /**
     * Always uses the platform key & monthly plan quota.
     */
    case PLATFORM_ONLY = 'platform_only';
}
