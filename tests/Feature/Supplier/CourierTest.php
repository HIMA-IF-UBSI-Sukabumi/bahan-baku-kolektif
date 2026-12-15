<?php

use App\Enums\CourierType;
use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\PoolStatus;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Category;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Delivery;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\Product;
use App\Models\ShippingCourier;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

/**
 * @return array{0: User, 1: Supplier, 2: ShippingCourier, 3: ShippingCourier, 4: Pool}
 */
function courierFixture(): array
{
    $user = User::factory()->create([
        'username' => 'supplier_courier_'.uniqid(),
        'role' => UserRole::Supplier,
    ]);
    $supplier = Supplier::query()->create([
        'user_id' => $user->id,
        'business_name' => 'CV Sumber Pangan Jaya',
        'contact_name' => 'Budi',
        'verification_status' => VerificationStatus::Verified,
    ]);

    $platform = ShippingCourier::query()->create([
        'courier_name' => 'JNE Cargo',
        'courier_code' => 'JNE-CARGO',
        'courier_type' => CourierType::Platform,
        'supplier_id' => null,
        'description' => 'Kurir platform',
        'is_active' => true,
    ]);
    $courier = ShippingCourier::query()->create([
        'supplier_id' => $supplier->id,
        'courier_name' => 'Armada Internal',
        'courier_code' => 'INT-SBP',
        'courier_type' => CourierType::Supplier,
        'description' => 'Truk engkel Jabodetabek',
        'is_active' => true,
    ]);

    $category = Category::query()->create([
        'name' => 'Bahan Pokok',
        'slug' => 'bahan-pokok-'.uniqid(),
        'is_active' => true,
    ]);
    $product = Product::query()->create([
        'supplier_id' => $supplier->id,
        'category_id' => $category->id,
        'name' => 'Tepung Terigu 25 kg',
        'retail_price' => 300000,
        'stock_quantity' => 100,
        'unit' => 'karung',
        'is_active' => true,
    ]);
    $pool = Pool::query()->create([
        'product_id' => $product->id,
        'title' => 'Pool Tepung Terigu',
        'retail_price_snapshot' => 300000,
        'pool_price' => 240000,
        'min_quantity' => 5,
        'target_quantity' => 10,
        'current_quantity' => 5,
        'supplier_shipping_share_percent' => 50,
        'start_at' => now()->subDay(),
        'deadline' => now()->addDay(),
        'status' => PoolStatus::Processing,
    ]);

    return [$user, $supplier, $courier, $platform, $pool];
}

function courierParticipant(Pool $pool): PoolParticipant
{
    $user = User::factory()->create([
        'username' => 'cust_courier_'.uniqid(),
        'role' => UserRole::Customer,
    ]);
    $customer = Customer::query()->create([
        'user_id' => $user->id,
        'full_name' => 'Bakery Sari Rasa',
    ]);
    $address = CustomerAddress::query()->create([
        'customer_id' => $customer->id,
        'label' => 'Toko',
        'contact_name' => 'Bakery Sari Rasa',
        'phone' => '08123456789',
        'province' => 'Banten',
        'city' => 'Tangerang Selatan',
        'district' => 'Serpong',
        'full_address' => 'Jl. Melati No. 1',
        'is_default' => true,
    ]);

    return PoolParticipant::query()->create([
        'pool_id' => $pool->id,
        'customer_id' => $customer->id,
        'customer_address_id' => $address->id,
        'quantity' => 5,
        'unit_price_snapshot' => 240000,
        'subtotal' => 1200000,
        'shipping_cost_snapshot' => 20000,
        'supplier_shipping_amount' => 10000,
        'customer_shipping_amount' => 10000,
        'total_amount' => 1210000,
        'status' => ParticipantStatus::DeliveryIssue,
        'reservation_expires_at' => now()->addHour(),
        'joined_at' => now()->subDay(),
    ]);
}

function courierDelivery(PoolParticipant $participant, ShippingCourier $courier, DeliveryStatus $status, int $attemptNumber = 1): Delivery
{
    return Delivery::query()->create([
        'pool_participant_id' => $participant->id,
        'courier_id' => $courier->id,
        'tracking_number' => 'INT-'.uniqid(),
        'attempt_number' => $attemptNumber,
        'shipping_cost' => 10000,
        'delivery_status' => $status,
    ]);
}

it('menampilkan kurir platform read-only dan hanya kurir milik supplier yang login', function (): void {
    [$user, , $courier, $platform] = courierFixture();

    $otherUser = User::factory()->create([
        'username' => 'supplier_lain_'.uniqid(),
        'role' => UserRole::Supplier,
    ]);
    $otherSupplier = Supplier::query()->create([
        'user_id' => $otherUser->id,
        'business_name' => 'CV Lain',
        'contact_name' => 'Andi',
        'verification_status' => VerificationStatus::Verified,
    ]);
    $otherCourier = ShippingCourier::query()->create([
        'supplier_id' => $otherSupplier->id,
        'courier_name' => 'Kurir Lain',
        'courier_code' => 'OTH',
        'courier_type' => CourierType::Supplier,
        'is_active' => true,
    ]);

    $this->actingAs($user)
        ->get(route('supplier.couriers.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('supplier/couriers/index')
            ->where('platformCouriers.0.id', $platform->id)
            ->where('couriers.0.id', $courier->id)
            ->missing('couriers.1.id'));

    expect($otherCourier->supplier_id)->not->toBe($courier->supplier_id);
});

it('menghitung hanya pengiriman aktif dan menandai kurir bisa dihapus saat tidak dipakai', function (): void {
    [$user, , $courier, , $pool] = courierFixture();
    $participant = courierParticipant($pool);
    $pool->couriers()->attach($courier->id);

    $active = courierDelivery($participant, $courier, DeliveryStatus::Shipped);
    courierDelivery($participant, $courier, DeliveryStatus::Delivered, 2);

    $this->actingAs($user)
        ->get(route('supplier.couriers.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('couriers.0.activeDeliveryCount', 1)
            ->where('couriers.0.canDelete', false));

    $active->update(['delivery_status' => DeliveryStatus::Delivered]);
    $pool->update(['status' => PoolStatus::Completed]);

    $this->actingAs($user)
        ->get(route('supplier.couriers.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('couriers.0.activeDeliveryCount', 0)
            ->where('couriers.0.canDelete', true));
});

it('membuat kurir supplier dan menolak perubahan kurir platform', function (): void {
    [$user, $supplier, , $platform] = courierFixture();

    $this->actingAs($user)
        ->post(route('supplier.couriers.store'), [
            'courier_name' => 'Kurir Instan',
            'courier_code' => 'ARM-KOTA',
            'description' => 'Motor box dalam kota',
            'is_active' => true,
        ])
        ->assertRedirect(route('supplier.couriers.index'));

    $created = ShippingCourier::query()->where('courier_name', 'Kurir Instan')->firstOrFail();
    expect($created->courier_type)->toBe(CourierType::Supplier)
        ->and($created->supplier_id)->toBe($supplier->id);

    $this->actingAs($user)
        ->put(route('supplier.couriers.update', $platform), [
            'courier_name' => 'JNE Cargo Ubah',
        ])
        ->assertNotFound();

    $this->actingAs($user)
        ->delete(route('supplier.couriers.destroy', $platform))
        ->assertNotFound();
});

it('menolak menonaktifkan kurir yang masih dipakai dan mengizinkan setelah selesai', function (): void {
    [$user, , $courier, , $pool] = courierFixture();
    $participant = courierParticipant($pool);
    $pool->couriers()->attach($courier->id);
    $delivery = courierDelivery($participant, $courier, DeliveryStatus::InTransit);

    $this->actingAs($user)
        ->patch(route('supplier.couriers.toggle-active', $courier))
        ->assertRedirect()
        ->assertSessionHas('info');

    expect($courier->fresh()->is_active)->toBeTrue();

    $delivery->update(['delivery_status' => DeliveryStatus::Delivered]);
    $pool->update(['status' => PoolStatus::Completed]);

    $this->actingAs($user)
        ->patch(route('supplier.couriers.toggle-active', $courier))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect($courier->fresh()->is_active)->toBeFalse();
});
