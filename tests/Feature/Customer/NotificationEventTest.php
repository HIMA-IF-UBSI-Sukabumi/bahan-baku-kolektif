<?php

use App\Enums\CourierType;
use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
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
use App\Models\PoolParticipant;
use App\Models\PoolParticipantTransaction;
use App\Models\Product;
use App\Models\Refund;
use App\Models\ShippingCourier;
use App\Models\Supplier;
use App\Models\User;
use App\Services\DeliveryAndRefundService;
use App\Services\PaymentSimulationService;
use App\Services\PoolReservationService;
use Illuminate\Support\Str;

/** @return array{user: User, supplierUser: User, customer: Customer, pool: Pool, participant: PoolParticipant, courier: ShippingCourier} */
function notificationEventFixture(array $overrides = []): array
{
    $user = User::factory()->create(['role' => UserRole::Customer]);
    $customer = Customer::query()->create(['user_id' => $user->id, 'full_name' => 'Pelanggan Event']);
    $supplierUser = User::factory()->create(['role' => UserRole::Supplier]);
    $supplier = Supplier::query()->create([
        'user_id' => $supplierUser->id,
        'business_name' => 'Supplier Event',
        'contact_name' => 'Pemilik Event',
        'verification_status' => VerificationStatus::Verified,
    ]);
    $category = Category::query()->create(['name' => 'Sembako', 'slug' => Str::uuid(), 'is_active' => true]);
    $product = Product::query()->create([
        'supplier_id' => $supplier->id,
        'category_id' => $category->id,
        'name' => 'Tepung',
        'retail_price' => 300000,
        'stock_quantity' => 100,
        'unit' => 'karung',
        'is_active' => true,
    ]);
    $pool = Pool::query()->create([
        'product_id' => $product->id,
        'title' => 'Pool Tepung',
        'retail_price_snapshot' => 300000,
        'pool_price' => 250000,
        'min_quantity' => 5,
        'target_quantity' => 20,
        'current_quantity' => 2,
        'supplier_shipping_share_percent' => 50,
        'start_at' => now()->subDay(),
        'deadline' => now()->addDays(3),
        'status' => PoolStatus::Locked,
    ]);
    $address = CustomerAddress::query()->create([
        'customer_id' => $customer->id,
        'label' => 'Toko',
        'contact_name' => 'Pelanggan Event',
        'phone' => '08123456789',
        'province' => 'Jawa Barat',
        'city' => 'Bandung',
        'district' => 'Coblong',
        'full_address' => 'Jl. Event No. 1',
        'is_default' => true,
    ]);
    $participant = PoolParticipant::query()->create(array_merge([
        'pool_id' => $pool->id,
        'customer_id' => $customer->id,
        'customer_address_id' => $address->id,
        'quantity' => 2,
        'unit_price_snapshot' => 250000,
        'subtotal' => 500000,
        'shipping_cost_snapshot' => 40000,
        'supplier_shipping_amount' => 20000,
        'customer_shipping_amount' => 20000,
        'total_amount' => 520000,
        'status' => ParticipantStatus::PendingPayment,
        'reservation_expires_at' => now()->addMinutes(30),
        'joined_at' => now()->subMinutes(20),
    ], $overrides));
    $courier = ShippingCourier::query()->create([
        'supplier_id' => $supplier->id,
        'courier_name' => 'Kurir Uji',
        'courier_code' => 'KUJI',
        'courier_type' => CourierType::Supplier,
        'is_active' => true,
    ]);
    $pool->couriers()->attach($courier->id);

    return compact('user', 'supplierUser', 'customer', 'pool', 'participant', 'courier');
}

function notificationEventTransaction(PoolParticipant $participant, PaymentStatus $status = PaymentStatus::Pending): PoolParticipantTransaction
{
    return PoolParticipantTransaction::query()->create([
        'pool_participant_id' => $participant->id,
        'transaction_code' => 'TRX-'.strtoupper(Str::random(12)),
        'attempt_number' => (int) $participant->transactions()->max('attempt_number') + 1,
        'amount' => $participant->total_amount,
        'payment_method' => 'QRIS',
        'payment_status' => $status,
        'paid_at' => $status === PaymentStatus::Paid ? now() : null,
    ]);
}

function notificationEventDelivery(
    PoolParticipant $participant,
    ShippingCourier $courier,
    DeliveryStatus $status,
    array $overrides = [],
): Delivery {
    return Delivery::query()->create(array_merge([
        'pool_participant_id' => $participant->id,
        'courier_id' => $courier->id,
        'tracking_number' => 'TRK-'.strtoupper(Str::random(10)),
        'attempt_number' => (int) $participant->deliveries()->max('attempt_number') + 1,
        'shipping_cost' => 20000,
        'delivery_status' => $status,
        'retry_decision_deadline' => now()->addDay(),
    ], $overrides));
}

test('payment success and failure notify only the customer once per finalized attempt', function (): void {
    ['user' => $successUser, 'participant' => $successfulParticipant] = notificationEventFixture();
    $successAttempt = notificationEventTransaction($successfulParticipant);
    app(PaymentSimulationService::class)->processAttempt($successAttempt, true);

    expect(Notification::query()->where('user_id', $successUser->id)->where('notification_type', 'PAYMENT_SUCCESS')->count())->toBe(1);

    ['user' => $failureUser, 'participant' => $failedParticipant] = notificationEventFixture();
    $failedAttempt = notificationEventTransaction($failedParticipant);
    app(PaymentSimulationService::class)->processAttempt($failedAttempt, false);

    expect(Notification::query()->where('user_id', $failureUser->id)->where('notification_type', 'PAYMENT_FAILED')->count())->toBe(1)
        ->and(Notification::query()->where('user_id', $successUser->id)->where('notification_type', 'PAYMENT_SUCCESS')->count())->toBe(1);
});

test('reservation expiry notifies the customer and scheduled reminders deduplicate', function (): void {
    ['user' => $user, 'participant' => $participant] = notificationEventFixture([
        'reservation_expires_at' => now()->subMinute(),
    ]);
    $reservationService = app(PoolReservationService::class);

    expect($reservationService->expireParticipant($participant))->toBeTrue()
        ->and(Notification::query()->where('user_id', $user->id)->where('notification_type', 'PAYMENT_EXPIRED')->count())->toBe(1);

    ['user' => $reminderUser, 'participant' => $reminderParticipant] = notificationEventFixture([
        'reservation_expires_at' => now()->addMinutes(5),
        'joined_at' => now()->subMinutes(25),
    ]);

    $this->artisan('app:send-reservation-reminders')
        ->expectsOutput('Sent 1 reservation reminder(s).')
        ->assertExitCode(0);
    $this->artisan('app:send-reservation-reminders')
        ->expectsOutput('Sent 0 reservation reminder(s).')
        ->assertExitCode(0);

    expect(Notification::query()->where('user_id', $reminderUser->id)->where('notification_type', 'RESERVATION_EXPIRING')->count())->toBe(1);
});

test('shipment and delivery transitions create a single notification for each customer event', function (): void {
    ['user' => $user, 'participant' => $participant, 'courier' => $courier] = notificationEventFixture([
        'status' => ParticipantStatus::Fulfilling,
    ]);
    $delivery = notificationEventDelivery($participant, $courier, DeliveryStatus::Pending);
    $service = app(DeliveryAndRefundService::class);

    $service->updateDeliveryStatus($delivery, DeliveryStatus::Shipped);
    $service->updateDeliveryStatus($delivery->fresh(), DeliveryStatus::InTransit);
    $service->updateDeliveryStatus($delivery->fresh(), DeliveryStatus::Delivered);

    expect(Notification::query()->where('user_id', $user->id)->where('notification_type', 'DELIVERY_SHIPPED')->count())->toBe(1)
        ->and(Notification::query()->where('user_id', $user->id)->where('notification_type', 'DELIVERY_DELIVERED')->count())->toBe(1)
        ->and(Notification::query()->where('user_id', $user->id)->where('notification_type', 'DELIVERY_FAILED')->count())->toBe(0);
});

test('delivery failure keeps its existing customer notice without creating duplicates', function (): void {
    ['user' => $user, 'participant' => $participant, 'courier' => $courier] = notificationEventFixture([
        'status' => ParticipantStatus::Fulfilling,
    ]);
    $delivery = notificationEventDelivery($participant, $courier, DeliveryStatus::Pending);
    $service = app(DeliveryAndRefundService::class);

    $service->updateDeliveryStatus($delivery, DeliveryStatus::Failed);
    $service->updateDeliveryStatus($delivery->fresh(), DeliveryStatus::Failed);

    expect(Notification::query()
        ->where('user_id', $user->id)
        ->where('notification_type', 'DELIVERY_FAILED')
        ->count())->toBe(1);
});

test('replacement delivery and refund lifecycle notify the customer', function (): void {
    ['user' => $user, 'participant' => $participant, 'courier' => $courier] = notificationEventFixture([
        'status' => ParticipantStatus::DeliveryIssue,
    ]);
    $paidTransaction = notificationEventTransaction($participant, PaymentStatus::Paid);
    $failedDelivery = notificationEventDelivery($participant, $courier, DeliveryStatus::Failed, [
        'customer_retry_approved_at' => now(),
        'supplier_retry_approved_at' => now(),
        'failed_at' => now(),
    ]);

    app(DeliveryAndRefundService::class)->createDelivery($participant, $courier, '20000', $failedDelivery);
    expect(Notification::query()->where('user_id', $user->id)->where('notification_type', 'RETRY_APPROVED')->count())->toBe(1);

    $participant->update(['status' => ParticipantStatus::DeliveryIssue]);
    $refundDelivery = notificationEventDelivery($participant, $courier, DeliveryStatus::Failed, [
        'failed_at' => now(),
    ]);
    $deliveryService = app(DeliveryAndRefundService::class);
    $deliveryService->decideRetryAsSupplier($refundDelivery, false);

    $refund = Refund::query()->where('failed_delivery_id', $refundDelivery->id)->firstOrFail();
    expect(Notification::query()->where('user_id', $user->id)->where('notification_type', 'REFUND_CREATED')->count())->toBe(1);

    $refund->update([
        'refund_status' => RefundStatus::Processing,
        'processed_at' => now()->subMinutes(3),
    ]);
    $deliveryService->completeProcessingRefunds();

    expect(Notification::query()->where('user_id', $user->id)->where('notification_type', 'REFUND_COMPLETED')->count())->toBe(1)
        ->and($paidTransaction->fresh()->payment_status)->toBe(PaymentStatus::Paid);
});
