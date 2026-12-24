# BuildYourPC

An India-focused (`INR`, `₹`) custom PC configurator and hardware marketplace demo built with Next.js App Router, TypeScript, Tailwind CSS v4, and a lightweight SQLite (`node:sqlite`) backend.

## Features

- **Custom PC Builder (`/builder`)**
  - Ordered component slots across 10 categories (CPU, Motherboard, Cooler, RAM, GPU, Storage, PSU, Case, Monitor, Peripherals) with add, replace, remove, and quantity controls.
  - **Deterministic Compatibility Engine (`src/lib/compatibility.ts`)**: Pure TypeScript rule engine returning explicit `compatible`, `incompatible`, and `unknown` (*Needs verification*) states across CPU/motherboard socket, DDR4 vs DDR5 & DIMM slots, form factor, GPU/cooler/radiator clearance, PSU headroom, M.2 slots, external USB drive warnings, and missing iGPU checks.
  - **Server-Authoritative Pricing (`src/lib/pricing.ts`)**: Integer-paise math with `Intl.NumberFormat('en-IN')` formatting, free shipping over ₹50,000, and estimated GST breakdown.
  - **Multi-Seller Offer Comparison**: Separates canonical `Product` specs from `Seller` and `Listing` offers (2–3 sample Indian sellers per product) with an inline offer comparison modal.
- **Component Catalogue & Picker (`/components`, `/builder/select/[category]`)**
  - Search, structured spec filters (socket, memory type, form factor, storage type, PSU efficiency, resolution, brand, max budget, in-stock, compatible-only), and sorting.
  - Full product specification pages (`/components/[slug]`).
- **Build Ideas, Custom Rigs & Ready-Made PCs (`/builds`, `/custom-pcs`, `/prebuilt`)**
  - Read-only shareable build pages (`/builds/[id]`) and non-destructive **Clone to Builder**.
- **Cart, Demo Checkout & Live Order Tracking (`/cart`, `/checkout`, `/orders`, `/orders/[orderNumber]`)**
  - Zero-auth demo flow from cart through Indian checkout validation (10-digit mobile + 6-digit PIN) to a tracked order (`BYP-2026-XXXX`) with a 6-stage milestone timeline (`PLACED` → `VERIFIED` → `ALLOCATED` → `ASSEMBLY` → `SHIPPED` → `DELIVERED`) and **Simulate Next Stage** button.
- **Visual Design**
  - Dim dark slate palette (`#101318`) with Teal (`#56D6B0`) and Periwinkle (`#8B9CF7`) accents, interactive `ParticleRays` hero background, and `FluxLines` lower-page WebGL backdrop with `prefers-reduced-motion` support.

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 (`@theme inline`) + Lucide icons
- **Database:** Built-in Node.js `node:sqlite` (`DatabaseSync`) auto-seeded on first run (`data/buildyourpc.db`)
- **Validation:** Zod
- **Testing:** Vitest

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Run unit tests (compatibility engine & pricing math)
npm test

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm start` | Start production server |
| `npm test` | Run Vitest unit tests |
| `npx tsc --noEmit` | Type-check the TypeScript codebase |

> **Demo Note:** Sample sellers, INR prices, stock counts, and checkout are simulated for demonstration purposes and require no authentication.
