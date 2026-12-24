---
name: BuildYourPC Design System
status: locked-for-mvp
mode: dim-dark-neutral
---

# BuildYourPC — DESIGN.md

## Aesthetic Direction

Technical, trustworthy, calm hardware configurator. Synthesizes the structural restraint of **Linear** (surface ladder + hairline borders + disciplined accent), **Raycast** (tight neutral radii + clear UI hierarchy), and **NVIDIA** (engineering-grade spec readability) — built on a **dim dark slate canvas** (`#101318`) with a crisp **Teal** primary accent (`#56D6B0`) and **Periwinkle** secondary accent (`#8B9CF7`), avoiding harsh `#000000` black or loud neon RGB gamer tropes.

## Color Tokens

```css
:root {
  color-scheme: dark;

  /* Surfaces (4-step dim slate ladder) */
  --bg-canvas: #101318;        /* Main background */
  --bg-secondary: #141922;     /* Secondary background (bars, rails, alternate bands) */
  --bg-surface-1: #1B222C;     /* Cards */
  --bg-surface-2: #222A35;     /* Elevated cards, hovers, inputs, popovers */

  /* Borders */
  --border-subtle: #303946;    /* Hairline dividers & card borders */
  --border-strong: #435061;    /* Focused/hover borders & stronger outlines */

  /* Text */
  --text-primary: #F1F3F5;     /* Headings, product titles, INR totals */
  --text-secondary: #A3ADBA;   /* Body copy, specs, descriptions */
  --text-muted: #707D8D;       /* Decorative captions, disabled, placeholders (use --text-secondary for small body needing >=4.5:1) */

  /* Accents */
  --accent-primary: #56D6B0;       /* Teal — primary CTAs, active tabs, focus rings */
  --accent-primary-hover: #75E5C4; /* Teal hover */
  --accent-on-primary: #0B1412;    /* Dark ink on filled teal buttons for strong contrast */
  --accent-secondary: #8B9CF7;     /* Periwinkle — secondary highlights, links, AI/info cues */

  /* Semantic compatibility (always pair with icon + text, never color alone) */
  --status-ok: #52C99A;
  --status-ok-bg: rgba(82, 201, 154, 0.12);
  --status-warn: #E8B96B;
  --status-warn-bg: rgba(232, 185, 107, 0.12);
  --status-error: #EF7777;
  --status-error-bg: rgba(239, 119, 119, 0.12);
  --status-info: #8B9CF7;
  --status-info-bg: rgba(139, 156, 247, 0.12);
}
```

## Typography

- **UI & Display:** `Geist` (or `Inter` with `"calt", "kern", "liga", "ss03"`) loaded via `next/font/google`.
- **Technical & Specs:** `Geist Mono` (or `JetBrains Mono`) only for sockets, SKUs, wattage, and spec codes.
- **Currency & Tables:** `font-variant-numeric: tabular-nums` on every INR (`₹`) price, wattage, and quantity column.
- **Scale:** `rem` + `clamp()` only (never `px` font sizes), unitless `line-height`, `text-wrap: balance` on headings, `text-wrap: pretty` on prose, max `65ch` measure for descriptions.

## Shape, Elevation & Spacing

- **Base unit:** `4px`. Container max-width: `1280px` (marketing/catalogue), `1440px` (PC Builder workspace with sticky summary rail).
- **Elevation:** Surface ladder + `1px` hairline borders (`--border-subtle`). Avoid heavy drop shadows on dark cards.
- **Radii:**
  - `4px`: tags, compatibility chips, keycaps
  - `6px`: buttons, inputs, selects
  - `10px`–`12px`: cards, builder rows, filter panels, modals
  - `16px`: large featured hero showcase panels
- **Section rhythm:** Generous breathing room on marketing homepage (`64px–96px`); crisp high-density scanability in the PC Builder (`12px–16px` row gaps).

## Surface Rules

- **Homepage (`Persuade`):** Clear hero promoting **Build Your Own PC** (`Start Building`), followed by Build with Ideas, Custom-Built PCs, Ready-Made PCs, and Component Discovery.
- **PC Builder (`Operate`):** Sticky accessible build summary showing selected parts, quantities, seller offers, INR total, estimated wattage, missing categories, and compatibility status with clear icon+text explanations. Mobile uses a collapsible summary drawer/bar.
- **No decorative clutter:** Zero purple-to-blue gradients, zero emoji icons (use Lucide icons), zero `transition: all`, instant visible `:focus-visible` outlines, and full `prefers-reduced-motion: reduce` support.
