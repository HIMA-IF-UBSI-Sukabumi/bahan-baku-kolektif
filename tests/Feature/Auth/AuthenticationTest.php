<?php

use App\Models\User;

it('redirects authenticated users away from the login page', function (): void {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('login'))
        ->assertRedirect(route('home', absolute: false));
        ->assertRedirect(route('customer.pools.index'));
});

it('redirects authenticated users away from the register page', function (): void {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('register'))
        ->assertRedirect(route('home', absolute: false));
        ->assertRedirect(route('customer.pools.index'));
});

it('redirects authenticated users away from the register endpoint', function (): void {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('register.store'))
        ->assertRedirect(route('home', absolute: false));
        ->assertRedirect(route('customer.pools.index'));
});

it('logs out the authenticated user', function (): void {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('logout'))
        ->assertRedirect(route('login'));

    $this->assertGuest();
});
