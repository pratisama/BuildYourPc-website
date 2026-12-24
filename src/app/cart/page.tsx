"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { formatINRFromPaise } from "@/lib/format";

export default function CartPage() {
  const { cart, refreshCart, notify } = useCart();
  const [busyId, setBusyId] = useState<string | null>(null);

  const updateQty = async (id: string, qty: number) => {
    setBusyId(id);
    try {
      await fetch(`/api/cart/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: qty }),
      });
      await refreshCart();
    } finally {
      setBusyId(null);
    }
  };

  const removeItem = async (id: string, label: string) => {
    setBusyId(id);
    try {
      await fetch(`/api/cart/${id}`, { method: "DELETE" });
      await refreshCart();
      notify(`Removed ${label}`);
    } finally {
      setBusyId(null);
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[12px] border border-border-subtle bg-surface-1 text-text-muted">
          <ShoppingBag className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-semibold text-text-primary">Your cart is empty</h1>
        <p className="text-sm text-text-secondary">
          Build a custom PC or browse individual components to add items here.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/builder"
            className="rounded-[6px] bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
          >
            Start Building
          </Link>
          <Link
            href="/components"
            className="rounded-[6px] border border-border-strong bg-surface-1 px-5 py-2.5 text-sm font-medium text-text-primary hover:bg-surface-2"
          >
            Browse Components
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-text-primary">
        Shopping cart
      </h1>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="rounded-[12px] border border-border-subtle bg-surface-1 divide-y divide-border-subtle">
          {cart.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-center gap-4 p-4"
            >
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-2 text-xs text-text-muted">
                  <span className="rounded-[4px] border border-border-subtle bg-secondary px-1.5 py-0.5 font-mono">
                    {item.itemType === "build" ? "Full Build" : item.categoryLabel}
                  </span>
                  <span>{item.sellerName}</span>
                </div>
                <Link
                  href={item.slug}
                  className="block truncate font-medium text-text-primary hover:text-accent"
                >
                  {item.label}
                </Link>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                <div className="inline-flex items-center rounded-[6px] border border-border-subtle bg-secondary">
                  <button
                    type="button"
                    disabled={busyId === item.id || item.quantity <= 1}
                    onClick={() => void updateQty(item.id, item.quantity - 1)}
                    aria-label="Decrease quantity"
                    className="p-1.5 text-text-secondary hover:text-text-primary disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-medium tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    disabled={busyId === item.id || item.quantity >= 10}
                    onClick={() => void updateQty(item.id, item.quantity + 1)}
                    aria-label="Increase quantity"
                    className="p-1.5 text-text-secondary hover:text-text-primary disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="min-w-[92px] text-right font-semibold text-text-primary tabular-nums">
                  {formatINRFromPaise(item.lineTotalPaise)}
                </div>

                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => void removeItem(item.id, item.label)}
                  aria-label={`Remove ${item.label}`}
                  className="rounded-[6px] border border-border-subtle p-1.5 text-text-muted hover:border-status-error/50 hover:text-status-error"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="rounded-[12px] border border-border-subtle bg-surface-1 p-5 space-y-4">
          <h2 className="text-base font-semibold text-text-primary">Order summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-text-secondary">
              <span>Subtotal ({cart.itemCount} items)</span>
              <span className="tabular-nums text-text-primary">
                {formatINRFromPaise(cart.pricing.subtotalPaise)}
              </span>
            </div>
            <div className="flex justify-between text-text-secondary">
              <span>Shipping</span>
              <span className="tabular-nums text-text-primary">
                {cart.pricing.shippingPaise === 0
                  ? "Free"
                  : formatINRFromPaise(cart.pricing.shippingPaise)}
              </span>
            </div>
            <div className="flex justify-between text-xs text-text-muted">
              <span>Incl. est. GST (18%)</span>
              <span className="tabular-nums">
                {formatINRFromPaise(cart.pricing.gstIncludedPaise)}
              </span>
            </div>
            <div className="flex justify-between border-t border-border-subtle pt-3 text-lg font-semibold text-text-primary">
              <span>Total</span>
              <span className="tabular-nums">
                {formatINRFromPaise(cart.pricing.totalPaise)}
              </span>
            </div>
          </div>

          <Link
            href="/checkout"
            className="flex w-full items-center justify-center gap-2 rounded-[6px] bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
          >
            Proceed to Demo Checkout
            <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="text-xs text-text-muted">
            Free shipping on demo orders above ₹50,000. Simulated checkout only — no real payment is processed.
          </p>
        </aside>
      </div>
    </div>
  );
}
