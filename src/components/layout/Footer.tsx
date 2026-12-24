import Link from "next/link";
import { Cpu, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border-subtle bg-secondary">
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2 text-text-primary">
              <span className="flex h-7 w-7 items-center justify-center rounded-[6px] border border-accent/40 bg-accent/15 text-accent">
                <Cpu className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-semibold tracking-tight">
                BuildYour<span className="text-accent">PC</span>
              </span>
            </div>
            <p className="max-w-md text-sm text-text-secondary">
              India-focused custom PC configurator with deterministic compatibility checks, multi-seller INR offer comparison, and end-to-end demo order tracking.
            </p>
            <div className="inline-flex items-center gap-2 rounded-[6px] border border-border-subtle bg-surface-1 px-3 py-1.5 text-xs text-text-secondary">
              <ShieldCheck className="h-3.5 w-3.5 text-accent shrink-0" />
              <span>Demo build: Sample sellers, INR prices, stock &amp; simulated checkout only.</span>
            </div>
          </div>

          <div className="space-y-2.5 text-sm">
            <h3 className="font-medium text-text-primary">Explore</h3>
            <ul className="space-y-2 text-text-secondary">
              <li>
                <Link href="/builder" className="hover:text-accent transition-colors">
                  PC Builder
                </Link>
              </li>
              <li>
                <Link href="/builds" className="hover:text-accent transition-colors">
                  Build with Ideas
                </Link>
              </li>
              <li>
                <Link href="/custom-pcs" className="hover:text-accent transition-colors">
                  Custom-Built PCs
                </Link>
              </li>
              <li>
                <Link href="/prebuilt" className="hover:text-accent transition-colors">
                  Ready-Made PCs
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <h3 className="font-medium text-text-primary">Shop &amp; Track</h3>
            <ul className="space-y-2 text-text-secondary">
              <li>
                <Link href="/components" className="hover:text-accent transition-colors">
                  Browse Components
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-accent transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-accent transition-colors">
                  Track Your Order
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-t border-border-subtle pt-5 text-xs text-text-muted">
          <span>© 2026 BuildYourPC Demo · Lightweight SQLite backend + Next.js App Router</span>
          <span>All prices displayed in INR (₹) · Deterministic rule engine</span>
        </div>
      </div>
    </footer>
  );
}
