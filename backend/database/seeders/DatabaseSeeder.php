<?php
namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Fresh empty business data — only the manager login account
        User::query()->updateOrCreate(
            ['username' => 'Nirav Mandaviya'],
            [
                'name' => 'Nirav Mandaviya',
                'email' => 'nirav@stockroute.app',
                'password' => 'nirav@123',
            ]
        );
    }
}
