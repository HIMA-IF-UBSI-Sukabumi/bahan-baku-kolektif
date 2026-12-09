<?php

declare(strict_types=1);

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class UserManagementTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['role' => 'ADMIN']);
    }

    public function test_guests_are_redirected_to_login_from_user_management(): void
    {
        $this->get('/admin/users')->assertRedirect('/login');
    }

    public function test_non_admin_users_cannot_view_user_management(): void
    {
        $customer = User::factory()->create(['role' => 'CUSTOMER']);

        $this->actingAs($customer)->get('/admin/users')->assertForbidden();
    }

    public function test_admin_sees_the_user_list_newest_first(): void
    {
        $admin = $this->admin();
        User::factory()->create([
            'name' => 'Awal Pengguna',
            'role' => 'CUSTOMER',
            'created_at' => '2026-11-01 08:00:00',
        ]);
        User::factory()->create([
            'name' => 'Baru Pengguna',
            'role' => 'CUSTOMER',
            'created_at' => '2026-12-01 08:00:00',
        ]);

        // The admin fixture is created "now", which is later than both dates.
        $admin->forceFill(['created_at' => '2026-10-01 08:00:00'])->save();

        $this->actingAs($admin)
            ->get('/admin/users')
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/users/index')
                ->has('users.data', 3)
                ->where('users.data.0.name', 'Baru Pengguna')
                ->where('users.data.1.name', 'Awal Pengguna')
                ->where('filters.role', 'all')
                ->where('filters.search', '')
                ->has('counts'));
    }

    public function test_admin_can_filter_users_by_role(): void
    {
        $admin = $this->admin();
        User::factory()->create(['name' => 'Pelanggan Satu', 'role' => 'CUSTOMER']);

        $this->actingAs($admin)
            ->get('/admin/users?role=customer')
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters.role', 'customer')
                ->has('users.data', 1)
                ->where('users.data.0.name', 'Pelanggan Satu'));
    }

    public function test_search_matches_name_username_and_email(): void
    {
        $admin = $this->admin();
        User::factory()->create([
            'name' => 'Sari Dewi',
            'username' => 'saridewi',
            'email' => 'sari@bakerysari.id',
            'role' => 'CUSTOMER',
        ]);
        User::factory()->create([
            'name' => 'Budi Santoso',
            'username' => 'sumberpangan',
            'email' => 'budi@sbp.id',
            'role' => 'SUPPLIER',
        ]);

        foreach (['Sari', 'saridewi', 'sari@bakerysari.id'] as $term) {
            $this->actingAs($admin)
                ->get('/admin/users?search='.urlencode($term))
                ->assertInertia(fn (Assert $page) => $page
                    ->has('users.data', 1)
                    ->where('users.data.0.name', 'Sari Dewi'));
        }
    }

    public function test_search_escapes_like_wildcards(): void
    {
        $admin = $this->admin();
        User::factory()->create(['name' => 'Diskon 100% Spesial', 'role' => 'CUSTOMER']);
        User::factory()->create(['name' => 'Pengguna Biasa', 'role' => 'CUSTOMER']);

        $this->actingAs($admin)
            ->get('/admin/users?search='.urlencode('100%'))
            ->assertInertia(fn (Assert $page) => $page
                ->has('users.data', 1)
                ->where('users.data.0.name', 'Diskon 100% Spesial'));
    }

    public function test_role_counts_ignore_the_active_search(): void
    {
        $admin = $this->admin();
        User::factory()->create(['name' => 'Sari Satu', 'role' => 'CUSTOMER']);
        User::factory()->create(['name' => 'Sari Dua', 'role' => 'CUSTOMER']);
        User::factory()->create(['name' => 'Budi Supplier', 'role' => 'SUPPLIER']);

        $this->actingAs($admin)
            ->get('/admin/users?search=Sari')
            ->assertInertia(fn (Assert $page) => $page
                ->has('users.data', 2)
                ->where('counts.all', 4)
                ->where('counts.customer', 2)
                ->where('counts.supplier', 1)
                ->where('counts.admin', 1));
    }

    public function test_users_are_paginated_fifteen_per_page(): void
    {
        $admin = $this->admin();
        User::factory()->count(20)->create(['role' => 'CUSTOMER']);

        $this->actingAs($admin)
            ->get('/admin/users?page=2')
            ->assertInertia(fn (Assert $page) => $page
                ->has('users.data', 6)
                ->where('users.current_page', 2)
                ->where('users.per_page', 15)
                ->where('users.total', 21));
    }

    public function test_page_beyond_the_last_page_returns_an_empty_page(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)
            ->get('/admin/users?role=admin&page=99')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('users.data', 0));
    }
}
