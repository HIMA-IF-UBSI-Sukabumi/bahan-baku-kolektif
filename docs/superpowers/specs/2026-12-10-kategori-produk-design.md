# Kategori Produk (Admin) — Design

Date: 2026-12-10
Status: approved by human partner (CRUD penuh, modal form, upload file)

## Intent

Admin-only page to manage the product category tree: browse parents and
children with product counts, and create, rename, reparent, (de)activate,
and delete categories. Based on `.stitch-design/kategori_produk_desktop`
and `.stitch-design/kategori_produk_mobile`.

Why: categories are the backbone of product grouping, but today there is
no UI at all. The sidebar `Kategori` item is a `#kategori` placeholder and
`categories` is only seeded by hand.

## Goals

- View the category tree (parent + children) with slug, product count, and status.
- Create a category or a subcategory.
- Edit name, slug, parent, description, image, and active state.
- Deactivate a category that is in use.
- Delete a category that is unused (no products, no children).

## Non-goals

- Product management, reordering/sort order, bulk actions, audit log.
- Category soft deletes beyond `is_active`.

## Anti-goals

- Deleting a category that products still reference (`products.category_id`
  is `restrictOnDelete`).
- Creating a parent cycle (a category becoming its own ancestor).

## Constraints

- Table `categories` already exists: `id`, `category_parent_id` (nullable,
  self-referencing, `nullOnDelete`), `name` (120), `slug` (140, unique),
  `description`, `image_path`, `is_active`.
- `products.category_id` is `restrictOnDelete`.
- Admin-only, behind `auth` + `role:ADMIN`, like the other admin pages.
- Follow existing conventions: Controller + FormRequest + Service, Wayfinder
  routes, `AdminLayout`, `Modal`, `ConfirmDialog`, `Badge`, feature tests.
- No schema changes.

## Approaches considered

- **A. Controller + FormRequest + Service, tree built server-side** — matches
  `SupplierVerificationController` and `AdminOperationalMonitoringService`.
  Chosen.
- **B. Single resource controller with inline validation** — fewer files, but
  diverges from every admin page and loses reusable request rules.
- **C. JSON API + client-side tree** — needs admin API auth that does not
  exist yet; too much for this scope.

## Design

### Routes (all in the existing `admin` group)

| Method | Path | Action | Name |
|---|---|---|---|
| GET | `/admin/categories` | `index` | `admin.categories.index` |
| POST | `/admin/categories` | `store` | `admin.categories.store` |
| PUT | `/admin/categories/{category}` | `update` | `admin.categories.update` |
| PATCH | `/admin/categories/{category}/status` | `toggleActive` | `admin.categories.status` |
| DELETE | `/admin/categories/{category}` | `destroy` | `admin.categories.destroy` |

### Files

- `app/Http/Controllers/Admin/CategoryController.php`
- `app/Http/Requests/Admin/StoreCategoryRequest.php`
- `app/Http/Requests/Admin/UpdateCategoryRequest.php`
- `app/Services/CategoryService.php` — tree building, product counts,
  in-use detection, image handling, descendant collection.
- `resources/js/pages/admin/categories/index.tsx`
- `resources/js/pages/admin/categories/types.ts`
- `resources/js/pages/admin/categories/components/category-tree.tsx`
- `resources/js/pages/admin/categories/components/category-row.tsx`
- `resources/js/pages/admin/categories/components/category-form-modal.tsx`
- `resources/js/pages/admin/categories/components/category-delete-dialog.tsx`
- `tests/Feature/Admin/CategoryManagementTest.php`
- `resources/js/config/admin-navigation.ts` — wire `Kategori` to the route.

### Validation

- `name`: required, string, max 120.
- `slug`: required, string, max 140, `alpha_dash`, unique (ignoring self on update).
- `category_parent_id`: nullable, exists in `categories`, must not equal the
  category being edited, must not be one of its descendants.
- `description`: nullable, string.
- `image`: nullable, image, `mimes:png,jpg,jpeg`, max 2048 KB.
- `is_active`: boolean.

Slug collision produces a field error rendered as `Slug sudah dipakai`
under the input, matching the mockup's error state.

### Behaviour

- `index` returns `categories` (roots with `children`, each with
  `productCount` and `canDelete`), `parentOptions`, layout counts.
- `store`/`update` redirect back with a flash success message.
- `toggleActive` flips `is_active` and redirects back.
- `destroy` returns 422 with a message when the category has products or
  children; the UI then offers "Nonaktifkan" instead.
- Images go to the `public` disk under `categories/`; the previous image is
  deleted when replaced.
- Tree ordering: roots by `name`, children by `name`.

### UI

- Info note: categories used by products can only be deactivated.
- Tree card: expandable parents, thumbnail, `name`, `/slug • N produk`,
  status badge (Aktif / Nonaktif), row actions Ubah, Tambah Subkategori,
  Nonaktifkan/Aktifkan, Hapus (only when `canDelete`).
- "Tambah Kategori" opens the same modal with no initial parent.
- Modal form: name, slug, parent select (excludes self + descendants),
  image upload with current-image preview, description, active checkbox,
  Batal/Simpan.
- Delete uses `ConfirmDialog`.

## Testing

Feature tests cover: guest redirect, non-admin 403, tree shape and product
counts, create, update, slug uniqueness error, cycle prevention, image
upload and replacement, toggle active, delete allowed vs blocked.

## Left to the builder

- Exact copy for flash messages.
- Whether the tree starts expanded (default: expanded).
- Image thumbnail sizing.
