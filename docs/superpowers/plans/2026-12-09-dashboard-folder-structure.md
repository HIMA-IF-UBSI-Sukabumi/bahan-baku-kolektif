# Dashboard Folder Structure Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Refactor the admin dashboard from loose page files into a `resources/js/pages/dashboard/` folder that follows the existing login/register page structure.

**Architecture:** Keep `dashboard/index.tsx` as the Inertia page entry. Move shared dashboard types and icon mappings into `dashboard/`, and move the UI sections and table column definitions into focused `dashboard/components/` files. Preserve all current server props and route behavior; this is a structural refactor with no feature changes.

**Tech Stack:** React, TypeScript, Inertia, Tailwind CSS, Lucide React, Recharts.

**Spec:** User request: “make dashboard jadi folder kayak @resources/js/pages/login/components/” and “iya” to the proposed decomposition.

## Global Constraints

- Preserve `/dashboard` Inertia component resolution as `dashboard/index`.
- Preserve all existing dashboard props and range-filter behavior exactly.
- Do not move or modify reusable global components under `resources/js/components/`.
- Keep all imports relative within `dashboard/` unless `@/` imports are required for global components or routes.
- Do not add dependencies or documentation beyond this implementation plan.
- Do not modify `browser-test/`.
- Finish with `npm run types:check` and `npm run build` passing.

## Review Focus

- **Old imports:** no file may import removed `dashboard.tsx`, `dashboard.types.ts`, `dashboard-icons.ts`, or `dashboard-columns.tsx` paths. Verify via `grep`.
- **Inertia resolution:** the route still renders `dashboard`, and the page resolver loads `pages/dashboard/index.tsx`.
- **Range filter:** partial reload still sends `{ range: value }` and preserves state/scroll.
- **Icon keys:** the server-supplied `iconKey` values still resolve to Lucide components.
- **Empty states:** attention, activity, and pie empty-state copy remains unchanged.

---

### Task 1: Move dashboard types and icon mappings

**Files:**
- Create: `resources/js/pages/dashboard/dashboard.types.ts`
- Create: `resources/js/pages/dashboard/dashboard-icons.ts`
- Delete: `resources/js/pages/dashboard.types.ts`
- Delete: `resources/js/pages/dashboard-icons.ts`

**Interfaces:**
- Produces: `DashboardProps`, `DashboardRange`, `StatCardData`, `AttentionItem`, `ActivityItem`, `statIcons`, `activityIcons` at their original shapes in the new folder.

- [ ] **Step 1: Create the folder and move the existing support files**

```bash
mkdir -p resources/js/pages/dashboard/components
mv resources/js/pages/dashboard.types.ts resources/js/pages/dashboard/dashboard.types.ts
mv resources/js/pages/dashboard-icons.ts resources/js/pages/dashboard/dashboard-icons.ts
```

- [ ] **Step 2: Update icon imports for the moved folder**

In `resources/js/pages/dashboard/dashboard-icons.ts`, retain the current exports and update the local type import to:

```ts
import type { ActivityIconKey, StatIconKey } from './dashboard.types';
```

- [ ] **Step 3: Verify no type or icon export changed**

Run: `sed -n '1,220p' resources/js/pages/dashboard/dashboard.types.ts`
Expected: `DashboardProps`, `DashboardRange`, `StatCardData`, `AttentionItem`, `ActivityItem`, and all icon key unions remain unchanged.

Run: `sed -n '1,160p' resources/js/pages/dashboard/dashboard-icons.ts`
Expected: `statIcons` and `activityIcons` export the same Lucide mappings.

- [ ] **Step 4: Commit**

```bash
git add resources/js/pages/dashboard/dashboard.types.ts resources/js/pages/dashboard/dashboard-icons.ts
git commit -m "refactor(admin): move dashboard types and icons into dashboard folder"
```

---

### Task 2: Move dashboard table definitions into components

**Files:**
- Create: `resources/js/pages/dashboard/components/dashboard-columns.tsx`
- Delete: `resources/js/pages/dashboard-columns.tsx`

**Interfaces:**
- Produces: `attentionColumns` and `activityColumns` from `dashboard/components/dashboard-columns.tsx`.
- Consumes: `DataTableColumn`, `ActivityItem`, `ActivityTone`, `AttentionItem`, `activityIcons`.

- [ ] **Step 1: Move the table definition file**

```bash
mv resources/js/pages/dashboard-columns.tsx resources/js/pages/dashboard/components/dashboard-columns.tsx
```

- [ ] **Step 2: Update imports in the moved file**

In `resources/js/pages/dashboard/components/dashboard-columns.tsx`, change:

```ts
import { activityIcons } from './dashboard-icons';
```

to:

```ts
import { activityIcons } from '../dashboard-icons';
```

and change:

```ts
} from './dashboard.types';
```

to:

```ts
} from '../dashboard.types';
```

- [ ] **Step 3: Verify the moved file compiles independently**

Run: `npm run types:check`
Expected: PASS. Until `dashboard.tsx` is moved and imports are updated, this step may fail on stale imports from the entry file; that failure is not a pass. Do not proceed to Task 3 until imports in all related files are internally consistent.

- [ ] **Step 4: Commit**

```bash
git add resources/js/pages/dashboard/components/dashboard-columns.tsx

git commit -m "refactor(admin): move dashboard table columns into components"
```

---

### Task 3: Move the Inertia entry to dashboard/index.tsx

**Files:**
- Create: `resources/js/pages/dashboard/index.tsx`
- Delete: `resources/js/pages/dashboard.tsx`
- Modify: `resources/js/pages/dashboard/components/dashboard-columns.tsx` imports if needed

**Interfaces:**
- Consumes: `DashboardProps`, `DashboardRange`, `statIcons`, `attentionColumns`, `activityColumns`, route helper `dashboard`, and all existing global dashboard widgets.
- Produces: default Inertia page component that renders the admin dashboard.

- [ ] **Step 1: Move the page entry**

```bash
mv resources/js/pages/dashboard.tsx resources/js/pages/dashboard/index.tsx
```

- [ ] **Step 2: Update local imports in `index.tsx`**

Change:

```ts
import { activityColumns, attentionColumns } from './dashboard-columns';
import { statIcons } from './dashboard-icons';
import type { DashboardProps, DashboardRange } from './dashboard.types';
```

to:

```ts
import { activityColumns, attentionColumns } from './components/dashboard-columns';
import { statIcons } from './dashboard-icons';
import type { DashboardProps, DashboardRange } from './dashboard.types';
```

- [ ] **Step 3: Verify no old dashboard page path remains**

Run: `grep -R "pages/dashboard.tsx\|from './dashboard-columns'\|from './dashboard-icons'\|from './dashboard.types'" -n resources/js routes app 2>/dev/null`
Expected: no matches for the old file paths. The index file should contain `from './dashboard-types'` only if a typo; otherwise use `dashboard.types` exactly.

- [ ] **Step 4: Run type-check**

Run: `npm run types:check`
Expected: PASS, proving `dashboard/index.tsx` resolves through the Vite Inertia page resolver convention.

- [ ] **Step 5: Commit**

```bash
git add resources/js/pages/dashboard/index.tsx resources/js/pages/dashboard/components/dashboard-columns.tsx
git commit -m "refactor(admin): move dashboard entry into dashboard folder"
```

---

### Task 4: Split the dashboard page into focused components

**Files:**
- Create: `resources/js/pages/dashboard/components/date-range-filter.tsx`
- Create: `resources/js/pages/dashboard/components/metric-cards.tsx`
- Create: `resources/js/pages/dashboard/components/attention-table.tsx`
- Create: `resources/js/pages/dashboard/components/transaction-chart.tsx`
- Create: `resources/js/pages/dashboard/components/pool-status-chart.tsx`
- Create: `resources/js/pages/dashboard/components/order-distribution-chart.tsx`
- Create: `resources/js/pages/dashboard/components/recent-activities.tsx`
- Modify: `resources/js/pages/dashboard/index.tsx`

**Interfaces:**
- `DateRangeFilter({ range, onChange }: { range: DashboardRange; onChange: (range: DashboardRange) => void })`: renders the existing three range buttons and active state.
- `MetricCards({ cards }: { cards: StatCardData[] })`: renders the six-card grid and maps `iconKey` to `statIcons`.
- `AttentionTable({ items }: { items: AttentionItem[] })`: renders `ChartCard`, count badge, `DataTable`, and empty copy.
- `TransactionChart({ rangeLabel, data }: { rangeLabel: string; data: LineChartPoint[] })`: renders the line chart card and Indonesian million-Rupiah label.
- `PoolStatusChart({ data, total }: { data: BarChartDatum[]; total: number })`: renders the pool-status bar chart card.
- `OrderDistributionChart({ data, total }: { data: PieChartDatum[]; total: number })`: renders the pie chart card and empty state.
- `RecentActivities({ activities }: { activities: ActivityItem[] })`: renders the activity card/table and empty copy.

- [ ] **Step 1: Extract `DateRangeFilter`**

Create `resources/js/pages/dashboard/components/date-range-filter.tsx` with the exact props above. Move the existing `dateRanges`, `cn`, range button markup, and `aria-pressed` behavior unchanged.

- [ ] **Step 2: Extract `MetricCards`**

Create `resources/js/pages/dashboard/components/metric-cards.tsx`. Import `StatCard`, `statIcons`, and `StatCardData`; render the existing grid unchanged.

- [ ] **Step 3: Extract `AttentionTable`**

Create `resources/js/pages/dashboard/components/attention-table.tsx`. Move the existing `TriangleAlert` chart card, count badge, and `DataTable` call unchanged. Import `attentionColumns` from `./dashboard-columns`.

- [ ] **Step 4: Extract `TransactionChart`**

Create `resources/js/pages/dashboard/components/transaction-chart.tsx`. Import `ChartCard`, `LineChartWidget`, and `LineChartPoint`; keep `rangeLabel` in subtitle and format values with Indonesian `Intl.NumberFormat('id-ID')`.

- [ ] **Step 5: Extract `PoolStatusChart`**

Create `resources/js/pages/dashboard/components/pool-status-chart.tsx`. Import `ChartCard`, `BarChartWidget`, and `BarChartDatum`; keep the current total formatting and `lg:col-span-5` layout.

- [ ] **Step 6: Extract `OrderDistributionChart`**

Create `resources/js/pages/dashboard/components/order-distribution-chart.tsx`. Import `ChartCard`, `PieChartWidget`, and `PieChartDatum`; keep center value, `Pesanan`, and `Belum ada pesanan pada periode ini.` unchanged.

- [ ] **Step 7: Extract `RecentActivities`**

Create `resources/js/pages/dashboard/components/recent-activities.tsx`. Import `ChartCard`, `DataTable`, `ActivityItem`, and `activityColumns`; keep `Belum ada aktivitas.` unchanged.

- [ ] **Step 8: Make `index.tsx` an orchestration page**

Remove widget and table imports no longer needed. Import the seven focused components. Keep only `Head`, `AdminLayout`, `router`, `dashboard`, types, and `DateRangeFilter` range reload logic in `index.tsx`.

- [ ] **Step 9: Verify and commit**

Run: `npm run types:check`
Expected: PASS.

Run: `npm run build`
Expected: PASS.

```bash
git add resources/js/pages/dashboard

git commit -m "refactor(admin): split dashboard page into focused components"
```

---

### Task 5: Final verification and stale-import cleanup

**Files:**
- Modify: none unless stale imports remain

- [ ] **Step 1: Confirm old page files are gone**

Run: `test ! -e resources/js/pages/dashboard.tsx && test ! -e resources/js/pages/dashboard-types.ts && test ! -e resources/js/pages/dashboard-icons.ts && test ! -e resources/js/pages/dashboard-columns.tsx`
Expected: exit code 0.

- [ ] **Step 2: Confirm no stale imports**

Run: `grep -R "dashboard-columns\|dashboard.types\|dashboard-icons\|pages/dashboard" -n resources/js/pages resources/js 2>/dev/null | sort`
Expected: matches only valid imports under `resources/js/pages/dashboard/`.

- [ ] **Step 3: Run full verification**

Run: `npm run types:check`
Expected: PASS.

Run: `npm run build`
Expected: PASS.

Run: `php artisan test --compact tests/Feature/Admin/DashboardTest.php`
Expected: PASS, 19 tests.

Run: `php artisan test --compact`
Expected: PASS, 53 tests.

- [ ] **Step 4: Commit formatting-only changes, if any**

```bash
git status --short
git add <only files changed by formatting>
git commit -m "chore(admin): format dashboard folder refactor"
```

Skip the commit if the working tree is clean except for pre-existing user changes.

- [ ] **Step 5: Confirm dashboard page resolves**

Run: `php artisan route:list --name=dashboard --method=GET`
Expected: `/dashboard` remains routed to `DashboardController`.

---

## Self-Review

- **Spec coverage:** folder structure, login/register-style entry, component decomposition, route compatibility, and behavior preservation are covered.
- **Type consistency:** `DashboardProps` and `DashboardRange` remain exported from `dashboard.types.ts`; `StatCardData`, `AttentionItem`, and `ActivityItem` are consumed exactly as server data contracts.
- **Review Focus:** old imports, Inertia resolution, range reloads, icon key mappings, and empty states are covered.
