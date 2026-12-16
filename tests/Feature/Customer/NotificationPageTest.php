<?php

use App\Enums\ParticipantStatus;
use App\Enums\PoolStatus;
use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Category;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Notification;
use App\Models\Pool;
use App\Models\PoolParticipant;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function (): void {
    $this->withoutVite();
});

afterEach(function (): void {
    Carbon::setTestNow();
});

/** @return array{user: User, customer: Customer, pool: Pool, participant: PoolParticipant} */
function notificationPageFixture(): array
{
    $user = User::factory()->create(['role' => UserRole::Customer]);
    $customer = Customer::query()->create(['user_id' => $user->id, 'full_name' => 'Pelanggan Uji']);
    $supplierUser = User::factory()->create(['role' => UserRole::Supplier]);
    $supplier = Supplier::query()->create([
        'user_id' => $supplierUser->id,
        'business_name' => 'Supplier Uji',
        'contact_name' => 'Pemilik Uji',
        'verification_status' => VerificationStatus::Verified,
    ]);
    $category = Category::query()->create(['name' => 'Bahan Pokok', 'slug' => Str::uuid(), 'is_active' => true]);
    $product = Product::query()->create([
        'supplier_id' => $supplier->id,
        'category_id' => $category->id,
        'name' => 'Beras',
        'retail_price' => 100000,
        'stock_quantity' => 50,
        'unit' => 'karung',
        'is_active' => true,
    ]);
    $pool = Pool::query()->create([
        'product_id' => $product->id,
        'title' => 'Pool Beras',
        'retail_price_snapshot' => 100000,
        'pool_price' => 90000,
        'min_quantity' => 5,
        'target_quantity' => 20,
        'current_quantity' => 1,
        'supplier_shipping_share_percent' => 50,
        'start_at' => now()->subDay(),
        'deadline' => now()->addDays(3),
        'status' => PoolStatus::Open,
    ]);
    $address = CustomerAddress::query()->create([
        'customer_id' => $customer->id,
        'label' => 'Toko',
        'contact_name' => 'Pelanggan Uji',
        'phone' => '08123456789',
        'province' => 'Jawa Barat',
        'city' => 'Bandung',
        'district' => 'Coblong',
        'full_address' => 'Jl. Uji No. 1',
        'is_default' => true,
    ]);
    $participant = PoolParticipant::query()->create([
        'pool_id' => $pool->id,
        'customer_id' => $customer->id,
        'customer_address_id' => $address->id,
        'quantity' => 1,
        'unit_price_snapshot' => 90000,
        'subtotal' => 90000,
        'shipping_cost_snapshot' => 0,
        'supplier_shipping_amount' => 0,
        'customer_shipping_amount' => 0,
        'total_amount' => 90000,
        'status' => ParticipantStatus::PendingPayment,
        'reservation_expires_at' => now()->addMinutes(30),
        'joined_at' => now()->subDay(),
    ]);

    return compact('user', 'customer', 'pool', 'participant');
}

function createCustomerNotification(User $user, ?Pool $pool, string $type, array $overrides = []): Notification
{
    $notification = Notification::query()->create(array_merge([
        'user_id' => $user->id,
        'pool_id' => $pool?->id,
        'title' => $type,
        'message' => 'Pesan '.$type,
        'notification_type' => $type,
        'is_read' => false,
    ], $overrides));

    if (isset($overrides['created_at'])) {
        $notification->forceFill(['created_at' => $overrides['created_at']])->save();
    }

    return $notification->fresh();
}

test('guest is redirected and non customer roles are forbidden', function (): void {
    $this->get(route('customer.notifications.index'))->assertRedirect(route('login'));

    foreach ([UserRole::Admin, UserRole::Supplier] as $role) {
        $user = User::factory()->create(['role' => $role]);

        $this->actingAs($user)->get(route('customer.notifications.index'))->assertForbidden();
    }
});

test('feed is scoped to the signed in customer and exposes its pagination metadata', function (): void {
    ['user' => $user, 'pool' => $pool] = notificationPageFixture();
    $other = User::factory()->create(['role' => UserRole::Customer]);
    createCustomerNotification($user, $pool, 'PAYMENT_SUCCESS', ['created_at' => now()->subMinutes(3)]);
    createCustomerNotification($other, $pool, 'PAYMENT_SUCCESS');

    $this->actingAs($user)
        ->get(route('customer.notifications.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/notifications/index')
            ->has('notifications.data', 1)
            ->where('notifications.data.0.category', 'pool')
            ->where('notifications.data.0.url', route('customer.orders.payment', PoolParticipant::query()->firstOrFail()))
            ->where('unreadCount', 1)
            ->where('hasAny', true));
});

test('category and unread filters return only matching records and unknown types fall back to pool', function (): void {
    ['user' => $user, 'pool' => $pool] = notificationPageFixture();
    createCustomerNotification($user, $pool, 'PAYMENT_SUCCESS', ['created_at' => now()->subMinutes(3)]);
    createCustomerNotification($user, $pool, 'DELIVERY_SHIPPED');
    createCustomerNotification($user, $pool, 'REFUND_COMPLETED');
    createCustomerNotification($user, $pool, 'UNKNOWN_EVENT', ['created_at' => now()]);
    createCustomerNotification($user, $pool, 'PAYMENT_FAILED', ['is_read' => true]);

    $this->actingAs($user)
        ->get(route('customer.notifications.index', ['category' => 'pool', 'unread_only' => 1]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('notifications.data', 2)
            ->where('notifications.data.0.category', 'pool')
            ->where('notifications.data.0.type', 'UNKNOWN_EVENT')
            ->where('filters.category', 'pool')
            ->where('filters.unreadOnly', true)
            ->where('unreadCount', 4)
            ->where('hasAny', true));
});

test('filters stay available on partial reloads so pagination keeps the active filter', function (): void {
    ['user' => $user, 'pool' => $pool] = notificationPageFixture();
    createCustomerNotification($user, $pool, 'DELIVERY_SHIPPED');

    $this->actingAs($user)
        ->withHeaders([
            'X-Inertia-Partial-Component' => 'customer/notifications/index',
            'X-Inertia-Partial-Data' => 'notifications',
            'X-Inertia-Reset' => 'notifications',
        ])
        ->get(route('customer.notifications.index', ['category' => 'shipping', 'unread_only' => 1]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/notifications/index')
            ->where('filters.category', 'shipping')
            ->where('filters.unreadOnly', true));
});

test('feed paginates at fifteen and computes time groups from created timestamps', function (): void {
    ['user' => $user, 'pool' => $pool] = notificationPageFixture();
    Carbon::setTestNow(Carbon::parse('2026-12-16 12:00:00'));
    $now = now();

    foreach ([
        'Hari ini' => $now->copy()->subMinutes(5),
        'Kemarin' => $now->copy()->subDay()->addHour(),
        'Minggu ini' => $now->copy()->startOfWeek()->addHour(),
        'Lebih lama' => $now->copy()->startOfWeek()->subDay(),
    ] as $group => $createdAt) {
        createCustomerNotification($user, $pool, 'PAYMENT_SUCCESS', ['created_at' => $createdAt]);
    }

    $this->actingAs($user)
        ->get(route('customer.notifications.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('notifications.data.0.timeGroup', 'Hari ini')
            ->where('notifications.data.1.timeGroup', 'Kemarin')
            ->where('notifications.data.2.timeGroup', 'Minggu ini')
            ->where('notifications.data.3.timeGroup', 'Lebih lama'));

    for ($index = 0; $index < 12; $index++) {
        createCustomerNotification($user, $pool, 'PAYMENT_SUCCESS');
    }

    $this->actingAs($user)
        ->get(route('customer.notifications.index'))
        ->assertInertia(fn (Assert $page) => $page->has('notifications.data', 15));

    $this->actingAs($user)
        ->get(route('customer.notifications.index', ['page' => 2]))
        ->assertInertia(fn (Assert $page) => $page
            ->has('notifications.data', 1)
            ->where('notifications.current_page', 2));
});

test('mark read and mark all read are idempotent and never update another user notification', function (): void {
    ['user' => $user, 'pool' => $pool] = notificationPageFixture();
    $other = User::factory()->create(['role' => UserRole::Customer]);
    $notification = createCustomerNotification($user, $pool, 'PAYMENT_SUCCESS');
    $otherNotification = createCustomerNotification($other, $pool, 'PAYMENT_SUCCESS');

    $this->actingAs($user)
        ->from(route('customer.notifications.index'))
        ->patch(route('customer.notifications.read', $otherNotification))
        ->assertNotFound();

    $this->actingAs($user)
        ->from(route('customer.notifications.index'))
        ->patch(route('customer.notifications.read', $notification))
        ->assertRedirect(route('customer.notifications.index'));
    $readAt = $notification->fresh()->read_at;

    $this->actingAs($user)
        ->from(route('customer.notifications.index'))
        ->patch(route('customer.notifications.read', $notification))
        ->assertRedirect(route('customer.notifications.index'));

    expect($notification->fresh()->read_at->equalTo($readAt))->toBeTrue()
        ->and($otherNotification->fresh()->is_read)->toBeFalse();

    $this->actingAs($user)
        ->from(route('customer.notifications.index'))
        ->patch(route('customer.notifications.read-all'))
        ->assertRedirect(route('customer.notifications.index'));

    $this->assertDatabaseHas('notifications', [
        'id' => $otherNotification->id,
        'is_read' => false,
    ]);
    $this->assertDatabaseHas('notifications', [
        'id' => $notification->id,
        'is_read' => true,
    ]);
});

test('mark read endpoints enforce guest redirect and customer role', function (): void {
    ['user' => $customer, 'pool' => $pool] = notificationPageFixture();
    $notification = createCustomerNotification($customer, $pool, 'PAYMENT_SUCCESS');

    $this->patch(route('customer.notifications.read', $notification))->assertRedirect(route('login'));
    $this->patch(route('customer.notifications.read-all'))->assertRedirect(route('login'));

    foreach ([UserRole::Admin, UserRole::Supplier] as $role) {
        $user = User::factory()->create(['role' => $role]);

        $this->actingAs($user)
            ->patch(route('customer.notifications.read', $notification))
            ->assertForbidden();

        $this->actingAs($user)
            ->patch(route('customer.notifications.read-all'))
            ->assertForbidden();
    }
});

test('target urls follow notification type and participant state', function (): void {
    ['user' => $user, 'pool' => $pool, 'participant' => $participant] = notificationPageFixture();
    $participant->update(['status' => ParticipantStatus::DeliveryIssue]);
    createCustomerNotification($user, $pool, 'DELIVERY_FAILED');

    $this->actingAs($user)
        ->get(route('customer.notifications.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('notifications.data.0.url', route('customer.orders.delivery-retry', $participant))
            ->where('notifications.data.0.cta.label', 'Lihat Keputusan')
            ->where('notifications.data.0.cta.url', route('customer.orders.delivery-retry', $participant)));

    $participant->update(['status' => ParticipantStatus::Fulfilling]);
    createCustomerNotification($user, $pool, 'RETRY_APPROVED', ['created_at' => now()->addSecond()]);

    $this->actingAs($user)
        ->get(route('customer.notifications.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('notifications.data.0.url', route('customer.orders.show', $participant))
            ->where('notifications.data.0.cta', null));

    $participant->update(['status' => ParticipantStatus::PendingPayment]);
    createCustomerNotification($user, $pool, 'REFUND_CREATED', ['created_at' => now()->addSeconds(2)]);

    $this->actingAs($user)
        ->get(route('customer.notifications.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('notifications.data.0.url', route('customer.orders.show', $participant))
            ->where('notifications.data.0.cta', null));
});

test('participant-less notifications remain visible without a target URL', function (): void {
    ['user' => $user] = notificationPageFixture();
    createCustomerNotification($user, null, 'PAYMENT_FAILED');

    $this->actingAs($user)
        ->get(route('customer.notifications.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('notifications.data.0.url', null)
            ->where('notifications.data.0.category', 'pool'));
});

test('shared navbar preview contains at most five notifications for the customer', function (): void {
    ['user' => $user, 'pool' => $pool] = notificationPageFixture();
    $other = User::factory()->create(['role' => UserRole::Customer]);

    for ($index = 1; $index <= 6; $index++) {
        createCustomerNotification($user, $pool, 'PAYMENT_SUCCESS', ['title' => 'Pembaruan '.$index]);
    }
    createCustomerNotification($other, $pool, 'PAYMENT_SUCCESS', ['title' => 'Notifikasi orang lain']);

    $this->actingAs($user)
        ->get(route('customer.notifications.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->has('recentNotifications', 5)
            ->where('recentNotifications.0.title', 'Pembaruan 6')
            ->where('unreadNotificationsCount', 6));
});
