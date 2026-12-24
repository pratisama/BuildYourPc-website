"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ShieldCheck } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { formatINRFromPaise } from "@/lib/format";
import type { OrderDetailed } from "@/types";

const INDIAN_STATES = [
  "Maharashtra",
  "Karnataka",
  "Delhi",
  "Tamil Nadu",
  "Telangana",
  "West Bengal",
  "Gujarat",
  "Kerala",
  "Rajasthan",
  "Uttar Pradesh",
  "Punjab",
  "Haryana",
];

const PAYMENT_METHODS = [
  "UPI (Demo)",
  "Card (Demo)",
  "Net Banking (Demo)",
  "Cash on Delivery (Demo)",
] as const;

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, refreshCart, notify } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Karnataka");
  const [pincode, setPincode] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<(typeof PAYMENT_METHODS)[number]>("UPI (Demo)");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          addressLine,
          city,
          state,
          pincode,
          paymentMethod,
        }),
      });
      const data = (await res.json()) as { order?: OrderDetailed; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error ?? "Please verify all fields and try again.");
        return;
      }
      await refreshCart();
      notify(`Order ${data.order.orderNumber} placed!`);
      router.push(`/orders/${encodeURIComponent(data.order.orderNumber)}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-semibold text-text-primary">Nothing to check out</h1>
        <p className="text-sm text-text-secondary">
          Add components or a full PC build to your cart before placing a demo order.
        </p>
        <Link
          href="/builder"
          className="inline-block rounded-[6px] bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink"
        >
          Go to PC Builder
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
      <div className="mb-6 space-y-1">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-text-primary">
          Demo checkout
        </h1>
        <p className="text-sm text-text-secondary">
          No authentication or real payment required. Submit to generate a live tracked order number.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start"
      >
        <div className="space-y-6 rounded-[12px] border border-border-subtle bg-surface-1 p-5 sm:p-6">
          <div className="flex items-center gap-2 rounded-[8px] border border-status-info/30 bg-status-info-bg px-3.5 py-2.5 text-xs text-status-info">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Simulated checkout for BuildYourPC demo. Do not enter real card credentials.</span>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-[8px] border border-status-error/40 bg-status-error-bg px-3.5 py-2.5 text-sm text-status-error">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="name" className="text-xs font-medium text-text-secondary">
                Full name
              </label>
              <input
                id="name"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="w-full rounded-[6px] border border-border-subtle bg-secondary px-3 py-2 text-sm text-text-primary placeholder:text-text-muted caret-accent focus:border-accent focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="email" className="text-xs font-medium text-text-secondary">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="aarav@example.com"
                className="w-full rounded-[6px] border border-border-subtle bg-secondary px-3 py-2 text-sm text-text-primary placeholder:text-text-muted caret-accent focus:border-accent focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="phone" className="text-xs font-medium text-text-secondary">
                Mobile (10-digit India)
              </label>
              <input
                id="phone"
                required
                pattern="[6-9][0-9]{9}"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full rounded-[6px] border border-border-subtle bg-secondary px-3 py-2 text-sm text-text-primary placeholder:text-text-muted caret-accent focus:border-accent focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="address" className="text-xs font-medium text-text-secondary">
                Delivery address
              </label>
              <input
                id="address"
                required
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                placeholder="Flat / Street / Landmark"
                className="w-full rounded-[6px] border border-border-subtle bg-secondary px-3 py-2 text-sm text-text-primary placeholder:text-text-muted caret-accent focus:border-accent focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="city" className="text-xs font-medium text-text-secondary">
                City
              </label>
              <input
                id="city"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Bengaluru"
                className="w-full rounded-[6px] border border-border-subtle bg-secondary px-3 py-2 text-sm text-text-primary placeholder:text-text-muted caret-accent focus:border-accent focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="state" className="text-xs font-medium text-text-secondary">
                State
              </label>
              <select
                id="state"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full rounded-[6px] border border-border-subtle bg-secondary px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pincode" className="text-xs font-medium text-text-secondary">
                PIN Code (6 digits)
              </label>
              <input
                id="pincode"
                required
                pattern="[0-9]{6}"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="560001"
                className="w-full rounded-[6px] border border-border-subtle bg-secondary px-3 py-2 text-sm font-mono text-text-primary placeholder:text-text-muted caret-accent focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div className="border-t border-border-subtle pt-5 space-y-3">
            <h2 className="text-sm font-semibold text-text-primary">Payment method (simulated)</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {PAYMENT_METHODS.map((pm) => (
                <label
                  key={pm}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-[8px] border p-3 text-sm transition-colors ${
                    paymentMethod === pm
                      ? "border-accent bg-accent/10 text-text-primary"
                      : "border-border-subtle bg-secondary text-text-secondary hover:border-border-strong"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === pm}
                    onChange={() => setPaymentMethod(pm)}
                  />
                  <span>{pm}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <aside className="rounded-[12px] border border-border-subtle bg-surface-1 p-5 space-y-4">
          <h2 className="text-base font-semibold text-text-primary">Order items ({cart.itemCount})</h2>
          <div className="divide-y divide-border-subtle text-sm max-h-64 overflow-y-auto pr-1">
            {cart.items.map((item) => (
              <div key={item.id} className="flex justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <div className="truncate text-text-primary">{item.label}</div>
                  <div className="text-xs text-text-muted">Qty {item.quantity}</div>
                </div>
                <div className="shrink-0 tabular-nums text-text-primary">
                  {formatINRFromPaise(item.lineTotalPaise)}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-border-subtle pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-text-secondary">
              <span>Subtotal</span>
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
            <div className="flex justify-between border-t border-border-subtle pt-3 text-lg font-semibold text-text-primary">
              <span>Payable (Demo)</span>
              <span className="tabular-nums">
                {formatINRFromPaise(cart.pricing.totalPaise)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-[6px] bg-accent py-2.5 text-sm font-semibold text-accent-ink hover:bg-accent-hover disabled:opacity-60"
          >
            {submitting ? "Placing Order..." : "Place Demo Order"}
          </button>
        </aside>
      </form>
    </div>
  );
}
