<?php

use App\Enums\CourierType;
use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Enums\PayoutMethod;
use App\Enums\PayoutStatus;
use App\Enums\PoolStatus;
use App\Enums\RefundStatus;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Category;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Delivery;
use App\Models\Notification;
use App\Models\Pool;
use App\Models\Product;
use App\Models\Refund;
use App\Models\ShippingCourier;
use App\Models\Supplier;
use App\Models\SupplierPayoutAccount;
use App\Models\User;
use App\Services\DeliveryAndRefundService;
use App\Services\PaymentSimulationService;
use App\Services\PayoutService;
use App\Services\PoolReservationService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

function createPoolFixture(int $minQty = 5, int $targetQty = 10, int $shippingShare = 50): array
{
    $supplierUser = User::factory()->create([
        'username' => 'supplier_'.uniqid(),
        'role' => UserRole::Supplier,
    ]);
    $supplier = Supplier::query()->create([
        'user_id' => $supplierUser->id,
        'business_name' => 'PT Sumber Bahan',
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
        'name' => 'Gula Pasir 50kg',
        'retail_price' => 750000,
        'stock_quantity' => 100,
        'unit' => 'karung',
        'is_active' => true,
    ]);

    $pool = Pool::query()->create([
        'product_id' => $product->id,
        'title' => 'Pool Gula Pasir',
        'retail_price_snapshot' => 750000,
        'pool_price' => 600000,
        'min_quantity' => $minQty,
        'target_quantity' => $targetQty,
        'current_quantity' => 0,
        'supplier_shipping_share_percent' => $shippingShare,
        'start_at' => now()->subHour(),
        'deadline' => now()->addDays(3),
        'status' => PoolStatus::Open,
    ]);

    return [$supplier, $product, $pool];
}

function createCustomerWithAddress(): array
{
    $user = User::factory()->create([
        'username' => 'cust_'.uniqid(),
        'role' => UserRole::Customer,
    ]);
    $customer = Customer::query()->create([
        'user_id' => $user->id,
        'full_name' => 'Siti Aminah',
    ]);
    $address = CustomerAddress::query()->create([
        'customer_id' => $customer->id,
        'label' => 'Toko',
        'contact_name' => 'Siti Aminah',
        'phone' => '08123456789',
        'province' => 'Jawa Barat',
        'city' => 'Bandung',
        'district' => 'Coblong',
        'full_address' => 'Jl. Ganesha No. 10',
        'is_default' => true,
    ]);

    return [$customer, $address];
}

it('reserves quota atomically, calculates shipping split, and reaches MOQ on payment', function (): void {
    [$supplier, , $pool] = createPoolFixture(minQty: 5, targetQty: 10, shippingShare: 50);
    [$customer, $address] = createCustomerWithAddress();

    $reservationService = app(PoolReservationService::class);
    $paymentService = app(PaymentSimulationService::class);

    $participant = $reservationService->joinPool($customer, $pool, $address, 5, 40000);

    expect((float) $participant->subtotal)->toBe(3000000.0)
        ->and((float) $participant->supplier_shipping_amount)->toBe(20000.0)
        ->and((float) $participant->customer_shipping_amount)->toBe(20000.0)
        ->and((float) $participant->total_amount)->toBe(3020000.0)
        ->and($pool->fresh()->current_quantity)->toBe(5);

    // Failed attempt keeps reservation active
    $tx1 = $paymentService->createAttempt($participant, 'VA_BCA');
    $paymentService->processAttempt($tx1, false);
    expect($tx1->fresh()->payment_status)->toBe(PaymentStatus::Failed)
        ->and($participant->fresh()->status)->toBe(ParticipantStatus::PendingPayment);

    // Retry succeeds and triggers MOQ_REACHED + notification
    $tx2 = $paymentService->createAttempt($participant->fresh(), 'VA_BCA');
    $paymentService->processAttempt($tx2, true);

    expect($tx2->fresh()->payment_status)->toBe(PaymentStatus::Paid)
        ->and($participant->fresh()->status)->toBe(ParticipantStatus::Paid)
        ->and($pool->fresh()->status)->toBe(PoolStatus::MoqReached)
        ->and(Notification::query()
            ->where('user_id', $supplier->user_id)
            ->where('notification_type', 'POOL_MOQ_REACHED')
            ->count())->toBe(1);
});

it('expires unpaid reservations and releases quota', function (): void {
    [, , $pool] = createPoolFixture(minQty: 5, targetQty: 10);
    [$customer, $address] = createCustomerWithAddress();

    $reservationService = app(PoolReservationService::class);
    $paymentService = app(PaymentSimulationService::class);

    $participant = $reservationService->joinPool($customer, $pool, $address, 4, 10000);
    $tx = $paymentService->createAttempt($participant, 'QRIS');

    $participant->update(['reservation_expires_at' => now()->subMinute()]);

    $expiredCount = $reservationService->expireReservations();

    expect($expiredCount)->toBe(1)
        ->and($participant->fresh()->status)->toBe(ParticipantStatus::Cancelled)
        ->and($tx->fresh()->payment_status)->toBe(PaymentStatus::Expired)
        ->and($pool->fresh()->current_quantity)->toBe(0);
});

it('handles delivery failure, 24h retry approval, idempotent refund, and supplier payout', function (): void {
    [$supplier, , $pool] = createPoolFixture(minQty: 2, targetQty: 10, shippingShare: 50);
    [$cust1, $addr1] = createCustomerWithAddress();
    [$cust2, $addr2] = createCustomerWithAddress();

    $reservationService = app(PoolReservationService::class);
    $paymentService = app(PaymentSimulationService::class);
    $deliveryService = app(DeliveryAndRefundService::class);
    $payoutService = app(PayoutService::class);

    $p1 = $reservationService->joinPool($cust1, $pool, $addr1, 2, 20000);
    $p2 = $reservationService->joinPool($cust2, $pool, $addr2, 3, 20000);

    $paymentService->processAttempt($paymentService->createAttempt($p1, 'VA_MANDIRI'), true);
    $paymentService->processAttempt($paymentService->createAttempt($p2, 'VA_MANDIRI'), true);

    $courier = ShippingCourier::query()->create([
        'courier_name' => 'JNE Cargo',
        'courier_type' => CourierType::Platform,
        'is_active' => true,
    ]);
    $pool->couriers()->attach($courier->id);

    $deliveryService->closePoolManually($pool);
    expect($pool->fresh()->status)->toBe(PoolStatus::Processing)
        ->and(Delivery::query()->whereIn('pool_participant_id', [$p1->id, $p2->id])->count())->toBe(2);

    // p1 succeeds delivery
    $d1 = Delivery::query()->where('pool_participant_id', $p1->id)->firstOrFail();
    $deliveryService->updateDeliveryStatus($d1, DeliveryStatus::Delivered, 'Diterima');
    expect($p1->fresh()->status)->toBe(ParticipantStatus::Completed);

    // p2 fails delivery and customer rejects retry -> idempotent refund
    $d2 = Delivery::query()->where('pool_participant_id', $p2->id)->firstOrFail();
    $deliveryService->updateDeliveryStatus($d2, DeliveryStatus::Failed, 'Alamat tidak ditemukan');
    $deliveryService->rejectRetry($d2->fresh(), isCustomer: true);

    expect($deliveryService->processRetriesAndRefunds())->toBe(1)
        ->and($deliveryService->processRetriesAndRefunds())->toBe(0)
        ->and(Refund::query()->count())->toBe(1)
        ->and($p2->fresh()->status)->toBe(ParticipantStatus::RefundPending)
        ->and($pool->fresh()->status)->toBe(PoolStatus::Processing);

    $refund = Refund::query()->first();
    expect($refund->refund_status)->toBe(RefundStatus::Processing)
        ->and($refund->completed_at)->toBeNull()
        ->and($refund->refund_reference)->toBeNull()
        ->and((float) $refund->refund_amount)->toBe(1810000.0); // 3 * 600k + 10k customer shipping

    Refund::query()->update(['processed_at' => now()->subMinutes(5)]);

    expect($deliveryService->completeProcessingRefunds())->toBe(1)
        ->and($refund->fresh()->refund_status)->toBe(RefundStatus::Completed)
        ->and($refund->fresh()->refund_reference)->not->toBeNull()
        ->and($p2->fresh()->status)->toBe(ParticipantStatus::Refunded)
        ->and($pool->fresh()->status)->toBe(PoolStatus::Completed);

    // Payout only counts p1 (completed), not p2 (refunded)
    $payoutAccount = SupplierPayoutAccount::query()->create([
        'supplier_id' => $supplier->id,
        'payment_type' => PayoutMethod::Bank,
        'provider_name' => 'BCA',
        'account_identifier' => '1234567890',
        'account_holder_name' => 'PT Sumber Bahan',
        'is_default' => true,
        'verification_status' => VerificationStatus::Verified,
    ]);

    $payout = $payoutService->createPoolPayout($pool->fresh(), $payoutAccount);
    expect($payout->payout_status)->toBe(PayoutStatus::Paid)
        ->and((float) $payout->amount)->toBe(1200000.0); // 2 * 600k
});
