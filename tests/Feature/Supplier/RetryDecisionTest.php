<?php

use App\Enums\CourierType;
use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Category;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Delivery;
use App\Models\DeliveryTrackingHistory;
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
 * @return array{0: User, 1: Supplier, 2: Delivery}
 */
function retryDecisionFixture(): array
{
    $user = User::factory()->create([
        'username' => 'supplier_retry_'.uniqid(),
        'role' => UserRole::Supplier,
    ]);
    $supplier = Supplier::query()->create([
        'user_id' => $user->id,
        'business_name' => 'CV Sumber Pangan Jaya',
        'contact_name' => 'Budi',
        'verification_status' => VerificationStatus::Verified,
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
    ]);
    $customerUser = User::factory()->create([
        'username' => 'cust_retry_'.uniqid(),
        'role' => UserRole::Customer,
    ]);
    $customer = Customer::query()->create([
        'user_id' => $customerUser->id,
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
    $participant = PoolParticipant::query()->create([
        'pool_id' => $pool->id,
        'customer_id' => $customer->id,
        'customer_address_id' => $address->id,
        'quantity' => 24,
        'unit_price_snapshot' => 240000,
        'subtotal' => 5760000,
        'shipping_cost_snapshot' => 20000,
        'supplier_shipping_amount' => 10000,
        'customer_shipping_amount' => 10000,
        'total_amount' => 5780000,
        'status' => ParticipantStatus::DeliveryIssue,
        'reservation_expires_at' => now()->addHour(),
        'joined_at' => now()->subDay(),
    ]);
    $courier = ShippingCourier::query()->create([
        'courier_name' => 'Armada Internal',
        'courier_code' => 'INT',
        'courier_type' => CourierType::Supplier,
        'is_active' => true,
    ]);
    $delivery = Delivery::query()->create([
        'pool_participant_id' => $participant->id,
        'courier_id' => $courier->id,
        'tracking_number' => 'INT-2026-0092',
        'attempt_number' => 1,
        'shipping_cost' => 10000,
        'delivery_status' => DeliveryStatus::Failed,
        'failed_at' => now()->subHours(5),
        'retry_decision_deadline' => now()->addHours(19),
    ]);
    DeliveryTrackingHistory::query()->create([
        'delivery_id' => $delivery->id,
        'status' => DeliveryStatus::Failed,
        'status_label' => 'Pengiriman Gagal',
        'description' => 'Penerima tidak berada di lokasi.',
        'location' => 'Tangerang Selatan',
        'created_at' => now()->subHours(5),
    ]);

    return [$user, $supplier, $delivery];
}

it('menampilkan keputusan yang perlu diputuskan untuk supplier pemilik pool', function (): void {
    [$user, , $delivery] = retryDecisionFixture();

    $this->actingAs($user)
        ->get(route('supplier.retry-decisions.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('supplier/retry-decisions/index')
            ->where('pendingCount', 1)
            ->where('filters.tab', 'pending')
            ->where('deliveries.data.0.id', $delivery->id)
            ->where('deliveries.data.0.supplierDecision', 'PENDING')
            ->where('deliveries.data.0.variant', 'PENDING')
            ->where('deliveries.data.0.canApprove', true)
            ->where('deliveries.data.0.orderCode', fn ($code) => str_starts_with($code, 'ORD-')));
});

it('mencatat persetujuan supplier dan beralih ke status menunggu customer', function (): void {
    [$user, , $delivery] = retryDecisionFixture();

    $this->actingAs($user)
        ->post(route('supplier.deliveries.retry-decision', $delivery), [
            'decision' => 'approve',
        ])
        ->assertRedirect();

    expect($delivery->fresh()->supplier_retry_approved_at)->not->toBeNull();

    $this->actingAs($user)
        ->get(route('supplier.retry-decisions.index', ['tab' => 'history']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('supplier/retry-decisions/index')
            ->where('historyCount', 1)
            ->where('deliveries.data.0.supplierDecision', 'APPROVED')
            ->where('deliveries.data.0.variant', 'WAITING_CUSTOMER')
            ->where('deliveries.data.0.canApprove', false));
});

it('tidak menampilkan pengiriman supplier lain', function (): void {
    [, , $delivery] = retryDecisionFixture();
    $otherUser = User::factory()->create([
        'username' => 'supplier_other_'.uniqid(),
        'role' => UserRole::Supplier,
    ]);
    Supplier::query()->create([
        'user_id' => $otherUser->id,
        'business_name' => 'CV Lain',
        'contact_name' => 'Andi',
        'verification_status' => VerificationStatus::Verified,
    ]);

    $this->actingAs($otherUser)
        ->get(route('supplier.retry-decisions.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('pendingCount', 0)
            ->where('deliveries.data', []));
});
