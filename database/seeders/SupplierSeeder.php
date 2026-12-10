<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\VerificationStatus;
use App\Models\Supplier;
use App\Models\User;
use Database\Seeders\Support\SupplierFixtures;
use Illuminate\Database\Seeder;

final class SupplierSeeder extends Seeder
{
    public function run(): void
    {
        foreach (SupplierFixtures::SUPPLIERS as $fixture) {
            $user = User::query()
                ->where('username', $fixture['user']['username'])
                ->firstOrFail();

            Supplier::query()->updateOrCreate(
                ['user_id' => $user->id],
                [
                    'business_name' => $fixture['supplier']['business_name'],
                    'contact_name' => $fixture['supplier']['contact_name'],
                    'business_email' => $fixture['user']['email'],
                    'phone' => $fixture['supplier']['phone'],
                    'address' => $fixture['supplier']['address'],
                    'profile_img' => SupplierFixtures::PLACEHOLDER_IMAGE,
                    'verification_status' => VerificationStatus::Verified,
                    'verified_at' => now(),
                    'verified_by' => null,
                    'rejection_reason' => null,
                ],
            );
        }
    }
}
