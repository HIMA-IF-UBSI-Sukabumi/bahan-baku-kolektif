<?php

declare(strict_types=1);

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Supplier;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\Support\SupplierFixtures;
use Illuminate\Support\Facades\Hash;

it('seeds two verified suppliers with three products each', function (): void {
    $this->seed(DatabaseSeeder::class);

    expect(User::query()->where('role', UserRole::Supplier->value)->count())->toBe(2)
        ->and(Supplier::query()->count())->toBe(2)
        ->and(Product::query()->count())->toBe(6)
        ->and(ProductImage::query()->count())->toBe(6);

    foreach (SupplierFixtures::SUPPLIERS as $fixture) {
        $user = User::query()
            ->where('username', $fixture['user']['username'])
            ->firstOrFail();

        expect($user->role)->toBe(UserRole::Supplier)
            ->and(Hash::check(SupplierFixtures::PASSWORD, $user->password))->toBeTrue();

        $supplier = Supplier::query()
            ->where('user_id', $user->id)
            ->firstOrFail();

        expect($supplier->verification_status)->toBe(VerificationStatus::Verified)
            ->and($supplier->products()->count())->toBe(3);
    }
});

it('does not seed transaction data and can be run twice', function (): void {
    $this->seed(DatabaseSeeder::class);
    $this->seed(DatabaseSeeder::class);

    expect(User::query()->count())->toBe(2)
        ->and(Product::query()->count())->toBe(6)
        ->and(ProductImage::query()->count())->toBe(6)
        ->and(Pool::query()->count())->toBe(0)
        ->and(PoolParticipant::query()->count())->toBe(0);
});
