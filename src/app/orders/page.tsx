"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, PackageSearch } from "lucide-react";
import type { OrderDetailed } from "@/types";
import { ORDER_STATUS_META } from "@/types";
import { formatDateShort, formatINRFromPaise } from "@/lib/format";

export default function OrdersLookupPage() {
  const router = useRouter();
  const [orderInput, setOrderInput] = useState("");
  const [orders, setOrders] = useState<OrderDetailed[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/orders", { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as { orders: OrderDetailed[] };
          setOrders(data.orders);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = orderInput.trim();
    if (!cleaned) return;
    router.push(`/orders/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-text-primary">
          Track your order
        </h1>
        <p className="text-sm text-text-secondary">
          Enter your demo order number (e.g. <code className="font-mono text-accent">BYP-2026-XXXX</code>) to inspect live status and fulfilment steps.
        </p>
      </div>

      <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <PackageSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            value={orderInput}
            onChange={(e) => setOrderInput(e.target.value)}
            placeholder="BYP-2026-1234"
            className="w-full rounded-[6px] border border-border-subtle bg-surface-1 py-2.5 pl-9 pr-3 text-sm font-mono text-text-primary placeholder:text-text-muted caret-accent focus:border-accent focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-[6px] bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
        >
          Track Order
        </button>
      </form>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-text-primary">Recent demo orders</h2>
        {loading ? (
          <div className="h-28 rounded-[12px] bg-surface-1 animate-pulse" />
        ) : orders.length === 0 ? (
          <div className="rounded-[12px] border border-border-subtle bg-surface-1 p-8 text-center text-sm text-text-secondary space-y-3">
            <p>No demo orders placed yet.</p>
            <Link
              href="/builder"
              className="inline-block rounded-[6px] border border-border-strong bg-secondary px-4 py-2 text-xs font-medium text-text-primary hover:bg-surface-2"
            >
              Build a PC &amp; Place Demo Order
            </Link>
          </div>
        ) : (
          <div className="rounded-[12px] border border-border-subtle bg-surface-1 divide-y divide-border-subtle">
            {orders.map((order) => (
              <Link
                key={order.id}
                href={`/orders/${encodeURIComponent(order.orderNumber)}`}
                className="flex flex-wrap items-center justify-between gap-4 p-4 hover:bg-surface-2/60 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-sm font-semibold text-accent">
                      {order.orderNumber}
                    </span>
                    <span className="rounded-[4px] border border-status-ok/30 bg-status-ok-bg px-2 py-0.5 text-[0.7rem] font-medium text-status-ok">
                      {ORDER_STATUS_META[order.status].title}
                    </span>
                  </div>
                  <div className="text-xs text-text-secondary">
                    {order.customerName} · {order.city}, {order.state} · {formatDateShort(order.createdAt)}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-text-primary tabular-nums">
                    {formatINRFromPaise(order.totalPaise)}
                  </span>
                  <ArrowRight className="h-4 w-4 text-text-muted" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
