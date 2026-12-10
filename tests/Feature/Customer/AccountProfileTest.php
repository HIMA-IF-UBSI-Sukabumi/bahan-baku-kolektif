<?php

use App\Enums\UserRole;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

/**
 * @return array{0: User, 1: Customer}
 */
function createAccountCustomer(string $name = 'Sari Wulandari', string $email = 'sari@dapurrotisari.id', string $username = 'sariroti_umkm'): array
{
    $user = User::factory()->create([
        'name' => $name,
        'email' => $email,
        'username' => $username,
        'role' => UserRole::Customer,
    ]);

    $customer = Customer::query()->create([
        'user_id' => $user->id,
        'full_name' => $name,
        'phone' => '081234567890',
    ]);

    return [$user, $customer];
}

test('guests are redirected to login when visiting account page', function () {
    $this->get(route('customer.account.index'))
        ->assertRedirect(route('login'));
});

test('non-customer users receive forbidden on account page', function (UserRole $role) {
    $user = User::factory()->create(['role' => $role]);

    $this->actingAs($user)
        ->get(route('customer.account.index'))
        ->assertForbidden();
})->with([
    'admin' => [UserRole::Admin],
    'supplier' => [UserRole::Supplier],
]);

test('customer can view own profile, addresses, and unread notification count', function () {
    [$user, $customer] = createAccountCustomer();

    $ownAddress = CustomerAddress::query()->create([
        'customer_id' => $customer->id,
        'label' => 'Rumah',
        'contact_name' => 'Sari Wulandari',
        'phone' => '081234567890',
        'province' => 'DKI Jakarta',
        'city' => 'Jakarta Barat',
        'district' => 'Kebon Jeruk',
        'postal_code' => '11530',
        'full_address' => 'Jl. Melati Raya No. 18',
        'note' => 'Gerbang coklat',
        'is_default' => true,
    ]);

    [$otherUser, $otherCustomer] = createAccountCustomer('Orang Lain', 'lain@example.com', 'oranglain');
    CustomerAddress::query()->create([
        'customer_id' => $otherCustomer->id,
        'label' => 'Kantor',
        'contact_name' => 'Orang Lain',
        'phone' => '081200000000',
        'province' => 'DKI Jakarta',
        'city' => 'Jakarta Selatan',
        'district' => 'Tebet',
        'full_address' => 'Jl. Rahasia',
        'is_default' => true,
    ]);

    Notification::query()->create([
        'user_id' => $user->id,
        'title' => 'Notif 1',
        'message' => 'A',
        'notification_type' => 'POOL_UPDATE',
        'is_read' => false,
    ]);
    Notification::query()->create([
        'user_id' => $user->id,
        'title' => 'Notif 2',
        'message' => 'B',
        'notification_type' => 'POOL_UPDATE',
        'is_read' => true,
    ]);
    Notification::query()->create([
        'user_id' => $otherUser->id,
        'title' => 'Notif lain',
        'message' => 'C',
        'notification_type' => 'POOL_UPDATE',
        'is_read' => false,
    ]);

    $this->actingAs($user)
        ->get(route('customer.account.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/account/index')
            ->where('tab', 'profil')
            ->where('profile.fullName', 'Sari Wulandari')
            ->where('profile.phone', '081234567890')
            ->where('profile.email', 'sari@dapurrotisari.id')
            ->where('profile.username', 'sariroti_umkm')
            ->where('notificationCount', 1)
            ->has('addresses', 1)
            ->where('addresses.0.id', $ownAddress->id)
            ->where('addresses.0.label', 'Rumah')
            ->where('addresses.0.isDefault', true));
});

test('customer can deep link to alamat tab', function () {
    [$user] = createAccountCustomer();

    $this->actingAs($user)
        ->get(route('customer.account.index', ['tab' => 'alamat']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/account/index')
            ->where('tab', 'alamat'));
});

test('customer can update full name and phone and the user name stays in sync', function () {
    [$user, $customer] = createAccountCustomer();

    $this->actingAs($user)
        ->put(route('customer.account.profile.update'), [
            'full_name' => 'Sari Wulandari Baru',
            'phone' => '0812-3456-7890',
            'email' => 'pengubah@example.com',
            'username' => 'pengubah',
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($customer->fresh()->full_name)->toBe('Sari Wulandari Baru')
        ->and($customer->fresh()->phone)->toBe('081234567890')
        ->and($user->fresh()->name)->toBe('Sari Wulandari Baru')
        ->and($user->fresh()->email)->toBe('sari@dapurrotisari.id')
        ->and($user->fresh()->username)->toBe('sariroti_umkm');
});

test('profile update rejects phone numbers shorter than ten digits', function () {
    [$user, $customer] = createAccountCustomer();

    $this->actingAs($user)
        ->put(route('customer.account.profile.update'), [
            'full_name' => 'Sari Wulandari',
            'phone' => '0812-345',
        ])
        ->assertSessionHasErrors('phone');

    expect($customer->fresh()->phone)->toBe('081234567890');
});

test('customer can upload a profile photo and the old file is removed', function () {
    Storage::fake('public');
    [$user, $customer] = createAccountCustomer();

    Storage::disk('public')->put('customer/avatars/old.jpg', 'old');
    $customer->update(['profile_img' => 'customer/avatars/old.jpg']);

    $this->actingAs($user)
        ->post(route('customer.account.photo.update'), [
            'photo' => UploadedFile::fake()->image('avatar.jpg', 400, 400),
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $newPath = $customer->fresh()->profile_img;

    expect($newPath)->not->toBeNull()
        ->and($newPath)->not->toBe('customer/avatars/old.jpg');

    Storage::disk('public')->assertExists($newPath);
    Storage::disk('public')->assertMissing('customer/avatars/old.jpg');
});

test('profile photo upload rejects non-image files', function () {
    Storage::fake('public');
    [$user, $customer] = createAccountCustomer();

    $this->actingAs($user)
        ->post(route('customer.account.photo.update'), [
            'photo' => UploadedFile::fake()->create('dokumen.pdf', 100, 'application/pdf'),
        ])
        ->assertSessionHasErrors('photo');

    expect($customer->fresh()->profile_img)->toBeNull();
});

test('account page exposes avatar url after upload', function () {
    Storage::fake('public');
    [$user, $customer] = createAccountCustomer();

    $this->actingAs($user)->post(route('customer.account.photo.update'), [
        'photo' => UploadedFile::fake()->image('avatar.jpg', 400, 400),
    ]);

    $path = $customer->fresh()->profile_img;

    $this->actingAs($user)
        ->get(route('customer.account.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('auth.user.avatar_url', Storage::disk('public')->url($path))
            ->where('profile.avatarUrl', Storage::disk('public')->url($path)));
});

test('password update requires the current password', function () {
    [$user] = createAccountCustomer();

    $this->actingAs($user)
        ->put(route('customer.account.password.update'), [
            'current_password' => 'password-salah',
            'password' => 'passwordBaru123',
            'password_confirmation' => 'passwordBaru123',
        ])
        ->assertSessionHasErrors('current_password');
});

test('password update validates minimum length and confirmation', function () {
    [$user] = createAccountCustomer();

    $this->actingAs($user)
        ->put(route('customer.account.password.update'), [
            'current_password' => 'password',
            'password' => 'pendek',
            'password_confirmation' => 'beda',
        ])
        ->assertSessionHasErrors('password');
});

test('customer can change password with the correct current password', function () {
    [$user] = createAccountCustomer();

    $this->actingAs($user)
        ->put(route('customer.account.password.update'), [
            'current_password' => 'password',
            'password' => 'passwordBaru123',
            'password_confirmation' => 'passwordBaru123',
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect(Hash::check('passwordBaru123', $user->fresh()->password))->toBeTrue();
});
