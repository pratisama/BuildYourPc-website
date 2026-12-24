# BuildYourPC — PRODUCT.md

## Product Summary

**BuildYourPC** is an India-focused (`INR`, `₹`) computer hardware marketplace built around a deterministic custom PC configurator. Unlike generic e-commerce clones, the **PC Builder** is the center of the platform: choose components, verify compatibility with deterministic software rules, compare seller offers, calculate totals accurately on the server, save/clone/share builds, and eventually purchase.

## Audience

- **First-time builders** who need clear explanations, compatibility guardrails, curated ideas, and transparent pricing.
- **Enthusiasts** comparing exact specs, clearances, sockets, DDR generations, PSU headroom, and multi-seller offers.
- **Independent builders & sellers** (future portal) listing components and complete custom-built PCs.

## Core Experiences (Homepage & Nav)

1. **Build Your Own PC** (Flagship hero & CTA: `Start Building`)
2. **Build with Ideas** (Curated & community builds with non-destructive `Clone this build`)
3. **Buy Custom-Built PCs** (Complete rigs by independent builders/sellers)
4. **Buy Ready-Made PCs** (Everyday, student, office, gaming, workstation, SFF desktops)
5. **Browse Components** (CPUs, GPUs, Motherboards, RAM, Storage, PSUs, Cases, Coolers, Peripherals)

## Surface Modes

- **Persuade:** Homepage hero & landing sections.
- **Operate:** PC Builder configurator, category filters/sorting, seller offer comparison, saved build management.
- **Read:** Product spec sheets, build detail pages, compatibility explanations.

## Non-Negotiable Constraints

- Compatibility (`compatible`, `incompatible`, `unknown`) and price totals are **deterministic server/app code**, never LLM guesses.
- Always show explicit **Needs verification / Unknown** when structured data is missing — never falsely mark compatible.
- Separate canonical **Product** from **Seller** and **Listing/Offer**.
- Clearly label sample sellers, prices, inventory, and simulated checkout during MVP development.
