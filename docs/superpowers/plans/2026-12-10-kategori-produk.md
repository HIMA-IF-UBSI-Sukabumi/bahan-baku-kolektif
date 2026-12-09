# Kategori Produk (Admin) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an admin-only page to browse the hierarchical product category tree and create, edit, reparent, (de)activate, and delete categories, with image upload.

**Architecture:** Follows the existing admin page pattern: a thin `CategoryController` delegating to `CategoryService` for tree building and business rules, two `FormRequest`s for validation, five routes in the existing `admin` group, and an Inertia React page composed of small presentational components with a modal form.

**Tech Stack:** Laravel 13, PHP 8.5, Inertia v3 + React 19, Tailwind v4, Wayfinder routes, Pest 5, lucide-react.

**Spec:** `docs/superpowers/specs/2026-12-10-kategori-produk-design.md`

## Global Constraints

- Admin only: every route sits inside the existing `Route::prefix('admin')` group with `auth` + `role:ADMIN`. Guests redirect to login; non-admins get 403.
- No schema changes. The `categories` table already has `id`, `category_parent_id` (nullable, self-referencing, `nullOnDelete`), `name` (120), `slug` (140, unique), `description`, `image_path`, `is_active`.
- `products.category_id` is `restrictOnDelete`.
- Slug: required, max 140, `alpha_dash`, unique per category. Duplicate surfaces the field error text `Slug sudah dipakai`.
- A category may not be its own parent, nor take one of its descendants as parent.
- Delete is allowed only when the category has no products and no children; otherwise respond 422 with a message and the UI offers deactivate instead.
- Category images are stored on the `public` disk under `categories/`; the previous file is deleted when replaced.
- No new dependencies. Use existing `Modal`, `ConfirmDialog`, `Badge`, `AdminLayout`, Wayfinder helpers, lucide-react named imports.
- Use `./node_modules/.bin/vp` for frontend checks (bare `vp` is not on PATH). Use `vendor/bin/pint --dirty --format agent` for PHP formatting and `php artisan test --compact` for tests; `composer test` currently fails on two unrelated pre-existing Pint violations.

## Review Focus

- **A category assigned as parent of one of its own descendants** — the tree would become a cycle and render forever or vanish. Must be rejected with a validation error.
- **Deleting a category that products reference** — the DB restrict constraint would throw a 500. Must be caught and turned into a 422 with a readable message.
- **Slug collisions across parents** — slugs are globally unique, so creating `tepung` under two different parents must fail on the second attempt with the field error, not a 500.
- **Replacing a category image** — the old file must be removed, or the disk fills with orphans; and a failed update must not delete the previous image.
- **Uploading a non-image or oversized file** — must produce a field error, not a 500 or a silently stored file.

---

### Task 1: Category tree index endpoint

**Files:**
- Create: `app/Services/CategoryService.php`
- Create: `app/Http/Controllers/Admin/CategoryController.php`
- Modify: `routes/web.php` (add route inside the admin group)
- Test: `tests/Feature/Admin/CategoryManagementTest.php`

**Interfaces:**
- Consumes: `App\Models\Category` (`parent()`, `children()`, `products()`), `App\Models\Notification`, `App\Models\Supplier`, `App\Enums\VerificationStatus`, `App\Enums\UserRole`.
- Produces:
  - `CategoryService::tree(): array<int, array{id: string, name: string, slug: string, description: ?string, imageUrl: ?string, isActive: bool, productCount: int, canDelete: bool, children: array<int, array<string, mixed>>}>`
  - `CategoryService::parentOptions(?string $excludeCategoryId = null): array<int, array{id: string, name: string}>`
  - `CategoryService::descendantIds(Category $category): array<int, string>`
  - `CategoryService::imageUrl(?string $path): ?string`
  - `CategoryController@index` renders Inertia component `admin/categories/index` with props `categories`, `parentOptions`, `notificationCount`, `pendingSupplierCount`.

- [ ] **Step 1: Write the failing test**

Create `tests/Feature/Admin/CategoryManagementTest.php` with these tests for this task:

```php
<?php

declare(strict_types=1);

namespace Tests\Feature\Admin;

use App\Models\Category;
use App\Models\Notification;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CategoryManagementTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['role' => 'ADMIN']);
    }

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
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `php artisan test --compact tests/Feature/Admin/CategoryManagementTest.php`
Expected: FAIL — route `/admin/categories` not defined (404) / component missing.

- [ ] **Step 3: Implement `CategoryService` tree methods**

Create `app/Services/CategoryService.php` with `declare(strict_types=1)`. Implement `tree()` by loading roots (`whereNull('category_parent_id')`) with `withCount('products')` and eager-loaded `children` (each `withCount('products')`), ordered by `name`. Map each row to the array shape in Interfaces, setting `canDelete` to `productCount === 0 && children === []`. Implement `parentOptions(?string $excludeCategoryId = null)` returning roots plus their children as flat `{id, name}` options, excluding `$excludeCategoryId` and its descendants. Implement `descendantIds(Category $category): array<int, string>` recursively. Implement `imageUrl(?string $path): ?string` mirroring `SupplierVerificationController::assetUrl` (absolute URLs pass through, otherwise `Storage::disk('public')->url()`).

- [ ] **Step 4: Implement `CategoryController@index` and the route**

Create `app/Http/Controllers/Admin/CategoryController.php` extending `App\Http\Controllers\Controller`, with the same `authorizeAdmin(Request): User` helper pattern used by `SupplierVerificationController`. `index(Request $request): Response` calls `$this->authorizeAdmin($request)` and returns `Inertia::render('admin/categories/index', [...])` with `categories` from `CategoryService::tree()`, `parentOptions` from `parentOptions()`, `notificationCount` (unread notifications for the admin), and `pendingSupplierCount` (`Supplier` with `VerificationStatus::Pending`). Register in `routes/web.php` inside the admin group:

```php
Route::get('/categories', [CategoryController::class, 'index'])
    ->name('categories.index');
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `php artisan test --compact tests/Feature/Admin/CategoryManagementTest.php`
Expected: PASS (3 tests).

- [ ] **Step 6: Commit**

```bash
git add app/Services/CategoryService.php app/Http/Controllers/Admin/CategoryController.php routes/web.php tests/Feature/Admin/CategoryManagementTest.php
git commit -m "feat(admin): add category tree index endpoint"
```

---

### Task 2: Create and update categories

**Files:**
- Create: `app/Http/Requests/Admin/StoreCategoryRequest.php`
- Create: `app/Http/Requests/Admin/UpdateCategoryRequest.php`
- Modify: `app/Services/CategoryService.php` (add `create`, `update`)
- Modify: `app/Http/Controllers/Admin/CategoryController.php` (add `store`, `update`)
- Modify: `routes/web.php`
- Test: `tests/Feature/Admin/CategoryManagementTest.php`

**Interfaces:**
- Consumes: `CategoryService::descendantIds()`, `CategoryService::imageUrl()`.
- Produces:
  - `CategoryService::create(array $data, ?UploadedFile $image): Category`
  - `CategoryService::update(Category $category, array $data, ?UploadedFile $image): Category`
  - `CategoryController@store(StoreCategoryRequest $request): RedirectResponse`
  - `CategoryController@update(UpdateCategoryRequest $request, Category $category): RedirectResponse`
  - Both redirect back with `->with('success', ...)`.

- [ ] **Step 1: Write the failing tests**

Append to `tests/Feature/Admin/CategoryManagementTest.php`:

```php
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
```

Add `use Illuminate\Http\UploadedFile;` and `use Illuminate\Support\Facades\Storage;` to the test file.

- [ ] **Step 2: Run tests to verify they fail**

Run: `php artisan test --compact tests/Feature/Admin/CategoryManagementTest.php`
Expected: FAIL — routes `POST/PUT /admin/categories` not defined.

- [ ] **Step 3: Implement the form requests**

`StoreCategoryRequest` and `UpdateCategoryRequest` both `authorize(): true` (the controller still calls `authorizeAdmin`). Rules:

- `name`: `required`, `string`, `max:120`
- `slug`: `required`, `string`, `max:140`, `alpha_dash`, `Rule::unique('categories', 'slug')` — in the update request add `->ignore($this->route('category'))`
- `category_parent_id`: `nullable`, `uuid`, `exists:categories,id`
- `description`: `nullable`, `string`
- `image`: `nullable`, `image`, `mimes:png,jpg,jpeg`, `max:2048`
- `is_active`: `boolean`

Add `messages()` returning `['slug.unique' => 'Slug sudah dipakai']` to both.

In `UpdateCategoryRequest::withValidator` (or `after()`), reject `category_parent_id` equal to the route category's id or present in `CategoryService::descendantIds($category)`, adding the error to `category_parent_id` with message `Kategori induk tidak boleh dirinya sendiri atau turunannya`.

- [ ] **Step 4: Implement `CategoryService::create` and `update`**

`create(array $data, ?UploadedFile $image): Category` — store the image (if present) via `$image->store('categories', 'public')` into `image_path`, then `Category::query()->create([...])`. `update(Category $category, array $data, ?UploadedFile $image): Category` — when a new image arrives, store it, update the record, then delete the previous `image_path` from the `public` disk (only after the update succeeds); otherwise update without touching `image_path`.

- [ ] **Step 5: Implement controller actions and routes**

`store` and `update` call `authorizeAdmin`, pass `$request->validated()` and `$request->file('image')` to the service, and return `redirect()->back()->with('success', 'Kategori berhasil disimpan.')`. Register:

```php
Route::post('/categories', [CategoryController::class, 'store'])->name('categories.store');
Route::put('/categories/{category}', [CategoryController::class, 'update'])->name('categories.update');
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `php artisan test --compact tests/Feature/Admin/CategoryManagementTest.php`
Expected: PASS (all tests).

- [ ] **Step 7: Commit**

```bash
git add app/Http/Requests/Admin app/Services/CategoryService.php app/Http/Controllers/Admin/CategoryController.php routes/web.php tests/Feature/Admin/CategoryManagementTest.php
git commit -m "feat(admin): add category create and update"
```

---

### Task 3: Toggle active state and delete unused categories

**Files:**
- Modify: `app/Services/CategoryService.php` (add `toggleActive`, `delete`)
- Modify: `app/Http/Controllers/Admin/CategoryController.php`
- Modify: `routes/web.php`
- Test: `tests/Feature/Admin/CategoryManagementTest.php`

**Interfaces:**
- Produces:
  - `CategoryService::toggleActive(Category $category): Category`
  - `CategoryService::delete(Category $category): void` — throws `Illuminate\Validation\ValidationException` when in use.
  - `CategoryController@toggleActive(Category $category): RedirectResponse`
  - `CategoryController@destroy(Category $category): RedirectResponse`

- [ ] **Step 1: Write the failing tests**

```php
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
        ->delete("/admin/categories/{$parent->id}")
        ->assertStatus(422);

    $this->assertDatabaseHas('categories', ['id' => $parent->id]);
}
```

Add the product-reference case with this exact fixture (a supplier and one product pointing at the category):

```php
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
        ->delete("/admin/categories/{$category->id}")
        ->assertStatus(422);

    $this->assertDatabaseHas('categories', ['id' => $category->id]);
}
```

Add `use App\Models\Product;` and `use App\Models\Supplier;` to the test file.

- [ ] **Step 2: Run tests to verify they fail**

Run: `php artisan test --compact tests/Feature/Admin/CategoryManagementTest.php`
Expected: FAIL — routes not defined.

- [ ] **Step 3: Implement service methods**

`toggleActive` flips `is_active` and saves. `delete` checks `products()->exists()` and `children()->exists()`; when either is true throw `ValidationException::withMessages(['category' => 'Kategori masih dipakai produk atau memiliki subkategori. Nonaktifkan saja.'])`; otherwise delete and remove its image file.

- [ ] **Step 4: Implement controller actions and routes**

```php
Route::patch('/categories/{category}/status', [CategoryController::class, 'toggleActive'])->name('categories.status');
Route::delete('/categories/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');
```

`toggleActive` returns back with `'Status kategori diperbarui.'`; `destroy` returns back with `'Kategori dihapus.'`.

- [ ] **Step 5: Run tests to verify they pass**

Run: `php artisan test --compact tests/Feature/Admin/CategoryManagementTest.php`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add app/Services/CategoryService.php app/Http/Controllers/Admin/CategoryController.php routes/web.php tests/Feature/Admin/CategoryManagementTest.php
git commit -m "feat(admin): add category status toggle and guarded delete"
```

---

### Task 4: Category page UI

**Files:**
- Create: `resources/js/pages/admin/categories/index.tsx`
- Create: `resources/js/pages/admin/categories/types.ts`
- Create: `resources/js/pages/admin/categories/components/category-tree.tsx`
- Create: `resources/js/pages/admin/categories/components/category-row.tsx`
- Create: `resources/js/pages/admin/categories/components/category-form-modal.tsx`
- Create: `resources/js/pages/admin/categories/components/category-delete-dialog.tsx`
- Modify: `resources/js/config/admin-navigation.ts` (point `Kategori` at the route)
- Regenerate Wayfinder: `php artisan wayfinder:generate`

**Interfaces:**
- Consumes: props `categories`, `parentOptions`, `notificationCount`, `pendingSupplierCount` from Task 1; route helpers from `@/routes/admin/categories`.
- Produces: default-exported page component with `layout = [[AdminLayout, { title: 'Kategori Produk', showSearch: false }]]`.

- [ ] **Step 1: Generate Wayfinder helpers**

Run: `php artisan wayfinder:generate`
Expected: `resources/js/routes/admin/categories/index.ts` and `resources/js/actions/App/Http/Controllers/Admin/CategoryController.ts` exist.

- [ ] **Step 2: Write types**

In `types.ts` define `CategoryNode` (id, name, slug, description, imageUrl, isActive, productCount, canDelete, children), `CategoryOption` (id, name), and the page props/component types matching the other admin pages.

- [ ] **Step 3: Build the tree and row components**

`category-tree.tsx` renders the card, the info note ("Kategori yang sudah dipakai produk hanya bisa dinonaktifkan, tidak dihapus."), and maps roots to `category-row.tsx`. Parent rows are expandable (chevron, default expanded), show thumbnail or a placeholder icon, `name`, `/slug • N produk`, `Badge` Aktif/Nonaktif, and actions: Ubah, Tambah Subkategori, Nonaktifkan/Aktifkan, and Hapus only when `canDelete`. Children render indented with Ubah and status.

- [ ] **Step 4: Build the form modal**

`category-form-modal.tsx` uses `Modal` and `useForm` with `forceFormData: true`. Fields: name, slug, parent select (options from `parentOptions`, excluding the edited category), image file input with current-image preview, description textarea, active checkbox. Submit posts to the store route or puts to the update route depending on mode. Render `errors.slug`, `errors.name`, and `errors.category_parent_id` inline; the slug error shows the `Slug sudah dipakai` text.

- [ ] **Step 5: Build the delete dialog and wire the page**

`category-delete-dialog.tsx` wraps `ConfirmDialog` and issues `router.delete`. `index.tsx` holds modal open/editing state, calls `setLayoutProps` with the layout counts, and renders a "Tambah Kategori" button above the tree. Update `admin-navigation.ts` so the `Kategori` entry uses `categoriesIndex.url()` instead of `'#kategori'`.

- [ ] **Step 6: Verify frontend**

Run: `./node_modules/.bin/vp check resources/js/pages/admin/categories resources/js/config/admin-navigation.ts`
Run: `npm run types:check`
Run: `npm run build`
Expected: all pass.

- [ ] **Step 7: Commit**

```bash
git add resources/js/pages/admin/categories resources/js/routes resources/js/actions resources/js/config/admin-navigation.ts
git commit -m "feat(admin): add category management page"
```

---

### Task 5: Full verification

**Files:** none unless a defect appears.

- [ ] **Step 1: Run the feature tests**

Run: `php artisan test --compact tests/Feature/Admin/CategoryManagementTest.php`
Expected: PASS.

- [ ] **Step 2: Run PHP formatting**

Run: `vendor/bin/pint --dirty --format agent`
Expected: `{"tool":"pint","result":"passed"}`.

- [ ] **Step 3: Run the full PHP suite**

Run: `php artisan test --compact`
Expected: PASS with no regressions.

- [ ] **Step 4: Run scoped frontend checks**

Run: `./node_modules/.bin/vp check resources/js/pages/admin/categories resources/js/config/admin-navigation.ts`
Run: `npm run types:check`
Run: `npm run build`
Expected: all pass.

- [ ] **Step 5: Confirm routes and middleware**

Run: `php artisan route:list --path=admin/categories -v`
Expected: five routes, each showing `web`, `auth`, `role:ADMIN`.

- [ ] **Step 6: Commit any fixes**

```bash
git add -A
git commit -m "fix(admin): address category management verification findings"
```
