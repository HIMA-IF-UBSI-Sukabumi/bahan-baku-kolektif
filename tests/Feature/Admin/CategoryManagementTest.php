<?php

declare(strict_types=1);

namespace Tests\Feature\Admin;

use App\Models\Category;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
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

    public function test_admin_can_toggle_a_category_active_state(): void
    {
        $category = $this->category(['is_active' => true]);

        $this->actingAs($this->admin())
            ->patch("/admin/categories/{$category->id}/status")
            ->assertRedirect();

        $this->assertFalse($category->refresh()->is_active);
    }

    public function test_unused_category_can_be_deleted(): void
    {
        $category = $this->category();

        $this->actingAs($this->admin())
            ->delete("/admin/categories/{$category->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('categories', ['id' => $category->id]);
    }

    public function test_category_with_children_cannot_be_deleted(): void
    {
        $parent = $this->category();
        $this->category([
            'name' => 'Tepung',
            'slug' => 'tepung',
            'category_parent_id' => $parent->id,
        ]);

        $this->actingAs($this->admin())
            ->from('/admin/categories')
            ->delete("/admin/categories/{$parent->id}")
            ->assertRedirect('/admin/categories')
            ->assertSessionHasErrors('category');

        $this->assertDatabaseHas('categories', ['id' => $parent->id]);
    }

    public function test_category_used_by_products_cannot_be_deleted(): void
    {
        $category = $this->category();
        $supplierUser = User::factory()->create(['role' => 'SUPPLIER']);
        $supplier = Supplier::query()->create([
            'user_id' => $supplierUser->id,
            'business_name' => 'CV Sumber Pangan',
            'contact_name' => 'Kontak Supplier',
            'verification_status' => 'VERIFIED',
        ]);
        Product::query()->create([
            'supplier_id' => $supplier->id,
            'category_id' => $category->id,
            'name' => 'Tepung Terigu 25 kg',
            'retail_price' => 20000,
            'stock_quantity' => 100,
            'unit' => 'kg',
        ]);

        $this->actingAs($this->admin())
            ->from('/admin/categories')
            ->delete("/admin/categories/{$category->id}")
            ->assertRedirect('/admin/categories')
            ->assertSessionHasErrors('category');

        $this->assertDatabaseHas('categories', ['id' => $category->id]);
    }

    public function test_editing_a_subcategory_keeps_its_parent(): void
    {
        $parent = $this->category(['slug' => 'sembako']);
        $child = $this->category([
            'name' => 'Tepung',
            'slug' => 'tepung',
            'category_parent_id' => $parent->id,
        ]);

        $this->actingAs($this->admin())
            ->put("/admin/categories/{$child->id}", [
                'name' => 'Tepung Serbaguna',
                'slug' => 'tepung',
                'category_parent_id' => $parent->id,
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertSame($parent->id, $child->refresh()->category_parent_id);
    }

    public function test_updating_without_the_is_active_key_keeps_the_current_state(): void
    {
        $category = $this->category(['is_active' => false]);

        $this->actingAs($this->admin())
            ->put("/admin/categories/{$category->id}", [
                'name' => 'Sembako',
                'slug' => 'sembako',
            ])
            ->assertRedirect();

        $this->assertFalse($category->refresh()->is_active);
    }

    public function test_a_category_can_be_moved_to_a_parent_three_levels_deep(): void
    {
        $l1 = $this->category(['name' => 'L1', 'slug' => 'l1']);
        $l2 = $this->category(['name' => 'L2', 'slug' => 'l2', 'category_parent_id' => $l1->id]);
        $l3 = $this->category(['name' => 'L3', 'slug' => 'l3', 'category_parent_id' => $l2->id]);
        $moving = $this->category(['name' => 'Pindah', 'slug' => 'pindah']);

        $this->actingAs($this->admin())
            ->get('/admin/categories')
            ->assertInertia(fn (Assert $page) => $page
                ->where('parentOptions', fn ($options) => collect($options)
                    ->pluck('id')
                    ->contains($l3->id)));

        $this->actingAs($this->admin())
            ->put("/admin/categories/{$moving->id}", [
                'name' => 'Pindah',
                'slug' => 'pindah',
                'category_parent_id' => $l3->id,
                'is_active' => true,
            ])
            ->assertRedirect();

        $this->assertSame($l3->id, $moving->refresh()->category_parent_id);
    }

    public function test_a_deep_cycle_is_rejected(): void
    {
        $l1 = $this->category(['name' => 'L1', 'slug' => 'l1']);
        $l2 = $this->category(['name' => 'L2', 'slug' => 'l2', 'category_parent_id' => $l1->id]);
        $l3 = $this->category(['name' => 'L3', 'slug' => 'l3', 'category_parent_id' => $l2->id]);

        $this->actingAs($this->admin())
            ->from('/admin/categories')
            ->put("/admin/categories/{$l1->id}", [
                'name' => 'L1',
                'slug' => 'l1',
                'category_parent_id' => $l3->id,
                'is_active' => true,
            ])
            ->assertRedirect('/admin/categories')
            ->assertSessionHasErrors('category_parent_id');

        $this->assertNull($l1->refresh()->category_parent_id);
    }

    public function test_a_category_with_grandchildren_cannot_be_deleted(): void
    {
        $parent = $this->category(['slug' => 'sembako']);
        $child = $this->category([
            'name' => 'Tepung',
            'slug' => 'tepung',
            'category_parent_id' => $parent->id,
        ]);
        $this->category([
            'name' => 'Tepung Protein Tinggi',
            'slug' => 'tepung-protein-tinggi',
            'category_parent_id' => $child->id,
        ]);

        $this->actingAs($this->admin())
            ->from('/admin/categories')
            ->delete("/admin/categories/{$parent->id}")
            ->assertRedirect('/admin/categories')
            ->assertSessionHasErrors('category');

        $this->assertDatabaseHas('categories', ['id' => $parent->id]);
    }

    public function test_updating_without_a_new_image_keeps_the_existing_one(): void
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
        $originalPath = $category->image_path;

        $this->actingAs($admin)->put("/admin/categories/{$category->id}", [
            'name' => 'Sayur Segar',
            'slug' => 'sayur',
            'is_active' => true,
        ])->assertRedirect();

        $category->refresh();
        $this->assertSame($originalPath, $category->image_path);
        Storage::disk('public')->assertExists($originalPath);
    }

    public function test_a_failed_update_preserves_the_existing_image(): void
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
        $originalPath = $category->image_path;

        $this->category(['name' => 'Buah', 'slug' => 'buah']);

        $this->actingAs($admin)
            ->from('/admin/categories')
            ->put("/admin/categories/{$category->id}", [
                'name' => 'Sayur',
                'slug' => 'buah',
                'is_active' => true,
            ])
            ->assertRedirect('/admin/categories')
            ->assertSessionHasErrors('slug');

        $category->refresh();
        $this->assertSame($originalPath, $category->image_path);
        Storage::disk('public')->assertExists($originalPath);
    }

    public function test_deleting_a_category_removes_its_image(): void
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
        $imagePath = $category->image_path;
        Storage::disk('public')->assertExists($imagePath);

        $this->actingAs($admin)
            ->delete("/admin/categories/{$category->id}")
            ->assertRedirect();

        Storage::disk('public')->assertMissing($imagePath);
    }

    public function test_guests_cannot_touch_category_mutation_routes(): void
    {
        $category = $this->category();

        $this->post('/admin/categories', ['name' => 'X', 'slug' => 'x'])
            ->assertRedirect('/login');
        $this->put("/admin/categories/{$category->id}", ['name' => 'X', 'slug' => 'x'])
            ->assertRedirect('/login');
        $this->patch("/admin/categories/{$category->id}/status")
            ->assertRedirect('/login');
        $this->delete("/admin/categories/{$category->id}")
            ->assertRedirect('/login');

        $this->assertDatabaseHas('categories', ['id' => $category->id, 'name' => 'Sembako']);
    }

    public function test_non_admins_cannot_touch_category_mutation_routes(): void
    {
        $customer = User::factory()->create(['role' => 'CUSTOMER']);
        $category = $this->category();

        $this->actingAs($customer)
            ->post('/admin/categories', ['name' => 'X', 'slug' => 'x'])
            ->assertForbidden();
        $this->actingAs($customer)
            ->put("/admin/categories/{$category->id}", ['name' => 'X', 'slug' => 'x'])
            ->assertForbidden();
        $this->actingAs($customer)
            ->patch("/admin/categories/{$category->id}/status")
            ->assertForbidden();
        $this->actingAs($customer)
            ->delete("/admin/categories/{$category->id}")
            ->assertForbidden();

        $this->assertDatabaseHas('categories', ['id' => $category->id, 'name' => 'Sembako']);
        $this->assertTrue($category->refresh()->is_active);
    }

    public function test_the_tree_payload_exposes_each_category_parent_id(): void
    {
        $parent = $this->category(['slug' => 'sembako']);
        $child = $this->category([
            'name' => 'Tepung',
            'slug' => 'tepung',
            'category_parent_id' => $parent->id,
        ]);

        $this->actingAs($this->admin())
            ->get('/admin/categories')
            ->assertInertia(fn (Assert $page) => $page
                ->where('categories.0.parentId', null)
                ->where('categories.0.children.0.parentId', $child->category_parent_id));
    }

    public function test_the_tree_query_count_does_not_grow_with_children(): void
    {
        $root = $this->category(['slug' => 'sembako']);
        foreach (range(1, 6) as $index) {
            $this->category([
                'name' => "Anak {$index}",
                'slug' => "anak-{$index}",
                'category_parent_id' => $root->id,
            ]);
        }

        $admin = $this->admin();

        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->actingAs($admin)->get('/admin/categories')->assertOk();
        $queries = count(DB::getQueryLog());
        DB::disableQueryLog();

        // 1 roots + 1 children + 1 products-count + 1 parent-options roots
        // + 1 all-categories + auth/notification/supplier lookups. The point is
        // that it is constant, not proportional to the 6 children.
        $this->assertLessThanOrEqual(8, $queries);
    }
}
