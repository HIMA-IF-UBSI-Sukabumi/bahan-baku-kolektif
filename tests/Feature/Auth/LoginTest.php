<?php

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

test('login page can be rendered', function () {
    $response = $this->get(route('login'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('login/index'));
});

test('users are redirected to the destination for their role after login', function (UserRole $role, string $expectedRoute) {
    $user = User::factory()->create([
        'password' => 'password123',
        'role' => $role,
    ]);

    $response = $this->post(route('login.store'), [
        'username' => $user->username,
        'password' => 'password123',
    ]);

    $this->assertAuthenticatedAs($user);
    $response->assertRedirect(route($expectedRoute, absolute: false));
})->with([
    'admin' => [UserRole::Admin, 'dashboard'],
    'supplier' => [UserRole::Supplier, 'supplier.dashboard'],
    'customer' => [UserRole::Customer, 'home'],
]);
    $response->assertRedirect(route('customer.pools.index', absolute: false));
});

test('users are redirected to intended page after login', function () {
    $user = User::factory()->create([
        'password' => 'password123',
    ]);

    $response = $this->withSession(['url.intended' => '/dashboard?tab=orders'])
        ->post(route('login.store'), [
            'username' => $user->username,
            'password' => 'password123',
        ]);

    $this->assertAuthenticatedAs($user);
    $response->assertRedirect('/dashboard?tab=orders');
});

test('users can not authenticate with invalid credentials', function () {
    $user = User::factory()->create([
        'password' => 'password123',
    ]);

    $response = $this->from(route('login'))->post(route('login.store'), [
        'username' => $user->username,
        'password' => 'wrong-password',
    ]);

    $this->assertGuest();
    $response->assertRedirect(route('login'));
    $response->assertSessionHasErrors([
        'username' => 'Username atau password salah.',
    ]);
});

test('login requires username and password', function () {
    $response = $this->from(route('login'))->post(route('login.store'), []);

    $this->assertGuest();
    $response->assertRedirect(route('login'));
    $response->assertSessionHasErrors(['username', 'password']);
});

test('login attempts are rate limited', function () {
    $user = User::factory()->create([
        'password' => 'password123',
    ]);

    $key = Str::transliterate(Str::lower($user->username).'|127.0.0.1');

    foreach (range(1, 5) as $attempt) {
        $this->from(route('login'))->post(route('login.store'), [
            'username' => $user->username,
            'password' => 'wrong-password',
        ]);
    }

    $response = $this->from(route('login'))->post(route('login.store'), [
        'username' => $user->username,
        'password' => 'wrong-password',
    ]);

    $this->assertGuest();
    $response->assertSessionHasErrors('username');

    $error = (string) session('errors')->first('username');
    $this->assertTrue(
        str_contains($error, 'Terlalu banyak percobaan masuk.') || str_contains($error, 'Username atau password salah.'),
        "Unexpected throttle message: {$error}",
    );

    $this->assertTrue(RateLimiter::tooManyAttempts($key, 5));
});

test('authenticated users are redirected away from login page', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route('login'));

    $response->assertRedirect(route('home', absolute: false));
});

test('authenticated suppliers are redirected to the supplier dashboard from login page', function () {
    $user = User::factory()->create(['role' => UserRole::Supplier]);

    $response = $this->actingAs($user)->get(route('login'));

    $response->assertRedirect(route('supplier.dashboard', absolute: false));
    $response->assertRedirect(route('customer.pools.index', absolute: false));
});

test('users can logout', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('logout'));

    $this->assertGuest();
    $response->assertRedirect(route('login'));
});
