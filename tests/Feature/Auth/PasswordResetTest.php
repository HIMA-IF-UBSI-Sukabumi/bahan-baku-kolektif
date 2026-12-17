<?php

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    config(['cache.default' => 'array']);
    Cache::flush();
});

it('mengirim tautan reset dan menyimpan token selama 30 menit', function (): void {
    $user = User::factory()->create([
        'email' => 'reset-'.uniqid().'@example.test',
        'role' => UserRole::Customer,
    ]);

    $this->post(route('password.email'), ['email' => $user->email])
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('login/reset-password/email-terkirim')
            ->where('email', $user->email)
            ->has('token')
            ->has('expiresAt'));
});

it('mengubah password dengan token yang valid dan membuat token sekali pakai', function (): void {
    $user = User::factory()->create([
        'email' => 'reset-'.uniqid().'@example.test',
        'password' => 'lama1234',
        'role' => UserRole::Customer,
    ]);

    $response = $this->post(route('password.email'), ['email' => $user->email]);
    $token = $response->inertiaProps()['token'];

    $this->post(route('password.update'), [
        'token' => $token,
        'password' => 'Baru1234',
        'password_confirmation' => 'Baru1234',
    ])->assertRedirect(route('password.changed'));

    expect(Hash::check('Baru1234', $user->fresh()->password))->toBeTrue();

    $this->post(route('password.update'), [
        'token' => $token,
        'password' => 'Lain1234',
        'password_confirmation' => 'Lain1234',
    ])->assertSessionHasErrors('token');
});

it('menolak password yang tidak memenuhi syarat', function (): void {
    $user = User::factory()->create([
        'email' => 'reset-'.uniqid().'@example.test',
        'role' => UserRole::Customer,
    ]);

    $token = $this->post(route('password.email'), ['email' => $user->email])
        ->inertiaProps()['token'];

    $this->post(route('password.update'), [
        'token' => $token,
        'password' => 'lemah',
        'password_confirmation' => 'lemah',
    ])->assertSessionHasErrors('password');
});
