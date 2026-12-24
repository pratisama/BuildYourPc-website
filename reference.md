# BuildYourPC — Workspace & Engineering Reference

> **Website name:** **BuildYourPC**
> **Market & currency:** India · Indian Rupee (`INR`, `₹`) — format with `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })` and `font-variant-numeric: tabular-nums`.
> **Flagship experience:** Custom PC Configurator (**Build Your Own PC**)
> **Product reference:** PCPartPicker (workflow/interaction inspiration only — never copy branding, assets, copy, or code).
> **Status:** Workspace ready for Phase 0 coding. Use clearly labelled sample data (sample products, sample sellers, simulated stock/checkout) until commercial readiness.

---

## 1. Skill & Tool Routing Matrix

Use the right skill or tool for each stage of coding BuildYourPC. Do not skip prerequisites.

### `web-design-suite` (Design, UI Craft & Visual QA)

| Stage / Task | Skill | When & How to Use |
| :--- | :--- | :--- |
| **Design tokens & visual system** | `awesome-design-md` | Already used to ground BuildYourPC's neutral dim-dark ladder (synthesized from `linear.app`, `raycast`, and `nvidia` structural discipline). Reference `DESIGN.md` at project root for locked tokens. |
| **Product & design context** | `impeccable` (`init`, `document`, `shape`, `extract`) | Reads `PRODUCT.md` & `DESIGN.md`. Use `shape` before building complex Operate surfaces like the PC Builder table, filter drawer, or seller offer comparison modal. |
| **Greenfield layout & anti-slop floor** | `hallmark` | Use when scaffolding new marketing/landing pages (e.g., homepage hero, Build with Ideas showcase). Enforces `:root` token discipline, single primary action, no invented metrics, and `sloplint`. |
| **Product/marketplace layout** | `design-taste-frontend` | Enforces clear copy, equal content edges, real product imagery (no fake SVG art), and subtle hover micro-interactions (lift/scale, never gimmicky tilt or carousels). |
| **High-craft landing moments** | `awwwards` | Optional, only for hero/showcase polish on the homepage (never bloat the functional PC Builder workspace). Keep spectacle subtle and 60 fps. |
| **Animated React UI components** | `react-bits` | Use selectively for kinetic hero elements or subtle interactive surfaces via shadcn registry (`npx shadcn@latest add @react-bits/<Name>-TS-TW`). Always honor `prefers-reduced-motion: reduce`. |
| **Scroll/pointer product showcases** | `oil-motion` | Only if adding scrubbed hardware teardown/showcase media later. Not needed for MVP. |
| **Refinement & craft polish** | `impeccable` (`polish`, `typeset`, `layout`, `harden`, `adapt`, `audit`, `clarify`) | Run after building each major view (Homepage, Builder, Catalogue, Product Detail) to catch spacing, typography, edge-case, empty-state, and a11y gaps. |
| **Visual QA & scoring** | `jury` | Run against a **production build** (`npm run build && npx next start -p 4400`), never the dev server, to capture desktop/mobile/reduced-motion screenshots, LCP/CLS/FPS, and axe-core results. |

### `/modern-web-guidance` (Web Platform Standards)

Run before implementing HTML/CSS/client-side JS features (on Windows use `npx.cmd` with outbound network access):

```powershell
npx.cmd -y modern-web-guidance@latest search "<2-5 word query>"
npx.cmd -y modern-web-guidance@latest retrieve "<guide-id>"
```

**Guides already retrieved & applied for this workspace:**
- `dark-mode` — `color-scheme` on `:root`, `<meta name="color-scheme">`, `light-dark()`, `scrollbar-color`, `accent-color`, and fallbacks.
- `color` — WCAG contrast (4.5:1 normal text, 3:1 large text & UI borders), never color-alone state indicators, Forced Colors Mode (`@media (forced-colors: active)`), safe tint generation (`color-mix(in oklab, ...)` — never `in oklch` with low-chroma neutrals).
- `css` — `@layer` cascade ordering, logical properties where RTL-appropriate, `:has()`/`:not()`/`:where()`, `@scope`, tiered CSS custom properties, no `*` global resets.
- `typography` — `rem` sizes, unitless `line-height`, `overflow-wrap: break-word`, no fixed `height` on text containers, `clamp()` responsive display sizing (max ≤ 2.5× min), `text-wrap: balance` (headings) / `pretty` (prose).

**Recommended follow-up queries during coding:**
- `"modal dialog"` / `"light dismiss dialog"` (product detail quick-view, seller offer picker, save/share build modal)
- `"responsive data table"` (PC Builder component matrix & spec comparison)
- `"forms validation"` (build form, search, filters, seller listing form)
- `"accessibility focus"` (keyboard navigation across category pickers & filter drawers)
- `"image optimization"` (catalogue thumbnails, LCP hero visual)

### `Context7` (`@[plugin:context7]`)

Use `resolve-library-id` + `query-docs` whenever writing framework/library code so APIs match current versions instead of stale training data.

| Library | Verified Context7 Library ID | Scope |
| :--- | :--- | :--- |
| **Next.js** | `/vercel/next.js` | App Router, Server Components, Server Actions, Cache Components, `create-next-app` flags, TypeScript |
| **Tailwind CSS** | `/tailwindlabs/tailwindcss.com` | v4 CSS-first `@theme inline`, `@custom-variant dark`, custom properties |
| **shadcn/ui** | `/shadcn-ui/ui` | CLI `init`, Tailwind v4 presets, accessible Radix/Base primitives |
| **Prisma** | `/websites/prisma_io` | PostgreSQL `schema.prisma`, `prisma.config.ts`, `migrate dev`, generated client |
| **Better Auth** | `/better-auth/better-auth` | Next.js App Router auth, sessions, Prisma adapter |

*(Tip: pass the exact pinned version from `package.json` to `query-docs` via the `version` parameter once installed.)*

---

## 2. Visual Direction — Locked Dim Dark Palette

BuildYourPC uses a **calm, dim slate dark canvas** (`#101318`) with a **Teal** primary accent (`#56D6B0`) and **Periwinkle** secondary accent (`#8B9CF7`). Hierarchy comes from the 4-step surface ladder + hairline borders (`#303946`), not heavy drop shadows or glowing gradients.

| Role | CSS Token | Hex | Notes |
| :--- | :--- | :--- | :--- |
| **Main background** | `--bg-canvas` | `#101318` | Default page canvas |
| **Secondary background** | `--bg-secondary` | `#141922` | Header, footer, summary rail, alternating bands |
| **Cards** | `--bg-surface-1` | `#1B222C` | Default product cards, builder rows, filter panels |
| **Elevated cards** | `--bg-surface-2` | `#222A35` | Hover states, inputs, popovers, selected cards, modals |
| **Borders** | `--border-subtle` | `#303946` | 1px card, table, and section dividers |
| **Primary text** | `--text-primary` | `#F1F3F5` | Headings, product titles, INR totals |
| **Secondary text** | `--text-secondary` | `#A3ADBA` | Body copy, specs, descriptions |
| **Muted text** | `--text-muted` | `#707D8D` | Subtle metadata, icons, placeholders *(verify ≥4.5:1; use `#A3ADBA` for essential small text)* |
| **Primary accent (Teal)** | `--accent-primary` | `#56D6B0` | Primary CTAs, active tabs, focus rings (`ink: #0B1412` on filled buttons) |
| **Accent hover** | `--accent-primary-hover` | `#75E5C4` | Hover state for primary Teal CTAs |
| **Secondary accent** | `--accent-secondary` | `#8B9CF7` | Secondary highlights, links, info/AI cues |

### Compatibility & Status Semantics (Always Icon + Label + Color)

Per WCAG 1.4.1 and the project spec, **never communicate compatibility by color alone**:

| State | Foreground | Soft Tint Background | Required Icon + Text Pattern |
| :--- | :--- | :--- | :--- |
| **Compatible** | `#52C99A` | `rgba(82, 201, 154, 0.12)` | CheckCircle + `"Compatible"` |
| **Warning / Needs verification** | `#E8B96B` | `rgba(232, 185, 107, 0.12)` | AlertTriangle + `"Needs verification — missing <spec>"` |
| **Error / Incompatible** | `#EF7777` | `rgba(239, 119, 119, 0.12)` | XCircle + `"Incompatible — <reason>"` |
| **Info / Estimate** | `#8B9CF7` | `rgba(139, 156, 247, 0.12)` | Info + `"Estimated"` (e.g. wattage, sample pricing) |

### Theme & Native Browser UI Discipline
- Set `<meta name="color-scheme" content="dark">` and `color-scheme: dark;` on `:root` (dark-only for MVP; light mode tokens can be added later with `light-dark()`).
- Define raw tokens on `:root`, map them into Tailwind v4 via `@theme inline` so utility classes (`bg-canvas`, `bg-secondary`, `bg-surface-1`, `bg-surface-2`, `border-subtle`, `text-primary`) stay decoupled and themeable.
- Set `scrollbar-color` with a `@supports not (scrollbar-color: auto)` legacy WebKit fallback, and never transition `scrollbar-color`.
- Keep all surface geometry restrained: `4px` tags/keycaps, `6px` inputs/buttons, `10px–12px` cards/panels, `16px` large showcase frames. No heavy pill-everything chrome.

---

## 2B. Locked UI Architecture & Interaction Logic

These decisions were confirmed via `/grill-me` and define the exact UX blueprint before Phase 0 coding begins:

| Area | Locked Decision | Implementation Details |
| :--- | :--- | :--- |
| **Top Navigation** | **Single sticky top bar** (`56px–64px`) | Logo (`BuildYourPC`) left · 4 primary links center (`Builder`, `Builds`, `Custom PCs`, `Components` — with Ready-Made PCs inside `Components`/Shop dropdown) · Search icon + `Save` / `Account` right. Collapses to hamburger drawer on mobile (`≤768px`). |
| **Homepage Hero** | **Split hero + interactive live build preview** | Left: headline, 1-sentence value prop, primary Teal `Start Building` CTA (+ subtle secondary `Explore Builds`). Right: live mini configurator preview panel showing real sample parts, INR total (`tabular-nums`), estimated wattage, and live compatibility status. |
| **PC Builder Layout (`/builder`)** | **Split workspace** | Left main column: ordered component category rows (CPU, Motherboard, Cooler, RAM, GPU, Storage, PSU, Case, Fans, Monitor, Keyboard, Mouse, Accessories) with Add / Replace / Remove / Quantity controls. Right sticky summary rail: selected parts summary, server-calculated INR subtotal, estimated wattage + headroom note, missing-category hints, compatibility report, Save / Share / Checkout actions. |
| **Component Picker (`/builder/select/[category]`)** | **Dedicated picker view** | Clicking `Choose` / `Replace` opens the dedicated category picker route with search, category-specific structured filters sidebar, and sorting (`Compatibility + Price`, `Price Low→High`, `Price High→Low`, `Popular`, `Newest`). |
| **Picker Compatibility Logic** | **Show all parts by default, sorted compatible first** | Known **Compatible** parts rank first; **Needs verification / Unknown** and **Incompatible** parts remain visible below with clear inline badges + exact reason (e.g., `"Socket mismatch: AM5 CPU vs LGA1700 board"`). Include an optional `"Compatible only"` filter toggle chip. |
| **Product Display Mode** | **Card grid by default** | 3-up desktop, 2-up tablet, 1-up mobile. Each card displays a clean product image, brand + model name, key spec chips, compatibility badge (when in builder context), lowest in-stock INR price, offer count, and `Add` action. |
| **Multi-Seller Offer UX** | **Auto-select lowest in-stock offer + compare trigger** | Clicking `Add` immediately selects the lowest-priced in-stock offer (so building stays fast). Both the picker card and builder row show an inline `"N offers · Compare"` button that opens a seller-comparison dialog/sheet to inspect price, stock, condition, and fulfilment and switch sellers. Out-of-stock offers are clearly marked and never silently selected. |
| **Mobile UX (`≤768px`)** | **Sticky bottom bar + slide-over sheets** | On `/builder`, a sticky bottom bar shows INR total, compatibility badge, wattage, and `View Build`, expanding into a full-height summary sheet. On picker/catalogue pages, a `Filters` button opens category filters inside a slide-over sheet. |

---

## 3. Typography System

- **Primary UI / Display Sans:** **Geist** or **Inter** (via `next/font/google` — zero layout shift, self-hosted). Enable `font-feature-settings: "calt", "kern", "liga"` (and `"ss03"` if using Inter).
- **Technical / Spec / Price Mono:** **Geist Mono** or **JetBrains Mono** — strictly for SKUs, model numbers, socket codes (`AM5`, `LGA1700`), wattage (`650W`), and technical spec tables. Never set body paragraphs in mono.
- **INR Prices & Metrics:** Always apply `font-variant-numeric: tabular-nums` so columns of `₹1,24,999` prices align vertically.

| Role | Size (`clamp` / `rem`) | Weight | Line Height | Tracking | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Display XL (Hero) | `clamp(2.25rem, 1.5rem + 2.5vw, 3.75rem)` | 600 | `1.08` | `-0.03em` | Sentence case, `text-wrap: balance`, max 2.5× ratio |
| Display LG (Section) | `clamp(1.75rem, 1.25rem + 1.5vw, 2.5rem)` | 600 | `1.15` | `-0.025em` | One idea per section |
| Heading MD (Card/Panel) | `1.25rem` | 600 | `1.3` | `-0.015em` | Product titles, builder category headers |
| Heading SM (Sub) | `1.0625rem` | 500 | `1.35` | `-0.01em` | Modal titles, filter groups |
| Body | `1rem` | 400 | `1.5` | `0` | Cap prose blocks to `60ch–65ch`, `text-wrap: pretty` |
| Body Small / Table | `0.875rem` | 400 | `1.45` | `0` | Builder rows, offer comparison, dense specs |
| Caption / Label | `0.75rem` | 500 | `1.35` | `0.01em` | Untracked sentence/lowercase labels; avoid tracked all-caps eyebrows |
| Mono Spec / Price | `0.8125rem` | 400–500 | `1.4` | `0` | `tabular-nums`, sockets, wattage, SKUs |

**Hard rules (from `modern-web-guidance`):**
- Never use `px` for `font-size` (always `rem` / `em` / `clamp`).
- Never set fixed `height` on text-bearing elements (buttons, badges, tabs, cards) — use `min-block-size` so WCAG 1.4.12 text spacing never clips.
- Ensure 200% zoom and 320px reflow without horizontal scrolling.

---

## 4. Recommended Tech Stack & Verified Setup Commands

| Layer | Technology | Why |
| :--- | :--- | :--- |
| **Framework** | **Next.js (App Router) + TypeScript** | SSR/RSC for SEO-friendly product/build pages, Server Actions/Route Handlers for builder mutations & price recalculation |
| **Styling** | **Tailwind CSS v4** | CSS-first `@theme inline` tokens, zero runtime overhead, clean dark/dim surface ladder |
| **UI Primitives** | **shadcn/ui** (`base-nova` / Radix) | Accessible keyboard-navigable dialogs, sheets, popovers, selects, tables, tabs |
| **Database** | **PostgreSQL** | Strong relational integrity for canonical Products vs Seller Listings vs Builds |
| **ORM** | **Prisma** | Typed schema, migrations (`migrate dev`), clean relations, generated client |
| **Auth** | **Better Auth** | Maintained TypeScript auth with Prisma adapter, customer/seller/admin roles |
| **Validation** | **Zod** | Server-side schema validation for filters, build items, and seller listings |
| **AI (Phase 6)** | **Gemini API** (behind an abstraction) | Grounded natural-language search, build explanations, recommendations (never overrides deterministic rules) |
| **Testing** | **Vitest** (unit/integration) + **Playwright** (E2E) | Mandatory unit coverage for compatibility rules & integer-paise/INR price math |
| **Hosting (initial)** | **Vercel + managed PostgreSQL** | Verify current free-tier limits & region (e.g. Mumbai `ap-south-1` if available) before launch |

### Verified Phase 0 Bootstrap Commands (run when ready to scaffold)

```powershell
# 1. Scaffold Next.js (TypeScript, Tailwind v4, App Router, src/, ESLint)
npx.cmd create-next-app@latest . --ts --tailwind --app --src-dir --eslint --use-npm

# 2. Initialize shadcn/ui (Tailwind v4, CSS variables)
npx.cmd shadcn@latest init --defaults

# 3. Initialize Prisma (PostgreSQL)
npm install prisma @prisma/client
npx.cmd prisma init --output ../src/generated/prisma

# 4. Run initial migration once DATABASE_URL is configured in .env
npx.cmd prisma migrate dev --name init
```

*(Note: verify `npx` vs `pnpm` preference before running package installs. On Windows, pnpm install/add commands must run outside the sandbox.)*

---

## 5. Planned Repository Structure

```text
BuildYourPC/
├── reference.md              # This file — master technical, skill & design reference
├── DESIGN.md                 # Locked neutral dim-dark visual system (tokens, typography, rules)
├── PRODUCT.md                # Durable product truth & surface modes (for impeccable)
├── .env.example              # Environment variable names only (no secrets)
├── prisma/
│   ├── schema.prisma         # Canonical Product, Seller, Listing, Build, BuildItem, CompatibilityResult
│   ├── migrations/
│   └── seed.ts               # Clearly labelled Indian-market sample catalogue (INR, >=2 sellers per item)
├── src/
│   ├── app/
│   │   ├── layout.tsx        # next/font, color-scheme meta, top nav, footer
│   │   ├── globals.css       # @layer, :root dim-dark tokens, @theme inline
│   │   ├── page.tsx          # Homepage (Hero CTA + 4 core experiences + component discovery)
│   │   ├── builder/          # Flagship PC Builder workspace
│   │   ├── components/       # Individual component catalogue & detail pages
│   │   ├── builds/           # Build with Ideas (curated & community builds + clone)
│   │   ├── custom-pcs/       # Custom-built PCs listed by builders/sellers
│   │   ├── prebuilt/         # Ready-made desktops & workstations
│   │   └── api/              # Route handlers (builds, catalogue, compatibility, AI)
│   ├── components/
│   │   ├── ui/               # shadcn/ui primitives
│   │   ├── builder/          # BuildSummary, ComponentPicker, CompatibilityPanel, OfferSelector
│   │   ├── catalogue/        # ProductCard, FilterSidebar, SpecTable, SellerOffersTable
│   │   └── layout/           # Header, Footer, MobileNav
│   ├── lib/
│   │   ├── compatibility/    # PURE deterministic rules engine (compatible / incompatible / unknown)
│   │   ├── pricing/          # PURE server-side price & wattage estimator (integer minor units / paise)
│   │   ├── catalogue/        # Structured filter schemas, sorting, query builders
│   │   ├── format/           # INR currency & hardware unit formatters
│   │   ├── ai/               # Provider-agnostic AI wrapper (Phase 6, tool-grounded only)
│   │   ├── db.ts             # Prisma client singleton
│   │   └── auth.ts           # Better Auth config
│   └── generated/prisma/     # Generated Prisma Client
└── tests/
    ├── unit/                 # Compatibility rules, pricing math, clone logic, filters
    ├── integration/          # DB queries, server-side recalculation, save/reopen builds
    └── e2e/                  # Playwright flows (build from scratch, conflict warning, clone, mobile)
```

---

## 6. Core Architecture & Engineering Rules

1. **Product vs. Listing separation:** Canonical `Product` (specs, images, brand, SKU) is strictly separate from `Seller` and `Listing` (seller price, stock, condition, fulfilment). Never duplicate products per seller.
2. **Exact money representation:** Store prices in **integer minor units (paise)** or exact `Decimal` — never floating-point JS math. Always recalculate build totals on the server; client totals are display-only.
3. **Deterministic compatibility engine:** Never ask an LLM whether parts fit. Pure TypeScript rules return three explicit states: `compatible`, `incompatible`, or `unknown` (needs verification when spec data is missing).
4. **Conservative power estimation:** Present wattage as an estimate with PSU headroom & connector checks, never a guarantee.
5. **AI stays grounded (Phase 6):** Use tool calls against the DB, validate returned product IDs on the server, never invent prices/stock, and fail gracefully when AI is unavailable.
6. **Sample data transparency:** Clearly label demo catalogue prices, sellers, stock, and simulated checkout as sample data.
7. **Security & privacy:** Validate all inputs server-side with Zod; enforce customer/seller/admin permissions on the server; never expose private account data on public shared build links; keep secrets only in `.env`.
8. **TypeScript strictness:** Avoid `any`; keep business logic out of React presentation components.
9. **Testing before claiming done:** Compatibility rules and pricing calculations require automated tests.

---

## 7. Phased Roadmap (MVP First)

| Phase | Focus | Completion Gate |
| :--- | :--- | :--- |
| **Phase 0** | Foundation: Next.js, TS, Tailwind v4, shadcn/ui, Prisma, Postgres, seed sample catalogue | App runs locally, connects to DB, renders seeded INR products |
| **Phase 1** | Marketplace foundation: Homepage (4 experiences), category browse, search/filter/sort, product detail | Users can browse and inspect sample components responsively |
| **Phase 2** | PC Builder: Create/edit build, add/remove/replace, quantities, sticky summary, save/reopen | User can create and save a complete sample build |
| **Phase 3** | Compatibility engine: CPU/mobo socket, DDR gen/form factor, case/GPU/cooler clearance, PSU checks + tests | Conflicts caught reliably; missing data returns `unknown` |
| **Phase 4** | Multi-vendor offers: >=2 sample sellers per product, offer picker, price/stock revalidation | Same product shows multiple offers; build total reflects selection |
| **Phase 5** | Builds & discovery: Curated & community builds, public read-only share links, clone-to-builder | User can discover, clone without mutating original, edit & save |
| **Phase 6** | AI features: NL search → structured filters, build recommendations, explanations, review | AI uses real catalogue records; cannot override rules engine |
| **Phase 7** | Checkout & compliance: Order flow, fulfilment, India tax/GST/legal/payment review | Reviewed for commercial readiness before real transactions |

### Initial Seed Catalogue Checklist (Sample Data)
- CPUs across at least 2 sockets (e.g., AM5 and LGA1700) and budget-to-enthusiast tiers.
- Compatible and deliberately incompatible motherboards (socket & DDR4 vs DDR5).
- DDR4 & DDR5 RAM kits (varying capacities/speeds/form factors).
- GPUs with distinct lengths and power draw (to trigger case clearance & PSU checks).
- Internal NVMe M.2, SATA SSD, HDD (plus optional external/USB items filtered out of internal builder slots).
- PSUs across wattages, efficiency ratings, and modularity.
- Cases with differing form factor limits, GPU clearance, and cooler/radiator limits.
- Coolers & monitors/peripherals, including at least one item with an intentionally missing spec to test the `unknown` state.
- At least 2–3 clearly labelled sample sellers offering identical products at different INR prices.

---

## 8. Open Decisions (Confirm Before Implementing Relevant Phase)

- [x] Brand palette & UI architecture locked (dim slate `#101318`, Teal `#56D6B0`, Periwinkle `#8B9CF7`, split builder workspace, card grid picker, mobile sheets).
- [ ] Brand mark / logo finalization.
- [ ] First release mode: demo with sample sellers vs live commercial marketplace.
- [ ] Primary product-data source and specification verification workflow.
- [ ] Package manager confirmation (`npm` vs `pnpm`) and PostgreSQL host (local Docker / Neon / Supabase / Prisma Postgres).
- [ ] Simulated checkout vs payment provider (deferred until Phase 7 compliance research).
- [ ] AI provider/model selection and rate-limiting policy (Phase 6).
- [ ] Community publishing moderation & product/seller review inclusion in MVP.
