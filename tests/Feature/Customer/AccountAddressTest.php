<?php

use App\Enums\UserRole;
use App\Models\Customer;
use App\Models\CustomerAddress;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

/**
 * @return array{0: User, 1: Customer}
 */
function createAddressCustomer(string $name = 'Sari Wulandari', string $username = 'sariroti_umkm'): array
{
    $user = User::factory()->create([
        'name' => $name,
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

/**
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function addressPayload(array $overrides = []): array
{
    return array_merge([
        'label' => 'Rumah',
        'contact_name' => 'Sari Wulandari',
        'phone' => '0812-3456-7890',
        'province' => 'DKI Jakarta',
        'city' => 'Jakarta Barat',
        'district' => 'Kebon Jeruk',
        'postal_code' => '11530',
        'full_address' => 'Jl. Melati Raya No. 18',
        'note' => 'Gerbang coklat di samping toko',
        'is_default' => false,
    ], $overrides);
}

test('guests are redirected to login when storing an address', function () {
    $this->post(route('customer.account.addresses.store'), addressPayload())
        ->assertRedirect(route('login'));
});

test('first address is automatically the default address', function () {
    [$user, $customer] = createAddressCustomer();

    $this->actingAs($user)
        ->post(route('customer.account.addresses.store'), addressPayload())
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $address = $customer->addresses()->sole();

    expect($address->is_default)->toBeTrue()
        ->and($address->phone)->toBe('081234567890')
        ->and($address->label)->toBe('Rumah');
});

test('a second address keeps the existing default when not marked as default', function () {
    [$user, $customer] = createAddressCustomer();
    $first = CustomerAddress::query()->create([
        ...addressPayload(),
        'customer_id' => $customer->id,
        'is_default' => true,
    ]);

    $this->actingAs($user)
        ->post(route('customer.account.addresses.store'), addressPayload([
            'label' => 'Gudang',
            'full_address' => 'Jl. Kemanggisan Ilir III No. 42',
        ]))
        ->assertSessionHasNoErrors();

    expect($first->fresh()->is_default)->toBeTrue()
        ->and($customer->addresses()->where('label', 'Gudang')->sole()->is_default)->toBeFalse();
});

test('marking a new address as default clears the previous default', function () {
    [$user, $customer] = createAddressCustomer();
    $first = CustomerAddress::query()->create([
        ...addressPayload(),
        'customer_id' => $customer->id,
        'is_default' => true,
    ]);

    $this->actingAs($user)
        ->post(route('customer.account.addresses.store'), addressPayload([
            'label' => 'Kantor',
            'is_default' => true,
        ]))
        ->assertSessionHasNoErrors();

    expect($first->fresh()->is_default)->toBeFalse()
        ->and($customer->addresses()->where('label', 'Kantor')->sole()->is_default)->toBeTrue()
        ->and($customer->addresses()->where('is_default', true)->count())->toBe(1);
});

test('customer can update an address', function () {
    [$user, $customer] = createAddressCustomer();
    $address = CustomerAddress::query()->create([
        ...addressPayload(),
        'customer_id' => $customer->id,
        'is_default' => true,
    ]);

    $this->actingAs($user)
        ->put(route('customer.account.addresses.update', $address), addressPayload([
            'label' => 'Rumah Baru',
            'contact_name' => 'Sari Baru',
            'full_address' => 'Jl. Baru No. 1',
        ]))
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($address->fresh())
        ->label->toBe('Rumah Baru')
        ->contact_name->toBe('Sari Baru')
        ->full_address->toBe('Jl. Baru No. 1')
        ->is_default->toBeTrue();
});

test('address validation rejects incomplete data', function (array $payload, string $errors) {
    [$user] = createAddressCustomer();

    $this->actingAs($user)
        ->post(route('customer.account.addresses.store'), $payload)
        ->assertSessionHasErrors($errors);
})->with([
    'missing label' => [addressPayload(['label' => '']), 'label'],
    'missing contact name' => [addressPayload(['contact_name' => '']), 'contact_name'],
    'short phone' => [addressPayload(['phone' => '0812-345']), 'phone'],
    'missing full address' => [addressPayload(['full_address' => '']), 'full_address'],
    'invalid postal code' => [addressPayload(['postal_code' => '115']), 'postal_code'],
]);

test('addresses appear on the account page for the owning customer', function () {
    [$user, $customer] = createAddressCustomer();
    CustomerAddress::query()->create([
        ...addressPayload(),
        'customer_id' => $customer->id,
        'is_default' => true,
    ]);

    $this->actingAs($user)
        ->get(route('customer.account.index', ['tab' => 'alamat']))
        ->assertInertia(fn (Assert $page) => $page
            ->where('tab', 'alamat')
            ->has('addresses', 1)
            ->where('addresses.0.label', 'Rumah')
            ->where('addresses.0.isDefault', true));
});

test('customer can mark another address as the default', function () {
    [$user, $customer] = createAddressCustomer();
    $first = CustomerAddress::query()->create([
        ...addressPayload(),
        'customer_id' => $customer->id,
        'is_default' => true,
    ]);
    $second = CustomerAddress::query()->create([
        ...addressPayload(['label' => 'Kantor']),
        'customer_id' => $customer->id,
        'is_default' => false,
    ]);

    $this->actingAs($user)
        ->patch(route('customer.account.addresses.make-default', $second))
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($first->fresh()->is_default)->toBeFalse()
        ->and($second->fresh()->is_default)->toBeTrue()
        ->and($customer->addresses()->where('is_default', true)->count())->toBe(1);
});

test('deleting the default address promotes another address to default', function () {
    [$user, $customer] = createAddressCustomer();
    $first = CustomerAddress::query()->create([
        ...addressPayload(),
        'customer_id' => $customer->id,
        'is_default' => true,
    ]);
    $second = CustomerAddress::query()->create([
        ...addressPayload(['label' => 'Kantor']),
        'customer_id' => $customer->id,
        'is_default' => false,
    ]);

    $this->actingAs($user)
        ->delete(route('customer.account.addresses.destroy', $first))
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($first->fresh())->toBeNull()
        ->and($second->fresh()->is_default)->toBeTrue();
});

test('deleting the last address leaves the customer with an empty address list', function () {
    [$user, $customer] = createAddressCustomer();
    $address = CustomerAddress::query()->create([
        ...addressPayload(),
        'customer_id' => $customer->id,
        'is_default' => true,
    ]);

    $this->actingAs($user)
        ->delete(route('customer.account.addresses.destroy', $address))
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($customer->addresses()->count())->toBe(0);

    $this->actingAs($user)
        ->get(route('customer.account.index', ['tab' => 'alamat']))
        ->assertInertia(fn (Assert $page) => $page->has('addresses', 0));
});

test('customer cannot modify another customer address', function () {
    [$user] = createAddressCustomer('Sari Wulandari', 'sariroti_umkm');
    [, $otherCustomer] = createAddressCustomer('Orang Lain', 'oranglain');
    $otherAddress = CustomerAddress::query()->create([
        ...addressPayload(),
        'customer_id' => $otherCustomer->id,
        'is_default' => true,
    ]);

    $this->actingAs($user)
        ->put(route('customer.account.addresses.update', $otherAddress), addressPayload(['label' => 'Bajakan']))
        ->assertNotFound();

    $this->actingAs($user)
        ->patch(route('customer.account.addresses.make-default', $otherAddress))
        ->assertNotFound();

    $this->actingAs($user)
        ->delete(route('customer.account.addresses.destroy', $otherAddress))
        ->assertNotFound();

    expect($otherAddress->fresh())
        ->label->toBe('Rumah')
        ->is_default->toBeTrue();
});
