<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SuperAdminSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@saad-school.com'],
            [
                'school_id' => null,
                'name' => 'مدير النظام',
                'phone' => '0500000000',
                'password' => Hash::make('12345678'),
                'role' => UserRole::SUPER_ADMIN,
            ]
        );
    }
}