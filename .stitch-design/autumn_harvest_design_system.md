---
name: "Autumn Harvest"
description: "Warm, grounded, and trustworthy design system for BahanBakuKolektif, an Indonesian collective raw-material purchasing platform for culinary SMEs."
---

## Overview

Autumn Harvest embodies the warmth of Indonesian culinary kitchens, abundant harvests, and community solidarity (*gotong royong*). Designed for culinary UMKM owners (warung, bakery, catering, and street-food entrepreneurs) alongside verified agricultural and wholesale suppliers, the interface feels approachable, honest, and financially transparent.

The visual style blends **Warm Editorial Craft** with **Structured Utility**: generous cream surfaces evoke natural paper and unbleached flour, deep roasted brown anchors typography and trust, harvest amber drives primary actions, and crisp crimson highlights collective pool savings. Every element is built for rapid scanning of prices, MOQ progress, and deadlines on both desktop and mobile screens.

## Colors

The palette pairs warm cream grounds (`#FEF3C7`) and pale cream surfaces (`#FFFBEB`) with deep roasted brown (`#78350F`) ink, medium brown (`#92400E`) secondary text, and harvest amber (`#D97706`, hover `#B45309`, light accent `#FBBF24`) primary CTAs. Dark red (`#B91C1C`) highlights collective pool pricing, green (`#15803D`) marks "Hemat" savings badges, amber (`#F59E0B`) signals pending states, dark red (`#991B1B`) marks errors, and dark blue (`#1E40AF`) marks informational notices. Small text always uses `#78350F` rather than amber to maintain WCAG AA contrast.

```yaml
colors:
  warm-brown: "#78350F"
  on-warm-brown: "#FFFBEB"
  medium-brown: "#92400E"
  pale-cream: "#FFFBEB"
  warm-cream: "#FEF3C7"
  harvest-amber: "#D97706"
  amber-hover: "#B45309"
  amber-accent: "#FBBF24"
  on-harvest-amber: "#2A2A2A"
  amber-gold: "#F59E0B"
  on-amber-gold: "#71320E"
  card-border: "#FDE68A"
  pool-red: "#B91C1C"
  savings-green: "#15803D"
  savings-bg: "#DCFCE7"
  warning-amber: "#F59E0B"
  danger-red: "#991B1B"
  info-blue: "#1E40AF"
  light:
    primary: "#B45309"
    on-primary: "#FFFFFF"
    primary-container: "#FEF3C7"
    on-primary-container: "#78350F"
    secondary: "#78350F"
    on-secondary: "#FFFBEB"
    secondary-container: "#FDE68A"
    on-secondary-container: "#78350F"
    tertiary: "#B91C1C"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FEE2E2"
    on-tertiary-container: "#991B1B"
    error: "#991B1B"
    on-error: "#FFFFFF"
    error-container: "#FEE2E2"
    on-error-container: "#991B1B"
    background: "#FEF3C7"
    on-background: "#78350F"
    surface: "#FFFBEB"
    surface-dim: "#FDE68A"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FFFBEB"
    surface-container: "#FEF3C7"
    surface-container-high: "#FDE68A"
    surface-container-highest: "#FBBF24"
    on-surface: "#78350F"
    surface-variant: "#FFFBEB"
    on-surface-variant: "#92400E"
    outline: "#D97706"
    outline-variant: "#FDE68A"
    inverse-surface: "#78350F"
    inverse-on-surface: "#FFFBEB"
    inverse-primary: "#FBBF24"
    shadow: "#78350F"
    scrim: "#78350F"
  dark:
    primary: "#FFB77D"
    on-primary: "#4D2600"
    primary-container: "#D97707"
    on-primary-container: "#432000"
    secondary: "#FFB693"
    on-secondary: "#561F00"
    secondary-container: "#76330D"
    on-secondary-container: "#FC9E6F"
    tertiary: "#FFB4AB"
    on-tertiary: "#690005"
    tertiary-container: "#FF5449"
    on-tertiary-container: "#5B0004"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#1A120B"
    on-background: "#F2DFD3"
    surface: "#1A120B"
    surface-dim: "#1A120B"
    surface-bright: "#42372F"
    surface-container-lowest: "#150C06"
    surface-container-low: "#231A13"
    surface-container: "#271E16"
    surface-container-high: "#322820"
    surface-container-highest: "#3E332B"
    on-surface: "#F2DFD3"
    surface-variant: "#554336"
    on-surface-variant: "#DBC2B0"
    outline: "#A38C7C"
    outline-variant: "#554336"
    inverse-surface: "#F2DFD3"
    inverse-on-surface: "#392E26"
    inverse-primary: "#904D00"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

Autumn Harvest uses **Inter** across all display headings, body copy, labels, and tabular pricing. Bold headings and primary body text use dark brown (`#78350F`), while secondary labels use medium brown (`#92400E`).

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop uses a centered **Fixed-Max-Width Grid** (`max-w-7xl` / `1200px` content container) with a 12-column structure and generous vertical section rhythm (`48px`–`64px`). Mobile (`390px`) collapses multi-column grids into single-column stacks with `16px`–`20px` horizontal page padding. An `8px` base unit (with `4px` half-step) governs all component padding and grid gaps.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal surface layering** and **crisp warm-amber hairline borders** (`#FDE68A`) rather than heavy drop shadows. White product cards sit cleanly on warm cream (`#FEF3C7`) or pale cream (`#FFFBEB`) grounds with `1px` `#FDE68A` borders and soft warm-tinted ambient shadows (`0 4px 16px rgba(120, 53, 15, 0.08)`).

## Shapes

Corners are friendly and organic (`12px`–`16px`), using `12px` (`DEFAULT` and `md`) for buttons, inputs, and pool cards, `16px` (`lg`) for panels and feature containers, and `9999px` (`full`) for savings badges, verified pills, and progress bar tracks.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, purposeful, and understated. Button hovers and accordion toggles respond in `150ms` using `ease-out`, while floating card reveals and progress fills decelerate smoothly. Respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and color properties.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Copy is written in clear, warm, practical **Bahasa Indonesia** tailored to UMKM culinary owners.

- **Tone of voice:** Helpful, transparent, and community-driven (*"Belanja bareng, harga lebih hemat"*). Avoid corporate jargon or vague promises.
- **Capitalisation:** Sentence case for headings and descriptions; concise title case for navigation links and button labels (`Gabung Pool`, `Mulai Gabung Pool`, `Daftar Sebagai Supplier`).
- **Numbers & currency:** Use Indonesian Rupiah formatting (`Rp 11.500/kg`) with `tabular-nums`, clear unit weights (`kg`, `liter`, `karung`), and explicit MOQ targets (`64 / 100 kg, MOQ 50`).

## Iconography

All icons across BahanBakuKolektif use **Lucide Icons** (`lucide@1.89.0`, `stroke-width="2"`) with a strict single-icon-per-context standard to eliminate redundant variants:

- **Brand & Commerce:** `shopping-basket` (logo/brand), `store` (supplier/toko), `package` (produk/stok/pesanan/gudang), `layers` (pool/batch), `layout-grid` (kategori), `tag` (harga/promo/hemat)
- **Status & Feedback:** `check-circle` (selesai/berhasil/terkonfirmasi), `check` (centang stepper/checkbox), `badge-check` (supplier terverifikasi), `shield-check` (escrow/keamanan/admin), `alert-circle` (error/gagal), `alert-triangle` (peringatan/perlu perhatian), `x-circle` (ditolak/dibatalkan), `info` (informasi), `help-circle` (bantuan)
- **Time, Shipping & Location:** `clock` (waktu/countdown/menunggu/kedaluwarsa), `calendar` (tanggal), `calendar-x` (tautan/jadwal kedaluwarsa), `truck` (pengiriman/kurir), `route` (lacak rute), `map-pin` (lokasi/alamat)
- **Finance & Payments:** `wallet` (dompet/pembayaran/payout/hemat), `landmark` (transfer bank), `rotate-ccw` (refund/kirim ulang/retur), `receipt` (riwayat transaksi/invoice), `qr-code` (QRIS)
- **Navigation & Actions:** `arrow-left`, `arrow-right`, `arrow-up`, `arrow-down`, `chevron-right`, `chevron-left`, `chevron-down`, `chevron-up`, `menu`, `home`, `layout-dashboard`, `compass`, `plus`, `minus`, `pencil`, `search`, `sliders-horizontal`, `filter-x`, `refresh-cw`, `download`, `upload`, `copy`, `send`, `x`
- **Account & Media:** `user`, `users`, `log-out`, `lock`, `eye`/`eye-off`, `mail`, `mail-check`, `bell`, `bell-off`, `star` (`fill-current` when active), `camera`, `clipboard-check`, `trending-up`, `wifi-off`, `headphones`, `wrench`, `zap`, `loader-2`

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Accordion** → `@components/accordion.html` — `accordion-single`, `accordion-group`
- **Badge** → `@components/badge.html` — `badge-success`, `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-secondary`, `button-cream`, `button-primary-disabled`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Countdown** → `@components/countdown.html` — `countdown-default`
- **Customer Navbar** → `@components/customer-navbar.html` — `customer-navbar-default`
- **Pool Card** → `@components/pool-card.html` — `pool-card-default`
- **Pool Progress** → `@components/pool-progress.html` — `pool-progress-default`
- **Status Badges** → `@components/status-badges.html` — `status-badges-default`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
