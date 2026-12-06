<?php

namespace App\Services;

use App\Models\School;

class FormHeaderService
{
    /**
     * Default official print header for a school. The education department name is stored once
     * in the school settings; each record keeps its own copy in header_meta so it can be edited
     * for a single document.
     *
     * @return array{schoolName: string, regionName: string}
     */
    public function defaults(School $school): array
    {
        $region = trim((string) $school->education_department_name);

        if ($region === '') {
            $region = $school->city ? "إدارة التعليم بمنطقة {$school->city}" : 'إدارة التعليم بالمنطقة';
        }

        return [
            'schoolName' => (string) $school->name,
            'regionName' => $region,
        ];
    }
}
