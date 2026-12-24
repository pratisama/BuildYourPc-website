"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Cpu,
  Menu,
  PackageSearch,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/builder", label: "Builder" },
  { href: "/builds", label: "Build Ideas" },
  { href: "/custom-pcs", label: "Custom PCs" },
  { href: "/prebuilt", label: "Ready-Made" },
  { href: "/components", label: "Components" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(`/components?search=${encodeURIComponent(trimmed)}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-secondary/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2 text-text-primary hover:opacity-90 transition-opacity shrink-0"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-accent/40 bg-accent/15 text-accent">
            <Cpu className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-[1.0625rem] font-semibold tracking-tight">
            BuildYour<span className="text-accent">PC</span>
          </span>
          <span className="hidden sm:inline-block rounded-[4px] border border-border-subtle bg-surface-1 px-1.5 py-0.5 text-[0.6875rem] font-medium text-text-secondary">
            Demo
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const active =
              pathname === link.href ||
              (link.href !== "/" && pathname.startsWith(`${link.href}/`));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-[6px] px-3 py-1.5 text-sm font-medium transition-colors whitespace-nowrap",
                  active
                    ? "bg-surface-2 text-accent"
                    : "text-text-secondary hover:bg-surface-1 hover:text-text-primary"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search components"
            className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-border-subtle bg-surface-1 text-text-secondary hover:border-border-strong hover:text-text-primary transition-colors"
          >
            <Search className="h-4 w-4" />
          </button>

          <Link
            href="/orders"
            className={cn(
              "hidden sm:inline-flex h-9 items-center gap-1.5 rounded-[6px] border px-3 text-sm font-medium transition-colors whitespace-nowrap",
              pathname.startsWith("/orders")
                ? "border-accent/50 bg-accent/10 text-accent"
                : "border-border-subtle bg-surface-1 text-text-secondary hover:border-border-strong hover:text-text-primary"
            )}
          >
            <PackageSearch className="h-4 w-4" aria-hidden="true" />
            <span>Track Order</span>
          </Link>

          <Link
            href="/cart"
            aria-label={`Shopping cart, ${itemCount} items`}
            className={cn(
              "relative inline-flex h-9 items-center gap-1.5 rounded-[6px] border px-3 text-sm font-medium transition-colors",
              pathname === "/cart" || pathname === "/checkout"
                ? "border-accent/50 bg-accent/10 text-accent"
                : "border-border-subtle bg-surface-1 text-text-primary hover:border-border-strong"
            )}
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Cart</span>
            <span className="ml-0.5 inline-flex min-w-5 items-center justify-center rounded-[4px] bg-accent px-1 text-[0.7rem] font-semibold text-accent-ink tabular-nums">
              {itemCount}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="flex lg:hidden h-9 w-9 items-center justify-center rounded-[6px] border border-border-subtle bg-surface-1 text-text-secondary hover:text-text-primary"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-border-subtle bg-canvas px-4 py-3 sm:px-6">
          <form onSubmit={onSearchSubmit} className="mx-auto flex max-w-2xl gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Ryzen 7, RTX 4070, B650, DDR5..."
                className="w-full rounded-[6px] border border-border-subtle bg-surface-1 py-2 pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted caret-accent focus:border-accent focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-[6px] bg-accent px-4 py-2 text-sm font-medium text-accent-ink hover:bg-accent-hover"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-border-subtle bg-secondary px-4 py-3 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(`${link.href}/`));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-[6px] px-3 py-2 text-sm font-medium",
                    active
                      ? "bg-surface-2 text-accent"
                      : "text-text-secondary hover:bg-surface-1 hover:text-text-primary"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/orders"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-[6px] px-3 py-2 text-sm font-medium text-text-secondary hover:bg-surface-1 hover:text-text-primary"
            >
              <PackageSearch className="h-4 w-4" />
              Track Order
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
