<?php

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Notification;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

/**
 * @return array{0: User, 1: Supplier}
 */
function supplierAccountFixture(): array
{
    $user = User::factory()->create([
        'username' => 'supplier_account_'.uniqid(),
        'name' => 'CV Sumber Pangan Jaya',
        'email' => 'supplier-account-'.uniqid().'@example.test',
        'password' => 'user1234',
        'role' => UserRole::Supplier,
    ]);
    $supplier = Supplier::query()->create([
        'user_id' => $user->id,
        'business_name' => 'CV Sumber Pangan Jaya',
        'contact_name' => 'Budi Santoso',
        'business_email' => 'budi@example.test',
        'phone' => '081234567890',
        'address' => 'Jl. Utama No. 1',
        'verification_status' => VerificationStatus::Verified,
    ]);

    return [$user, $supplier];
}

it('menampilkan halaman profil supplier dengan tab profil', function (): void {
    [$user] = supplierAccountFixture();

    Notification::query()->create([
        'user_id' => $user->id,
        'title' => 'Pengiriman Gagal',
        'message' => 'Pesanan Anda gagal dikirim.',
        'notification_type' => 'DELIVERY_FAILED',
        'is_read' => false,
    ]);

    $this->actingAs($user)
        ->get(route('supplier.profile.show'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('supplier/account/index')
            ->where('tab', 'profil')
            ->where('profile.fullName', $user->name)
            ->where('profile.email', $user->email)
            ->where('profile.username', $user->username));
});

it('menampilkan tab profil bisnis dari query', function (): void {
    [$user, $supplier] = supplierAccountFixture();

    $this->actingAs($user)
        ->get(route('supplier.profile.show', ['tab' => 'business']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('supplier/account/index')
            ->where('tab', 'business')
            ->where('businessProfile.businessName', $supplier->business_name)
            ->where('businessProfile.contactName', $supplier->contact_name));
});

it('memperbarui nama user dan data bisnis supplier', function (): void {
    [$user, $supplier] = supplierAccountFixture();
    $username = $user->username;
    $email = $user->email;

    $this->actingAs($user)
        ->put(route('supplier.profile.update'), [
            'name' => 'Budi Santoso',
        ])
        ->assertRedirect();

    $this->actingAs($user)
        ->put(route('supplier.profile.business.update'), [
            'business_name' => 'CV Sumber Baru',
            'contact_name' => 'Budi Santoso',
            'business_email' => 'bisnis@example.test',
            'phone' => '081999888777',
            'address' => 'Jl. Baru No. 2',
        ])
        ->assertRedirect();

    expect($user->fresh()->name)->toBe('Budi Santoso')
        ->and($user->fresh()->username)->toBe($username)
        ->and($user->fresh()->email)->toBe($email)
        ->and($supplier->fresh()->business_name)->toBe('CV Sumber Baru')
        ->and($supplier->fresh()->phone)->toBe('081999888777');
});

it('menolak telepon bisnis bukan digit 10-15', function (): void {
    [$user] = supplierAccountFixture();

    $this->actingAs($user)
        ->put(route('supplier.profile.business.update'), [
            'business_name' => 'CV Sumber Baru',
            'contact_name' => 'Budi',
            'phone' => '081-999',
        ])
        ->assertSessionHasErrors('phone');
});

it('mengunggah banner profil bisnis', function (): void {
    [$user, $supplier] = supplierAccountFixture();
    Storage::fake('public');
    $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2eSwAAAAASUVORK5CYII=');

    $this->actingAs($user)
        ->post(route('supplier.profile.banner.update'), [
            'banner' => UploadedFile::fake()->createWithContent('banner.png', $png),
        ])
        ->assertRedirect();

    expect($supplier->fresh()->banner_img)->not->toBeNull();
});

it('memperbarui kata sandi supplier', function (): void {
    [$user] = supplierAccountFixture();

    $this->actingAs($user)
        ->put(route('supplier.profile.password.update'), [
            'current_password' => 'user1234',
            'password' => 'password-baru',
            'password_confirmation' => 'password-baru',
        ])
        ->assertRedirect();

    expect(Hash::check('password-baru', $user->fresh()->password))->toBeTrue();
});

it('menampilkan dan menandai notifikasi supplier', function (): void {
    [$user] = supplierAccountFixture();

    $notification = Notification::query()->create([
        'user_id' => $user->id,
        'title' => 'Pengiriman Gagal',
        'message' => 'Pesanan gagal dikirim.',
        'notification_type' => 'DELIVERY_FAILED',
        'is_read' => false,
    ]);

    $this->actingAs($user)
        ->get(route('supplier.notifications.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('supplier/notifications/index')
            ->where('unreadCount', 1)
            ->where('notifications.data.0.id', $notification->id)
            ->where('notifications.data.0.url', route('supplier.retry-decisions.index')));

    $this->actingAs($user)
        ->patch(route('supplier.notifications.read', $notification))
        ->assertRedirect();

    expect($notification->fresh()->is_read)->toBeTrue();
});

it('memetakan tipe notifikasi supplier ke halaman supplier', function (): void {
    [$user] = supplierAccountFixture();

    foreach (['DELIVERY_FAILED', 'DELIVERY_SHIPPED', 'REFUND_CREATED', 'POOL_MOQ_REACHED'] as $type) {
        Notification::query()->create([
            'user_id' => $user->id,
            'title' => $type,
            'message' => 'Notifikasi '.$type,
            'notification_type' => $type,
            'is_read' => true,
        ]);
    }

    $this->actingAs($user)
        ->get(route('supplier.notifications.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('notifications.data.0.url', route('supplier.pools.index'))
            ->where('notifications.data.1.url', route('supplier.deliveries.index'))
            ->where('notifications.data.2.url', route('supplier.deliveries.index'))
            ->where('notifications.data.3.url', route('supplier.retry-decisions.index')));
});

it('menandai semua notifikasi supplier sebagai dibaca', function (): void {
    [$user] = supplierAccountFixture();

    Notification::query()->create([
        'user_id' => $user->id,
        'title' => 'Notifikasi 1',
        'message' => 'Pesan 1',
        'notification_type' => 'POOL_MOQ_REACHED',
        'is_read' => false,
    ]);
    Notification::query()->create([
        'user_id' => $user->id,
        'title' => 'Notifikasi 2',
        'message' => 'Pesan 2',
        'notification_type' => 'DELIVERY_SHIPPED',
        'is_read' => false,
    ]);

    $this->actingAs($user)
        ->patch(route('supplier.notifications.read-all'))
        ->assertRedirect();

    expect(Notification::query()->where('user_id', $user->id)->where('is_read', false)->count())->toBe(0);
});
