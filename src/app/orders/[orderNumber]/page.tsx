"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  FastForward,
  MapPin,
  Package,
} from "lucide-react";
import { ORDER_STATUS_META, type OrderDetailed } from "@/types";
import { formatDateShort, formatDateTime, formatINRFromPaise } from "@/lib/format";
import { useCart } from "@/components/providers/CartProvider";
import { cn } from "@/lib/utils";

export default function OrderTrackingPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { notify } = useCart();
  const [orderNumber, setOrderNumber] = useState("");
  const [order, setOrder] = useState<OrderDetailed | null>(null);
  const [loading, setLoading] = useState(true);
  const [advancing, setAdvancing] = useState(false);

  useEffect(() => {
    void params.then((p) => setOrderNumber(decodeURIComponent(p.orderNumber)));
  }, [params]);

  const loadOrder = useCallback(async () => {
    if (!orderNumber) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { order: OrderDetailed };
        setOrder(data.order);
      } else {
        setOrder(null);
      }
    } finally {
      setLoading(false);
    }
  }, [orderNumber]);

  useEffect(() => {
    void loadOrder();
  }, [loadOrder]);

  const handleAdvance = async () => {
    if (!order) return;
    setAdvancing(true);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(order.orderNumber)}/advance`,
        { method: "POST" }
      );
      if (res.ok) {
        const data = (await res.json()) as { order: OrderDetailed };
        setOrder(data.order);
        notify(`Updated status to ${ORDER_STATUS_META[data.order.status].title}`, "info");
      }
    } finally {
      setAdvancing(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 space-y-4">
        <div className="h-10 w-64 rounded-[8px] bg-surface-1 animate-pulse" />
        <div className="h-64 rounded-[12px] bg-surface-1 animate-pulse" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-semibold text-text-primary">Order not found</h1>
        <p className="text-sm text-text-secondary">
          We could not find order <code className="font-mono">{orderNumber}</code>.
        </p>
        <Link
          href="/orders"
          className="inline-block rounded-[6px] bg-accent px-5 py-2 text-sm font-semibold text-accent-ink"
        >
          Back to Order Lookup
        </Link>
      </div>
    );
  }

  const isDelivered = order.status === "DELIVERED";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      <Link
        href="/orders"
        className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-accent"
      >
        <ArrowLeft className="h-4 w-4" />
        All Demo Orders
      </Link>

      {/* Confirmation Header */}
      <div className="rounded-[12px] border border-status-ok/35 bg-status-ok-bg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-status-ok">
            <CheckCircle2 className="h-4 w-4" />
            {isDelivered ? "Demo Order Delivered" : "Demo Order Confirmed"}
          </div>
          <h1 className="font-mono text-2xl font-semibold text-text-primary">
            {order.orderNumber}
          </h1>
          <p className="text-xs text-text-secondary">
            Placed {formatDateTime(order.createdAt)} · Est. delivery {formatDateShort(order.estimatedDelivery)}
          </p>
        </div>

        {!isDelivered && (
          <button
            type="button"
            disabled={advancing}
            onClick={() => void handleAdvance()}
            className="inline-flex items-center justify-center gap-2 rounded-[6px] bg-accent px-4 py-2 text-sm font-semibold text-accent-ink hover:bg-accent-hover disabled:opacity-60 shrink-0"
          >
            <FastForward className="h-4 w-4" />
            {advancing ? "Updating..." : "Simulate Next Stage"}
          </button>
        )}
      </div>

      {/* Live Milestone Timeline */}
      <section className="rounded-[12px] border border-border-subtle bg-surface-1 p-5 sm:p-6">
        <h2 className="mb-5 text-base font-semibold text-text-primary">
          Tracking timeline
        </h2>
        <ol className="space-y-5">
          {order.events.map((ev, idx) => {
            const isCurrent = ev.status === order.status;
            return (
              <li key={ev.id} className="relative flex gap-4">
                {idx < order.events.length - 1 && (
                  <span
                    className={cn(
                      "absolute left-[11px] top-6 h-[calc(100%+8px)] w-px",
                      ev.completed ? "bg-status-ok/60" : "bg-border-subtle"
                    )}
                    aria-hidden="true"
                  />
                )}
                <span className="mt-0.5 shrink-0">
                  {ev.completed ? (
                    <CheckCircle2
                      className={cn(
                        "h-6 w-6",
                        isCurrent ? "text-accent" : "text-status-ok"
                      )}
                    />
                  ) : (
                    <Circle className="h-6 w-6 text-border-strong" />
                  )}
                </span>
                <div className="flex-1 pb-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={cn(
                        "font-medium",
                        ev.completed ? "text-text-primary" : "text-text-muted"
                      )}
                    >
                      {ev.title}
                    </span>
                    {ev.timestamp && (
                      <span className="font-mono text-xs text-text-muted">
                        {formatDateTime(ev.timestamp)}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-text-secondary">{ev.description}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Shipping & Items */}
      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-[12px] border border-border-subtle bg-surface-1 p-5 space-y-2 text-sm">
          <div className="flex items-center gap-2 font-semibold text-text-primary mb-2">
            <MapPin className="h-4 w-4 text-accent" />
            Delivery details
          </div>
          <div className="font-medium text-text-primary">{order.customerName}</div>
          <div className="text-text-secondary">{order.addressLine}</div>
          <div className="text-text-secondary">
            {order.city}, {order.state} – <span className="font-mono">{order.pincode}</span>
          </div>
          <div className="pt-2 border-t border-border-subtle text-xs text-text-muted space-y-0.5">
            <div>{order.customerEmail} · +91 {order.customerPhone}</div>
            <div>Payment: {order.paymentMethod}</div>
          </div>
        </section>

        <section className="rounded-[12px] border border-border-subtle bg-surface-1 p-5 space-y-3 text-sm">
          <div className="flex items-center gap-2 font-semibold text-text-primary">
            <Package className="h-4 w-4 text-accent-secondary" />
            Items ({order.items.length})
          </div>
          <div className="divide-y divide-border-subtle">
            {order.items.map((item, i) => (
              <div key={i} className="flex justify-between gap-3 py-2">
                <div className="min-w-0">
                  <div className="truncate text-text-primary">{item.label}</div>
                  <div className="text-xs text-text-muted">
                    Qty {item.quantity} · {item.sellerName}
                  </div>
                </div>
                <span className="shrink-0 tabular-nums text-text-primary">
                  {formatINRFromPaise(item.lineTotalPaise)}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t border-border-subtle pt-3 flex justify-between text-base font-semibold text-text-primary">
            <span>Total Paid (Demo)</span>
            <span className="tabular-nums">{formatINRFromPaise(order.totalPaise)}</span>
          </div>
        </section>
      </div>
    </div>
  );
}
