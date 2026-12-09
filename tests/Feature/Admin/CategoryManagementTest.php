<?php

declare(strict_types=1);

namespace Tests\Feature\Admin;

use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CategoryManagementTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['role' => 'ADMIN']);
    }

    /** @param array<string, mixed> $attributes */
    private function category(array $attributes = []): Category
    {
        return Category::query()->create([
            'name' => 'Sembako',
            'slug' => 'sembako',
            'is_active' => true,
            ...$attributes,
        ]);
    }

    public function test_guests_are_redirected_to_login_from_category_management(): void
    {
        $this->get('/admin/categories')->assertRedirect('/login');
    }

    public function test_non_admin_users_cannot_view_category_management(): void
    {
        $customer = User::factory()->create(['role' => 'CUSTOMER']);

        $this->actingAs($customer)->get('/admin/categories')->assertForbidden();
    }

    public function test_admin_sees_the_category_tree_with_product_counts(): void
    {
        $parent = $this->category(['name' => 'Sembako', 'slug' => 'sembako']);
        $this->category([
            'name' => 'Tepung',
            'slug' => 'sembako-tepung',
            'category_parent_id' => $parent->id,
        ]);

        $this->actingAs($this->admin())
            ->get('/admin/categories')
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/categories/index')
                ->has('categories', 1)
                ->where('categories.0.slug', 'sembako')
                ->where('categories.0.isActive', true)
                ->where('categories.0.canDelete', false)
                ->has('categories.0.children', 1)
                ->where('categories.0.children.0.slug', 'sembako-tepung')
                ->has('parentOptions'));
    }

    public function test_admin_can_create_a_top_level_category(): void
    {
        $this->actingAs($this->admin())
            ->post('/admin/categories', [
                'name' => 'Bumbu & Rempah',
                'slug' => 'bumbu-rempah',
                'description' => 'Rempah dapur',
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('categories', [
            'name' => 'Bumbu & Rempah',
            'slug' => 'bumbu-rempah',
            'is_active' => true,
        ]);
    }

    public function test_admin_can_create_a_subcategory(): void
    {
        $parent = $this->category();

        $this->actingAs($this->admin())
            ->post('/admin/categories', [
                'name' => 'Tepung',
                'slug' => 'tepung',
                'category_parent_id' => $parent->id,
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('categories', [
            'slug' => 'tepung',
            'category_parent_id' => $parent->id,
        ]);
    }

    public function test_duplicate_slug_is_rejected_with_a_field_error(): void
    {
        $this->category(['slug' => 'tepung']);

        $this->actingAs($this->admin())
            ->from('/admin/categories')
            ->post('/admin/categories', [
                'name' => 'Tepung Lain',
                'slug' => 'tepung',
                'is_active' => true,
            ])
            ->assertRedirect('/admin/categories')
            ->assertSessionHasErrors(['slug' => 'Slug sudah dipakai']);
    }

    public function test_admin_can_update_a_category(): void
    {
        $category = $this->category();

        $this->actingAs($this->admin())
            ->put("/admin/categories/{$category->id}", [
                'name' => 'Sembako Baru',
                'slug' => 'sembako',
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('categories', [
            'id' => $category->id,
            'name' => 'Sembako Baru',
        ]);
    }

    public function test_a_category_cannot_become_its_own_descendant_parent(): void
    {
        $parent = $this->category(['slug' => 'sembako']);
        $child = $this->category([
            'name' => 'Tepung',
            'slug' => 'tepung',
            'category_parent_id' => $parent->id,
        ]);

        $this->actingAs($this->admin())
            ->from('/admin/categories')
            ->put("/admin/categories/{$parent->id}", [
                'name' => 'Sembako',
                'slug' => 'sembako',
                'category_parent_id' => $child->id,
                'is_active' => true,
            ])
            ->assertRedirect('/admin/categories')
            ->assertSessionHasErrors('category_parent_id');
    }

    public function test_admin_can_upload_and_replace_a_category_image(): void
    {
        Storage::fake('public');
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/categories', [
            'name' => 'Sayur',
            'slug' => 'sayur',
            'is_active' => true,
            'image' => UploadedFile::fake()->image('sayur.png'),
        ])->assertRedirect();

        $category = Category::query()->where('slug', 'sayur')->firstOrFail();
        $firstPath = $category->image_path;
        Storage::disk('public')->assertExists($firstPath);

        $this->actingAs($admin)->put("/admin/categories/{$category->id}", [
            'name' => 'Sayur',
            'slug' => 'sayur',
            'is_active' => true,
            'image' => UploadedFile::fake()->image('sayur-baru.png'),
        ])->assertRedirect();

        $category->refresh();
        Storage::disk('public')->assertMissing($firstPath);
        Storage::disk('public')->assertExists($category->image_path);
    }
}
