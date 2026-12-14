<?php

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Customer;
use App\Models\Supplier;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

function validCustomerPayload(array $overrides = []): array
{
    return array_merge([
        'role' => 'customer',
        'username' => 'dapur_roti_sari',
        'email' => 'sari@dapurroti.id',
        'password' => 'RotiEnak2026!',
        'password_confirmation' => 'RotiEnak2026!',
        'terms' => 'on',
        'full_name' => 'Sari Wulandari',
        'phone' => '081234567890',
    ], $overrides);
}

it('renders the register page', function (): void {
    $this->get(route('register'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('register/index'));
});

it('renders the login page', function (): void {
    $this->get(route('login'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('login/index'));
});

it('renders the dashboard for admin users', function (): void {
    $user = User::factory()->create([
        'role' => UserRole::Admin,
    ]);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('dashboard/index'));
});

it('redirects guests away from the dashboard', function (): void {
    $this->get(route('dashboard'))->assertRedirect(route('login'));
});

it('registers a customer account', function (): void {
    $this->post(route('register.store'), validCustomerPayload())
        ->assertRedirect(route('home', absolute: false))
        ->assertRedirect(route('customer.pools.index'))
        ->assertSessionHas('success');

    $user = User::query()->where('username', 'dapur_roti_sari')->firstOrFail();

    $this->assertAuthenticatedAs($user);

    expect($user->role)->toBe(UserRole::Customer)
        ->and($user->name)->toBe('Sari Wulandari')
        ->and($user->email)->toBe('sari@dapurroti.id');

    $customer = Customer::query()->where('user_id', $user->id)->first();
    expect($customer)->not->toBeNull()
        ->and($customer->full_name)->toBe('Sari Wulandari')
        ->and($customer->phone)->toBe('081234567890');
});

it('registers a supplier account pending verification', function (): void {
    $this->post(route('register.store'), [
        'role' => 'supplier',
        'username' => 'sumber_pangan_jaya',
        'email' => 'kontak@sumberpangan.co.id',
        'password' => 'PanganJaya2026!',
        'password_confirmation' => 'PanganJaya2026!',
        'terms' => 'on',
        'business_name' => 'CV Sumber Pangan Jaya',
        'contact_name' => 'Hendra Wijaya',
        'business_email' => 'sales@sumberpangan.co.id',
        'business_phone' => '02155508899',
    ])->assertRedirect(route('supplier.dashboard', absolute: false));

    $user = User::query()->where('username', 'sumber_pangan_jaya')->firstOrFail();
    expect($user->role)->toBe(UserRole::Supplier)
        ->and($user->name)->toBe('CV Sumber Pangan Jaya');

    $supplier = Supplier::query()->where('user_id', $user->id)->first();
    expect($supplier)->not->toBeNull()
        ->and($supplier->business_name)->toBe('CV Sumber Pangan Jaya')
        ->and($supplier->contact_name)->toBe('Hendra Wijaya')
        ->and($supplier->verification_status)->toBe(VerificationStatus::Pending);
});

it('stores empty optional fields as null', function (): void {
    $this->post(route('register.store'), validCustomerPayload(['phone' => '']))
        ->assertRedirect(route('home', absolute: false));
        ->assertRedirect(route('customer.pools.index'));

    $user = User::query()->where('username', 'dapur_roti_sari')->firstOrFail();
    $customer = Customer::query()->where('user_id', $user->id)->firstOrFail();

    expect($customer->phone)->toBeNull();
});

it('stores empty supplier optional fields as null', function (): void {
    $this->post(route('register.store'), [
        'role' => 'supplier',
        'username' => 'sumber_pangan_jaya',
        'email' => 'kontak@sumberpangan.co.id',
        'password' => 'PanganJaya2026!',
        'password_confirmation' => 'PanganJaya2026!',
        'terms' => 'on',
        'business_name' => 'CV Sumber Pangan Jaya',
        'contact_name' => 'Hendra Wijaya',
        'business_email' => '',
        'business_phone' => '',
    ])->assertRedirect(route('supplier.dashboard', absolute: false));

    $supplier = Supplier::query()->firstOrFail();

    expect($supplier->business_email)->toBeNull()
        ->and($supplier->phone)->toBeNull();
});

it('rolls back the user when the profile row cannot be created', function (): void {
    Customer::creating(function (): void {
        throw new RuntimeException('forced customer failure');
    });

    $this->post(route('register.store'), validCustomerPayload());

    expect(User::query()->count())->toBe(0)
        ->and(Customer::query()->count())->toBe(0);
});

it('rejects a duplicate username', function (): void {
    User::factory()->create(['username' => 'dapur_roti_sari']);

    $this->post(route('register.store'), validCustomerPayload())
        ->assertSessionHasErrors('username');

    expect(User::query()->count())->toBe(1);
});

it('rejects a duplicate email', function (): void {
    User::factory()->create(['email' => 'sari@dapurroti.id']);

    $this->post(route('register.store'), validCustomerPayload())
        ->assertSessionHasErrors('email');

    expect(User::query()->count())->toBe(1);
});

it('rejects a mismatched password confirmation', function (): void {
    $this->post(route('register.store'), validCustomerPayload([
        'password_confirmation' => 'BedaPassword2026!',
    ]))->assertSessionHasErrors('password');

    expect(User::query()->count())->toBe(0);
});

it('rejects a password shorter than eight characters', function (): void {
    $this->post(route('register.store'), validCustomerPayload([
        'password' => 'pendek',
        'password_confirmation' => 'pendek',
    ]))->assertSessionHasErrors('password');

    expect(User::query()->count())->toBe(0);
});

it('requires supplier fields when registering a supplier', function (): void {
    $this->post(route('register.store'), [
        'role' => 'supplier',
        'username' => 'sumber_pangan_jaya',
        'email' => 'kontak@sumberpangan.co.id',
        'password' => 'PanganJaya2026!',
        'password_confirmation' => 'PanganJaya2026!',
        'terms' => 'on',
    ])->assertSessionHasErrors(['business_name', 'contact_name']);

    expect(User::query()->count())->toBe(0);
});

it('rejects an unknown role', function (): void {
    $this->post(route('register.store'), validCustomerPayload(['role' => 'admin']))
        ->assertSessionHasErrors('role');

    expect(User::query()->count())->toBe(0);
});

it('requires the terms to be accepted', function (): void {
    $payload = validCustomerPayload();
    unset($payload['terms']);

    $this->post(route('register.store'), $payload)
        ->assertSessionHasErrors('terms');

    expect(User::query()->count())->toBe(0);
});

it('rejects an explicitly false terms value', function (): void {
    $this->post(route('register.store'), validCustomerPayload(['terms' => false]))
        ->assertSessionHasErrors('terms');

    expect(User::query()->count())->toBe(0);
});
