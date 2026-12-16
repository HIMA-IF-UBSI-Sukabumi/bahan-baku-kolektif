<?php

use App\Enums\CourierType;
use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Enums\PoolStatus;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Category;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Delivery;
use App\Models\Notification;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\PoolParticipantTransaction;
use App\Models\Product;
use App\Models\ShippingCourier;
use App\Models\Supplier;
use App\Models\User;
use App\Services\DeliveryAndRefundService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

/**
 * @return array{0: User, 1: Supplier, 2: Delivery}
 */
function retryDeadlineFixture(): array
{
    $user = User::factory()->create([
        'username' => 'supplier_retry_deadline_'.uniqid(),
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
        'start_at' => now()->subDays(2),
        'deadline' => now()->addDay(),
        'status' => PoolStatus::Completed,
    ]);
    $customerUser = User::factory()->create([
        'username' => 'cust_retry_deadline_'.uniqid(),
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
        'quantity' => 5,
        'unit_price_snapshot' => 240000,
        'subtotal' => 1200000,
        'shipping_cost_snapshot' => 20000,
        'supplier_shipping_amount' => 10000,
        'customer_shipping_amount' => 10000,
        'total_amount' => 1210000,
        'status' => ParticipantStatus::DeliveryIssue,
        'reservation_expires_at' => now()->addHour(),
        'joined_at' => now()->subDays(2),
    ]);
    PoolParticipantTransaction::query()->create([
        'pool_participant_id' => $participant->id,
        'transaction_code' => 'TRX-SEA-RETRYDL01',
        'attempt_number' => 1,
        'amount' => 1210000,
        'payment_method' => 'QRIS',
        'payment_status' => PaymentStatus::Paid,
        'paid_at' => now()->subDays(2),
    ]);
    $courier = ShippingCourier::query()->create([
        'courier_name' => 'JNE Cargo',
        'courier_code' => 'JNE',
        'courier_type' => CourierType::Platform,
        'is_active' => true,
    ]);
    $delivery = Delivery::query()->create([
        'pool_participant_id' => $participant->id,
        'courier_id' => $courier->id,
        'tracking_number' => 'JNE-RETRY-0001',
        'attempt_number' => 1,
        'shipping_cost' => 10000,
        'delivery_status' => DeliveryStatus::Failed,
        'failed_at' => now()->subHours(25),
        'retry_decision_deadline' => now()->subHour(),
    ]);

    return [$user, $supplier, $delivery];
}

it('mengirim notifikasi deadline retry yang unik per delivery supplier', function (): void {
    [$user, , $delivery] = retryDeadlineFixture();

    app(DeliveryAndRefundService::class)->processRetriesAndRefunds();

    $notification = Notification::query()
        ->where('user_id', $user->id)
        ->where('notification_type', 'RETRY_DEADLINE_EXPIRED')
        ->firstOrFail();

    expect($notification->title)->toContain('JNE-RETRY-0001')
        ->and($notification->message)->toContain('24 jam');

    app(DeliveryAndRefundService::class)->processRetriesAndRefunds();

    expect(Notification::query()
        ->where('user_id', $user->id)
        ->where('notification_type', 'RETRY_DEADLINE_EXPIRED')
        ->count())->toBe(1);
});

it('menampilkan keputusan kirim ulang pada detail pengiriman gagal', function (): void {
    [$user, , $delivery] = retryDeadlineFixture();

    $this->actingAs($user)
        ->get(route('supplier.deliveries.show', $delivery))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('supplier/deliveries/show')
            ->where('delivery.status', 'FAILED')
            ->where('delivery.retryDecision.supplierDecision', 'PENDING')
            ->where('delivery.retryDecision.customerDecision', 'PENDING')
            ->where('delivery.retryDecision.refund', null));
});
