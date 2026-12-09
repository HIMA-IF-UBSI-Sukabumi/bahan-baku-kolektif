---
name: "Autumn Harvest"
description: "Warm, grounded, and trustworthy design system for BahanBakuKolektif, an Indonesian collective raw-material purchasing platform for culinary SMEs."
---

# Autumn Harvest

## Overview

Autumn Harvest embodies the warmth of Indonesian culinary kitchens, abundant harvests, and community solidarity (*gotong royong*). Designed for culinary UMKM owners (warung, bakery, catering, and street-food entrepreneurs) alongside verified agricultural and wholesale suppliers, the interface feels approachable, honest, and financially transparent.

The visual style blends **Warm Editorial Craft** with **Structured Utility**: generous cream surfaces evoke natural paper and unbleached flour, deep roasted brown anchors typography and trust, harvest amber drives primary actions, and crisp crimson highlights collective pool savings. Every element is built for rapid scanning of prices, MOQ progress, and deadlines on desktop and mobile screens.

## Colors

Use the Tailwind v4 color tokens from `resources/css/app.css` (for example, `bg-warm-cream`, `text-warm-brown`, `bg-pool-red`, and `text-info-blue`). Light and dark semantic palettes are available under `light-*` and `dark-*` token names.

The palette pairs warm cream grounds (`#FEF3C7`) and pale cream surfaces (`#FFFBEB`) with deep roasted brown (`#78350F`) ink, medium brown (`#92400E`) secondary text, and harvest amber (`#D97706`, hover `#B45309`, light accent `#FBBF24`) primary CTAs. Dark red (`#B91C1C`) highlights collective pool pricing, green (`#15803D`) marks savings, amber (`#F59E0B`) signals pending states, dark red (`#991B1B`) marks errors, and dark blue (`#1E40AF`) marks informational notices. Small text uses `#78350F` rather than amber to maintain WCAG AA contrast.

### Base tokens

| Token | Hex | Use |
| --- | --- | --- |
| `warm-brown` | `#78350F` | Primary text and trust anchors |
| `on-warm-brown` | `#FFFBEB` | Text on warm brown |
| `medium-brown` | `#92400E` | Secondary text |
| `pale-cream` | `#FFFBEB` | Surface |
| `warm-cream` | `#FEF3C7` | Page background |
| `harvest-amber` | `#D97706` | Primary actions |
| `amber-hover` | `#B45309` | Hover state |
| `amber-accent` | `#FBBF24` | Light accent |
| `on-harvest-amber` | `#2A2A2A` | Text on harvest amber |
| `amber-gold` | `#F59E0B` | Pending state |
| `on-amber-gold` | `#71320E` | Text on amber gold |
| `card-border` | `#FDE68A` | Card outlines |
| `pool-red` | `#B91C1C` | Collective pool pricing |
| `savings-green` | `#15803D` | Savings indicator |
| `savings-bg` | `#DCFCE7` | Savings badge background |
| `warning-amber` | `#F59E0B` | Warning state |
| `danger-red` | `#991B1B` | Error state |
| `info-blue` | `#1E40AF` | Information state |

The complete light and dark semantic palettes are also defined in `resources/css/app.css` as `light-*` and `dark-*` Tailwind color tokens, including primary, secondary, tertiary, error, background, surface, outline, inverse, shadow, and scrim colors.

## Typography

Use **Inter** for display headings, body copy, labels, and tabular pricing. It is loaded in `resources/css/app.css` and configured as Tailwind's default `font-sans`. Bold headings and primary body text use dark brown (`#78350F`); secondary labels use medium brown (`#92400E`).

| Style | Size / line height | Weight | Letter spacing |
| --- | --- | --- | --- |
| Display large | 48px / 56px | 700 | -0.5px |
| Display large mobile | 32px / 38px | 700 | -0.25px |
| Headline large | 36px / 44px | 700 | -0.25px |
| Headline large mobile | 28px / 34px | 700 | 0 |
| Headline medium | 24px / 32px | 700 | 0 |
| Title large | 20px / 28px | 700 | 0 |
| Title medium | 16px / 24px | 700 | 0 |
| Body large | 18px / 28px | 400 | 0 |
| Body medium | 15px / 24px | 400 | 0 |
| Body small | 13px / 20px | 400 | 0 |
| Label large | 14px / 20px | 700 | 0.1px |
| Label small | 12px / 16px | 700 | 0.2px |
| Mono medium | 13px / 18px | 600 | 0 |

## Layout and spacing

Desktop uses a centered fixed maximum-width grid (`max-w-7xl`, approximately `1200px`) with 12 columns and generous vertical section rhythm (`48px`–`64px`). At mobile width (`390px`), multi-column grids collapse into single-column stacks with `16px`–`20px` horizontal page padding. An `8px` base unit, with `4px` half steps, governs component padding and grid gaps.

| Spacing token | Value |
| --- | --- |
| Gutter xs | 4px |
| Gutter sm | 8px |
| Gutter md | 16px |
| Gutter lg | 24px |
| Gutter xl | 32px |
| Section | 48px |
| Page margin | 24px |

## Elevation and depth

Hierarchy relies on tonal surface layering and crisp warm-amber hairline borders (`#FDE68A`) rather than heavy drop shadows. White product cards sit cleanly on warm cream (`#FEF3C7`) or pale cream (`#FFFBEB`) grounds with `1px` borders and soft warm-tinted ambient shadows (`0 4px 16px rgba(120, 53, 15, 0.08)`).

## Shapes

Corners are friendly and organic (`12px`–`16px`): use `12px` for buttons, inputs, and pool cards; `16px` for panels and feature containers; and fully rounded corners for savings badges, verified pills, and progress bar tracks.

| Radius | Value |
| --- | --- |
| Small | 8px |
| Default / medium | 12px |
| Large | 16px |
| Extra large | 24px |
| Full | 9999px |

## Motion and micro-interaction

Motion is crisp, purposeful, and understated. Button hovers and accordion toggles respond in `150ms` using `ease-out`; floating card reveals and progress fills decelerate smoothly. Respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and color properties.

| Motion | Duration | Timing |
| --- | --- | --- |
| State change | 150ms | `ease-out` |
| Surface enter | 250ms | `cubic-bezier(0.2, 0, 0, 1)` |

## Voice and content strategy

Copy is written in clear, warm, practical **Bahasa Indonesia** for culinary UMKM owners.

- **Tone:** Helpful, transparent, and community-driven ("Belanja bareng, harga lebih hemat"). Avoid corporate jargon or vague promises.
- **Capitalisation:** Sentence case for headings and descriptions; concise title case for navigation links and button labels such as `Gabung Pool`, `Mulai Gabung Pool`, and `Daftar Sebagai Supplier`.
- **Numbers and currency:** Use Indonesian Rupiah formatting (`Rp 11.500/kg`) with tabular numbers, clear units (`kg`, `liter`, `karung`), and explicit MOQ targets (`64 / 100 kg, MOQ 50`).

## Iconography

All icons across BahanBakuKolektif use **Lucide Icons** (`lucide-react` / `lucide@1.89.0`, `stroke-width="2"`) with a strict single-icon-per-context standard to eliminate redundant variants:

- **Brand & Commerce:** `shopping-basket` (logo/brand), `store` (supplier/toko), `package` (produk/stok/pesanan/gudang), `layers` (pool/batch), `layout-grid` (kategori), `tag` (harga/promo/hemat)
- **Status & Feedback:** `check-circle` (selesai/berhasil/terkonfirmasi), `check` (centang stepper/checkbox), `badge-check` (supplier terverifikasi), `shield-check` (escrow/keamanan/admin), `alert-circle` (error/gagal), `alert-triangle` (peringatan/perlu perhatian), `x-circle` (ditolak/dibatalkan), `info` (informasi), `help-circle` (bantuan)
- **Time, Shipping & Location:** `clock` (waktu/countdown/menunggu/kedaluwarsa), `calendar` (tanggal), `calendar-x` (tautan/jadwal kedaluwarsa), `truck` (pengiriman/kurir), `route` (lacak rute), `map-pin` (lokasi/alamat)
- **Finance & Payments:** `wallet` (dompet/pembayaran/payout/hemat), `landmark` (transfer bank), `rotate-ccw` (refund/kirim ulang/retur), `receipt` (riwayat transaksi/invoice), `qr-code` (QRIS)
- **Navigation & Actions:** `arrow-left`, `arrow-right`, `arrow-up`, `arrow-down`, `chevron-right`, `chevron-left`, `chevron-down`, `chevron-up`, `menu`, `home`, `layout-dashboard`, `compass`, `plus`, `minus`, `pencil`, `search`, `sliders-horizontal`, `filter-x`, `refresh-cw`, `download`, `upload`, `copy`, `send`, `x`
- **Account & Media:** `user`, `users`, `log-out`, `lock`, `eye`/`eye-off`, `mail`, `mail-check`, `bell`, `bell-off`, `star` (`fill-current` when active), `camera`, `clipboard-check`, `trending-up`, `wifi-off`, `headphones`, `wrench`, `zap`, `loader-2`

## Components

Component implementations live as individual HTML sticker sheet files in `components/`. Each file contains canonical styled HTML components with `<!-- COMPONENT: name -->` markers. Read each file before use.

- **Accordion** — `@components/accordion.html`: `accordion-single`, `accordion-group`
- **Badge** — `@components/badge.html`: `badge-success`, `badge-numeric`, `badge-dot`
- **Button** — `@components/button.html`: `button-primary`, `button-secondary`, `button-cream`, `button-primary-disabled`, `button-icon`, `button-with-icon`
- **Card** — `@components/card.html`: `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Countdown** — `@components/countdown.html`: `countdown-default`
- **Customer navbar** — `@components/customer-navbar.html`: `customer-navbar-default`
- **Pool card** — `@components/pool-card.html`: `pool-card-default`
- **Pool progress** — `@components/pool-progress.html`: `pool-progress-default`
- **Status badges** — `@components/status-badges.html`: `status-badges-default`
- **Typography** — `@components/typography.html`: `typography-display`, `typography-body`, `typography-label`
