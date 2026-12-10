<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Database\Seeders\Support\SupplierFixtures;
use Illuminate\Database\Seeder;

final class UserSeeder extends Seeder
{
    public function run(): void
    {
        foreach (SupplierFixtures::SUPPLIERS as $fixture) {
            User::query()->updateOrCreate(
                ['username' => $fixture['user']['username']],
                [
                    'name' => $fixture['user']['name'],
                    'email' => $fixture['user']['email'],
                    'role' => UserRole::Supplier,
                    // Model User memiliki cast "hashed", jadi password plaintext akan di-hash otomatis.
                    'password' => SupplierFixtures::PASSWORD,
                ],
            );
        }
    }
}
