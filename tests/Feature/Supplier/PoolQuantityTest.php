<?php

use App\Enums\ParticipantStatus;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Category;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('supplier pool list uses paid quantity for progress instead of reserved quota', function (): void {
    $user = User::factory()->create(['role' => UserRole::Supplier]);
    $supplier = Supplier::query()->create([
        'user_id' => $user->id,
        'business_name' => 'CV Sumber Pangan',
        'contact_name' => 'Budi',
        'verification_status' => VerificationStatus::Verified,
    ]);
    $category = Category::query()->create([
        'name' => 'Bahan Pokok',
        'slug' => 'category-'.uniqid(),
        'is_active' => true,
    ]);
    $product = Product::query()->create([
        'supplier_id' => $supplier->id,
        'category_id' => $category->id,
        'name' => 'Gula Pasir Kristal 50kg',
        'retail_price' => 850000,
        'stock_quantity' => 200,
        'unit' => 'karung',
        'is_active' => true,
    ]);
    $pool = Pool::query()->create([
        'product_id' => $product->id,
        'title' => 'Pool Gula Pasir Kristal 50kg',
        'retail_price_snapshot' => 850000,
        'pool_price' => 750000,
        'min_quantity' => 40,
        'target_quantity' => 80,
        'current_quantity' => 48,
        'supplier_shipping_share_percent' => 50,
        'start_at' => now()->subDay(),
        'deadline' => now()->addDay(),
    ]);

    foreach ([
        [ParticipantStatus::Paid, 20],
        [ParticipantStatus::PendingPayment, 28],
    ] as [$status, $quantity]) {
        $customerUser = User::factory()->create(['role' => UserRole::Customer]);
        $customer = Customer::query()->create([
            'user_id' => $customerUser->id,
            'full_name' => fake()->name(),
        ]);
        $address = CustomerAddress::query()->create([
            'customer_id' => $customer->id,
            'label' => 'Toko',
            'contact_name' => $customer->full_name,
            'phone' => '08123456789',
            'province' => 'Jawa Barat',
            'city' => 'Bandung',
            'district' => 'Coblong',
            'full_address' => 'Jl. Contoh No. 1',
            'is_default' => true,
        ]);

        PoolParticipant::query()->create([
            'pool_id' => $pool->id,
            'customer_id' => $customer->id,
            'customer_address_id' => $address->id,
            'quantity' => $quantity,
            'unit_price_snapshot' => 750000,
            'subtotal' => 750000 * $quantity,
            'shipping_cost_snapshot' => 0,
            'supplier_shipping_amount' => 0,
            'customer_shipping_amount' => 0,
            'total_amount' => 750000 * $quantity,
            'status' => $status,
            'joined_at' => now(),
        ]);
    }

    $this->actingAs($user)
        ->get(route('supplier.pools.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('supplier/pools/index')
            ->where('pools.data.0.id', $pool->id)
            ->where('pools.data.0.paid_quantity', 20)
            ->where('pools.data.0.current_quantity', 48));
});
