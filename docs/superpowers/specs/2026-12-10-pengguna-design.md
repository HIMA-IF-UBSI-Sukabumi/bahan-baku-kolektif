# Pengguna (Admin) — Design

Date: 2026-12-10
Status: approved by human partner (baca saja tanpa perubahan skema, panel detail
sesuai peran, tanpa kolom Status, tanpa aksi nonaktifkan)

## Intent

Admin-only page to browse and search platform users: filter by role with
per-role counts, search by name/username/email, read a paginated table, and
inspect a role-aware detail panel. Based on
`.stitch-design/pengguna_desktop` and `.stitch-design/pengguna_mobile`.

Why: the `Pengguna` sidebar entry is still a `#pengguna` placeholder. Admins
have no way to look up a user, see who is a customer versus supplier, or check
a supplier's verification state without querying the database directly.

## Goals

- List all users, paginated, newest first.
- Filter by role: Semua / Customer / Supplier / Admin, each showing its total.
- Search across name, username, and email.
- Show a role-aware detail panel for the selected user.
- Work on mobile (cards + detail modal) and desktop (table + side panel).

## Non-goals

- Creating, editing, deleting, or deactivating users.
- Impersonation, password reset, role changes.
- Bulk actions, CSV export, audit log.

## Anti-goals

- A "Nonaktifkan Akun" button that cannot persist anything. The design shows
  one, but `users` has no active/deactivated column; a button that silently
  does nothing is worse than no button.
- An Aktif/Nonaktif badge driven by a column that does not exist.

## Constraints

- **No schema changes.** `users` has `id`, `name`, `username` (unique),
  `email` (unique), `password`, `role` (default `CUSTOMER`), timestamps. There
  is no `is_active`, `deactivated_at`, or equivalent anywhere.
- `customers` has `full_name`, `phone`, `profile_img`; `customer_address` is a
  separate table. `suppliers` has `business_name`, `contact_name`,
  `business_email`, `phone`, `address`, `verification_status`.
- Admin-only, behind `auth` + `role:ADMIN`, like the other admin pages.
- Follow existing conventions: Controller + FormRequest + Service, Wayfinder
  routes, `AdminLayout`, `Badge`, feature tests.
- No new dependencies.

## Approaches considered

- **A. Controller + FormRequest + Service, role-aware detail built server-side**
  — matches `SupplierVerificationController` and `AdminOperationalMonitoringService`.
  Chosen.
- **B. Client-side filtering of a full user list** — would ship every user row
  to the browser and cannot paginate honestly. Rejected.
- **C. Add `is_active` and build the deactivate flow** — the design's intent,
  but the human partner chose no schema changes. Rejected for this iteration;
  the deactivate flow is a separate, later request that needs its own migration.

## Design

### Route

| Method | Path | Action | Name |
|---|---|---|---|
| GET | `/admin/users` | `UserController@index` | `admin.users.index` |

Inside the existing `admin` group (`auth` + `role:ADMIN`).

### Files

- `app/Http/Controllers/Admin/UserController.php`
- `app/Http/Requests/Admin/UserDirectoryRequest.php` — validates `role`,
  `search`, `page`; authorizes ADMIN.
- `app/Services/UserDirectoryService.php` — paginated query, per-role counts,
  role-aware detail payload.
- `resources/js/pages/admin/users/index.tsx`
- `resources/js/pages/admin/users/types.ts`
- `resources/js/pages/admin/users/components/role-tabs.tsx`
- `resources/js/pages/admin/users/components/user-search.tsx`
- `resources/js/pages/admin/users/components/user-table.tsx`
- `resources/js/pages/admin/users/components/user-detail.tsx`
- `resources/js/pages/admin/users/components/user-pagination.tsx`
- `resources/js/pages/admin/users/components/user-cards.tsx` (mobile)
- `tests/Feature/Admin/UserManagementTest.php`
- `resources/js/config/admin-navigation.ts` — wire `Pengguna` to the route.

### Filters

- `role`: `all` | `customer` | `supplier` | `admin`, default `all`.
- `search`: nullable string, max 100. Matches `name`, `username`, or `email`
  with `LIKE %term%`.
- Pagination: 15 per page, ordered `created_at` desc, tie-break `name` asc.

Counts come from the **whole** `users` table, not the filtered set, so the tab
numbers do not move while searching. One `select role, count(*) group by role`
query, plus one total.

### Detail payload per role

- `customer`: `full_name`, `phone`, `address_count`, `joined_pool_count`.
- `supplier`: `business_name`, `contact_name`, `business_email`, `phone`,
  `address`, `verification_status`, `product_count`.
- `admin`: none.

Detail is returned for every row on the current page (eager-loaded with
`withCount`), so selecting a row needs no extra request.

### UI

- Desktop: role tab strip with counts + search box; 12-column grid with the
  table in 8 and the detail panel in 4. Selected row highlighted with
  `bg-light-primary-container/30`.
- Mobile: role chips, search input, stacked user cards; tapping a card opens
  the detail in the existing `Modal`.
- Table columns: Pengguna (avatar, name, `@username • email`), Peran (badge),
  Daftar (date, `Asia/Jakarta`), Aksi (Lihat). No Status column.
- Empty state: "Pengguna tidak ditemukan" with a hint to change the search.
- Role badges: Customer `neutral`, Supplier `warning`, Admin a filled
  warm-brown pill.
- The detail panel's "Nonaktifkan Akun" button is **not rendered**.

## Testing

Feature tests cover: guest redirect, non-admin 403, listing and ordering,
role filter, search across name/username/email, per-role counts independent of
the search, pagination, role-aware detail for customer and supplier, admin
detail carrying no extra profile, and that no deactivation route exists.

## Left to the builder

- Exact copy for the empty state and detail labels.
- Avatar fallback (initials) when no profile image exists.
- Whether the first row is auto-selected (default: yes, so the desktop panel
  is never empty on load).
