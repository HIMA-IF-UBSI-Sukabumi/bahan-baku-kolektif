# Monitoring Operasional Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an admin-only operational monitoring page for pools, transactions, deliveries, refunds, and supplier payouts, with searchable/filterable paginated records, CSV exports, and clear anomaly indicators.

**Architecture:** Add an admin-only Inertia route backed by a Form Request, a thin controller, and an operational monitoring service that builds typed presentation data and shared filtered Eloquent queries. Render five linked sections in a React page using `AdminLayout`, existing global components, generated Wayfinder routes, and page-local components.

**Tech Stack:** Laravel 13, PHP 8.5, Pest 5, Inertia.js v3, React 19, TypeScript, Tailwind CSS v4, Wayfinder, lucide-react.

**Spec:** Approved Monitoring Operasional design in the conversation (2026-12-09); visual reference `.stitch-design/monitoring_operasional_desktop/code.html`; design tokens `system-design.md`.

## Global Constraints

- Use only existing dependencies and existing database tables/enums; no schema or status changes.
- Restrict page and CSV export to authenticated `ADMIN` users.
- Use Form Request validation, eager loading, and filtered/paginated Eloquent queries; do not mutate operational records.
- Keep five distinct sections (pool, transaction, delivery, refund, payout) with anchor navigation, search/date filters, per-section status filters and independent pagination.
- Follow `AdminLayout`, global `DataTable`/`Badge`/`StatCard` conventions and `system-design.md` tokens; do not change global layout or design tokens.
- Use Inertia router and generated Wayfinder helpers for frontend visits/download links; do not use fetch, axios, or hardcoded route URLs.
- Keep payout account identifiers masked in both page props and CSV output.
- Keep all UI copy in Bahasa Indonesia and label simulated finance operations as simulation.

## Review Focus

- Guest and non-admin access: guests redirect to login; customer/supplier roles receive 403 (Task 1).
- Invalid or inverted date range and unsupported per-area status: validation errors are returned without running invalid filters (Task 1).
- Search/date/status filters and independent pagination: only matching records appear and pagination retains active query parameters (Task 1).
- Empty datasets: all sections and summary/anomaly props render safe empty/zero defaults (Task 1).
- Sensitive or spreadsheet-active export values: payout account identifiers remain masked and untrusted CSV text beginning with formula characters is neutralized (Task 2).

---

### Task 1: Add monitored data query and Inertia endpoint

**Files:**
- Create: `tests/Feature/Admin/OperationalMonitoringTest.php`
- Create: `app/Http/Requests/Admin/OperationalMonitoringRequest.php`
- Create: `app/Services/AdminOperationalMonitoringService.php`
- Create: `app/Http/Controllers/Admin/OperationalMonitoringController.php`
- Modify: `routes/web.php`

**Interfaces:**
- Request filters: `search`, `date_from`, `date_to`, `pool_status`, `transaction_status`, `delivery_status`, `refund_status`, `payout_status`.
- Service: `build(array $filters, User $admin): array`; return `pools`, `transactions`, `deliveries`, `refunds`, and `payouts` paginators; normalized `filters` (`search`, `dateFrom`, `dateTo`, `poolStatus`, `transactionStatus`, `deliveryStatus`, `refundStatus`, `payoutStatus`); `poolStats`; `anomalies`; `notificationCount`; and `pendingSupplierCount`. Add `exportCsv(string $section, array $filters): StreamedResponse`; both methods reuse one private section-query builder.
- Each paginator contains explicit row arrays for only the fields displayed in its section; status values use existing enum backing values. Use ISO date strings and decimal strings for money values, with separate formatted labels for UI display where needed.
- `poolStats` groups all pools as `total`, `active` (`OPEN`), `moqReached` (`MOQ_REACHED`), and `endedOrCanceled` (`EXPIRED` or `CANCELED`). `anomalies` counts `FAILED` transactions, deliveries, refunds, and payouts. These summaries are not narrowed by table filters.
- Shared `search` and date filters apply to all sections; search checks pool title/product/supplier, transaction code/customer/pool, delivery tracking/courier/customer/pool, refund code/customer/pool, and payout code/supplier/pool. Date filters use `pools.start_at`, `transactions.created_at`, `deliveries.created_at`, `refunds.requested_at`, and `payouts.requested_at` respectively.
- Named routes: `admin.operational-monitoring.index` and (Task 2) `admin.operational-monitoring.export` (`section` values are `pools`, `transactions`, `deliveries`, `refunds`, or `payouts`).
- Each paginator shows 10 rows, uses its own query page key (`pools_page`, `transactions_page`, `deliveries_page`, `refunds_page`, `payouts_page`), and calls `withQueryString()`.

- [x] **Step 1: Write failing feature tests** named `admin can view monitoring operational records with summary and anomaly counts`, `guests are redirected to login from operational monitoring`, `non-admin users cannot view operational monitoring`, `filters each section by search date and its own status`, `rejects invalid date ranges and unsupported statuses`, `preserves independent section filters during pagination`, and `returns safe empty defaults when no operational records exist`. Assert all five paginators, the four pool KPI values, anomaly counts, requested row matches, preserved query parameters, validation errors, and zero/empty defaults. Assert the exact Inertia component name in Task 3 after its page file exists. Build records with existing model creation patterns; use uniquely named test helpers local to this test file.
- [x] **Step 2: Run the focused tests** with `php artisan test --compact tests/Feature/Admin/OperationalMonitoringTest.php` and confirm they fail because the endpoint does not exist.
- [x] **Step 3: Implement request, service, controller, and route.** Validate status filters against existing enum values and dates with `date_to` after or equal to `date_from`; authorize only `UserRole::Admin`. Eager-load only table relations needed: pool product/supplier; transaction participant customer/pool; delivery participant customer/pool and courier; refund participant customer/pool; payout supplier/pool. Compute pool KPI buckets and failed transaction/delivery/refund/payout anomaly counts from existing statuses. Map results to explicit page arrays, masking payout account identifiers.
- [x] **Step 4: Rerun the focused feature tests** and confirm access, filtering, props, empty state, and pagination pass.
- [x] **Step 5: Run `vendor/bin/pint --dirty --format agent`** and confirm modified PHP files are formatted.

### Task 2: Add CSV export with safe, filtered output

**Files:**
- Modify: `tests/Feature/Admin/OperationalMonitoringTest.php`
- Modify: `app/Http/Requests/Admin/OperationalMonitoringRequest.php`
- Modify: `app/Services/AdminOperationalMonitoringService.php`
- Modify: `app/Http/Controllers/Admin/OperationalMonitoringController.php`
- Modify: `routes/web.php`

**Interfaces:**
- Export route: `GET /admin/operational-monitoring/{section}/export`, named `admin.operational-monitoring.export`; `section` is one of `pools`, `transactions`, `deliveries`, `refunds`, or `payouts`.
- Export uses shared search/date filters and only the matching section's status filter, then streams a CSV response with a section-specific filename.

- [x] **Step 1: Write failing export tests** named `admin can export a filtered csv for each monitoring section`, `guests and non-admins cannot export operational data`, and `payout export masks account identifiers and neutralizes spreadsheet formulas`. Assert CSV content type/download filename, selected section and filter results, 403/guest redirect behavior, masked last four digits, and apostrophe-prefixing for untrusted text that begins with `=`, `+`, `-`, or `@`.
- [x] **Step 2: Run only the export tests** with `php artisan test --compact tests/Feature/Admin/OperationalMonitoringTest.php --filter=export` and confirm they fail.
- [x] **Step 3: Implement the validated export route and streamed CSV output** using the same service query constraints as the corresponding table. Return only fields shown in that section and mask financial destination identifiers before serialization.
- [x] **Step 4: Rerun export tests** and confirm section, filter, authorization, privacy, and CSV-safety assertions pass.
- [x] **Step 5: Run `vendor/bin/pint --dirty --format agent`** and confirm PHP formatting passes.

### Task 3: Build the Inertia monitoring page

**Files:**
- Create: `resources/js/pages/admin/operational-monitoring/index.tsx`
- Create: `resources/js/pages/admin/operational-monitoring/types.ts`
- Create: `resources/js/pages/admin/operational-monitoring/components/monitoring-filters.tsx`
- Create: `resources/js/pages/admin/operational-monitoring/components/monitoring-section.tsx`
- Modify: `resources/js/config/admin-navigation.ts`
- Generated by Wayfinder: relevant admin monitoring route helpers under `resources/js/routes/` (do not hand-edit generated files)

**Interfaces:**
- Page props mirror Task 1 service output, with explicit TS interfaces for each row and paginator.
- `MonitoringFilters` receives `filters`, current Inertia processing state, and an `onApply` callback.
- `MonitoringSection<Row>` receives its section key/title, columns, rows, pagination links, status options/current filter, and export URL.

- [x] **Step 1: Generate Wayfinder helpers** with `php artisan wayfinder:generate`, then confirm imports resolve from `@/routes/admin/operational-monitoring`.
- [x] **Step 2: Implement page-local types and reusable section/filter components.** Use named lucide-react icon imports and centralized status metadata for consistent status icon/tone mapping.
- [x] **Step 3: Implement the page using five anchor-linked sections.** Include pool KPI strip; search and date range; each section's enum-backed status filter, responsive data table, pagination and CSV link; visible loading state during Inertia navigation; empty states; validation/error notice; anomaly summary; simulation notice. Set the persistent `AdminLayout`, title, notification count, and pending supplier count.
- [x] **Step 4: Add a dedicated `Monitoring Operasional` item to the existing admin navigation configuration using the generated Wayfinder index route. Keep section navigation inside the page's quick-jump anchors and do not alter `AdminLayout` or `Sidebar`.**
- [x] **Step 5: Run `npm run check` and `npm run types:check`** and fix any failures in scoped files.

### Task 4: Verify the full feature

**Files:**
- No additional files unless a test reveals a defect.

- [x] **Step 1: Run `php artisan test --compact tests/Feature/Admin/OperationalMonitoringTest.php`** and confirm all feature tests pass.
- [x] **Step 2: Run `vendor/bin/pint --dirty --format agent`** and confirm PHP formatting passes.
- [x] **Step 3: Run `composer test`** and confirm Pint checks, PHPStan, and the full PHP test suite pass.
- [x] **Step 4: Run `npm run check` and `npm run types:check`** and confirm lint/type checks pass.
- [x] **Step 5: Run `npm run build`** and confirm the production frontend build succeeds.
- [x] **Step 6: Run `php artisan migrate:status` and `php artisan route:list --path=admin/operational-monitoring`**; confirm migrations are unchanged and both routes use `auth` and `role:ADMIN` middleware.

---
