<?php

use App\Enums\CourierType;
use App\Enums\DeliveryStatus;
use App\Enums\ParticipantStatus;
use App\Enums\PaymentStatus;
use App\Enums\PayoutMethod;
use App\Enums\PayoutStatus;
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
use App\Models\SupplierPayout;
use App\Models\SupplierPayoutAccount;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

/**
 * @return array{0: User, 1: Supplier, 2: Pool, 3: PoolParticipant, 4: SupplierPayoutAccount, 5: SupplierPayoutAccount}
 */
function payoutFixture(): array
{
    $user = User::factory()->create([
        'username' => 'supplier_payout_'.uniqid(),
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
        'start_at' => now()->subDays(3),
        'deadline' => now()->subDay(),
        'status' => PoolStatus::Completed,
    ]);

    $customerUser = User::factory()->create([
        'username' => 'cust_payout_'.uniqid(),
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
        'status' => ParticipantStatus::Completed,
        'reservation_expires_at' => now()->addHour(),
        'joined_at' => now()->subDays(2),
    ]);
    PoolParticipantTransaction::query()->create([
        'pool_participant_id' => $participant->id,
        'transaction_code' => 'TRX-SEA-PAYOUT01',
        'attempt_number' => 1,
        'amount' => 1210000,
        'payment_method' => 'QRIS',
        'payment_status' => PaymentStatus::Paid,
        'paid_at' => now()->subDays(2),
    ]);
    $courier = ShippingCourier::query()->create([
        'courier_name' => 'Armada Internal',
        'courier_code' => 'INT',
        'courier_type' => CourierType::Supplier,
        'supplier_id' => $supplier->id,
        'is_active' => true,
    ]);
    Delivery::query()->create([
        'pool_participant_id' => $participant->id,
        'courier_id' => $courier->id,
        'tracking_number' => 'INT-PAYOUT-01',
        'attempt_number' => 1,
        'shipping_cost' => 10000,
        'delivery_status' => DeliveryStatus::Delivered,
    ]);

    $verified = SupplierPayoutAccount::query()->create([
        'supplier_id' => $supplier->id,
        'payment_type' => PayoutMethod::Bank,
        'provider_name' => 'BCA',
        'account_identifier' => '1234567890',
        'is_default' => true,
        'verification_status' => VerificationStatus::Verified,
    ]);
    $pending = SupplierPayoutAccount::query()->create([
        'supplier_id' => $supplier->id,
        'payment_type' => PayoutMethod::EWallet,
        'provider_name' => 'GoPay',
        'account_identifier' => '081234567891',
        'is_default' => false,
        'verification_status' => VerificationStatus::Pending,
    ]);

    return [$user, $supplier, $pool, $participant, $verified, $pending];
}

it('menampilkan ringkasan dana dan akun milik supplier', function (): void {
    [$user, , , , $verified, $pending] = payoutFixture();

    $this->actingAs($user)
        ->get(route('supplier.payouts.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('supplier/payouts/index')
            ->where('summary.readyAmount', '1200000.00')
            ->where('summary.readyOrders', 1)
            ->where('summary.paidAmount', '0.00')
            ->where('accounts.0.id', $verified->id)
            ->where('accounts.1.id', $pending->id)
            ->where('filters.sort', 'desc'));
});

it('hanya menerima rekening bank/e-wallet dengan nomor numerik', function (): void {
    [$user] = payoutFixture();

    $this->actingAs($user)
        ->post(route('supplier.payout-accounts.store'), [
            'payment_type' => 'BANK',
            'provider_name' => 'BCA',
            'account_identifier' => 'abc-def',
        ])
        ->assertSessionHasErrors('account_identifier');

    $this->actingAs($user)
        ->post(route('supplier.payout-accounts.store'), [
            'payment_type' => 'QRIS',
            'provider_name' => 'QRIS',
            'account_identifier' => '123456789',
        ])
        ->assertSessionHasErrors('payment_type');

    $this->actingAs($user)
        ->post(route('supplier.payout-accounts.store'), [
            'payment_type' => 'E_WALLET',
            'provider_name' => 'DANA',
            'account_identifier' => '999888777666',
        ])
        ->assertRedirect();

    $account = SupplierPayoutAccount::query()
        ->where('account_identifier', '999888777666')
        ->firstOrFail();

    expect($account->payment_type)->toBe(PayoutMethod::EWallet)
        ->and($account->verification_status)->toBe(VerificationStatus::Pending)
        ->and($account->qris_image_path)->toBeNull();
});

it('membuat payout dengan kode harian dan idempoten per pool', function (): void {
    [$user, , $pool, , $verified] = payoutFixture();
    $key = (string) Str::uuid();

    $this->actingAs($user)
        ->post(route('supplier.payouts.store'), [
            'pool_id' => $pool->id,
            'payout_account_id' => $verified->id,
            'idempotency_key' => $key,
        ])
        ->assertRedirect(route('supplier.payouts.index'));

    $payout = SupplierPayout::query()->firstOrFail();

    expect($payout->payout_code)->toMatch('/^PAY-\d{8}-001$/')
        ->and($payout->payout_status)->toBe(PayoutStatus::Paid)
        ->and((float) $payout->amount)->toBe(1200000.0)
        ->and($payout->account_identifier_snapshot)->toBe('1234567890');

    $success = Notification::query()
        ->where('user_id', $user->id)
        ->where('notification_type', 'PAYOUT_PAID')
        ->firstOrFail();
    expect($success->message)->toContain('PAY-')
        ->and($success->message)->toContain('Pool Tepung Terigu')
        ->and($success->message)->toContain('Rp 1.200.000');

    $this->actingAs($user)
        ->post(route('supplier.payouts.store'), [
            'pool_id' => $pool->id,
            'payout_account_id' => $verified->id,
            'idempotency_key' => $key,
        ])
        ->assertRedirect();

    expect(SupplierPayout::query()->count())->toBe(1);
});

it('membuat notifikasi payout gagal saat pool belum selesai', function (): void {
    [$user, , $pool, , $verified] = payoutFixture();
    $pool->update(['status' => PoolStatus::Open]);

    $this->actingAs($user)
        ->post(route('supplier.payouts.store'), [
            'pool_id' => $pool->id,
            'payout_account_id' => $verified->id,
            'idempotency_key' => (string) Str::uuid(),
        ])
        ->assertSessionHasErrors('payout');

    $failure = Notification::query()
        ->where('user_id', $user->id)
        ->where('notification_type', 'PAYOUT_FAILED')
        ->firstOrFail();

    expect($failure->message)->toContain('pool belum selesai');
});

it('membuat notifikasi payout gagal saat akun tidak valid', function (): void {
    [$user, , $pool] = payoutFixture();
    $missingAccount = (string) Str::uuid();

    $this->actingAs($user)
        ->post(route('supplier.payouts.store'), [
            'pool_id' => $pool->id,
            'payout_account_id' => $missingAccount,
            'idempotency_key' => (string) Str::uuid(),
        ])
        ->assertSessionHasErrors('payout');

    $failure = Notification::query()
        ->where('user_id', $user->id)
        ->where('notification_type', 'PAYOUT_FAILED')
        ->firstOrFail();

    expect($failure->message)->toContain('rekening tujuan');
});

it('membuat notifikasi payout gagal saat melebihi limit transfer', function (): void {
    [$user, , $pool, $participant, $verified] = payoutFixture();
    $participant->update([
        'quantity' => 200,
        'subtotal' => 60000000,
        'total_amount' => 60020000,
    ]);

    $this->actingAs($user)
        ->post(route('supplier.payouts.store'), [
            'pool_id' => $pool->id,
            'payout_account_id' => $verified->id,
            'idempotency_key' => (string) Str::uuid(),
        ])
        ->assertSessionHasErrors('payout');

    $failure = Notification::query()
        ->where('user_id', $user->id)
        ->where('notification_type', 'PAYOUT_FAILED')
        ->firstOrFail();

    expect($failure->message)->toContain('melebihi limit transfer');
});

it('mengubah identifier mereset verifikasi dan menghapus akun secara soft delete', function (): void {
    [$user, , , , $verified] = payoutFixture();

    $this->actingAs($user)
        ->put(route('supplier.payout-accounts.update', $verified), [
            'account_identifier' => '999888777',
        ])
        ->assertRedirect();

    expect($verified->fresh()->verification_status)->toBe(VerificationStatus::Pending);

    $this->actingAs($user)
        ->delete(route('supplier.payout-accounts.destroy', $verified))
        ->assertRedirect();

    expect(SupplierPayoutAccount::query()->find($verified->id))->toBeNull()
        ->and(SupplierPayoutAccount::withTrashed()->find($verified->id)->trashed())->toBeTrue();
});

it('menerima filter urutan riwayat payout', function (): void {
    [$user] = payoutFixture();

    $this->actingAs($user)
        ->get(route('supplier.payouts.index', ['sort' => 'asc']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('filters.sort', 'asc'));
});
