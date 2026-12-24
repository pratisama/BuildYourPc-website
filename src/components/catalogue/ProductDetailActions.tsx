"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { MapPin, Plus, ShoppingCart, Star, Truck } from "lucide-react";
import type { ProductWithOffers } from "@/types";
import { formatINRFromPaise } from "@/lib/format";
import { useCart } from "@/components/providers/CartProvider";
import { cn } from "@/lib/utils";

export function ProductDetailActions({ product }: { product: ProductWithOffers }) {
  const router = useRouter();
  const { addComponentToCart, activeBuildId, notify } = useCart();

  const handleAddToBuilder = async (listingId?: string) => {
    const res = await fetch(`/api/builds/${encodeURIComponent(activeBuildId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "set_item",
        productId: product.id,
        listingId,
        quantity: 1,
      }),
    });
    if (res.ok) {
      notify(`Added ${product.name} to your active build`);
      router.push(`/builder?buildId=${encodeURIComponent(activeBuildId)}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Primary CTA pair */}
      {product.lowestOffer && (
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={!product.lowestOffer.inStock}
            onClick={() => void handleAddToBuilder(product.lowestOffer!.id)}
            className="inline-flex flex-1 min-w-[160px] items-center justify-center gap-2 rounded-[6px] bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink hover:bg-accent-hover disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Add to PC Builder
          </button>
          <button
            type="button"
            disabled={!product.lowestOffer.inStock}
            onClick={() => void addComponentToCart(product.id, product.lowestOffer!.id, 1)}
            className="inline-flex flex-1 min-w-[160px] items-center justify-center gap-2 rounded-[6px] border border-border-strong bg-surface-1 px-5 py-2.5 text-sm font-medium text-text-primary hover:bg-surface-2 disabled:opacity-50"
          >
            <ShoppingCart className="h-4 w-4" />
            Add to Cart
          </button>
        </div>
      )}

      {/* Multi-Seller Offers Table */}
      <div className="rounded-[12px] border border-border-subtle bg-surface-1 overflow-hidden">
        <div className="border-b border-border-subtle bg-secondary px-4 py-3">
          <h2 className="text-sm font-semibold text-text-primary">
            Seller offers ({product.offers.length})
          </h2>
          <p className="text-xs text-text-muted">Sample sellers &amp; inventory for demo</p>
        </div>

        <div className="divide-y divide-border-subtle">
          {product.offers.map((offer, idx) => (
            <div
              key={offer.id}
              className={cn(
                "flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4",
                !offer.inStock && "opacity-60"
              )}
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-text-primary">{offer.seller.name}</span>
                  {idx === 0 && offer.inStock && (
                    <span className="rounded-[4px] border border-status-ok/30 bg-status-ok-bg px-1.5 py-0.5 text-[0.68rem] font-medium text-status-ok">
                      Best price
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3 w-3 text-status-warn" />
                    {offer.seller.rating.toFixed(1)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {offer.seller.city}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Truck className="h-3 w-3" />
                    Est. {offer.deliveryDays} days
                  </span>
                  <span className={offer.inStock ? "text-status-ok" : "text-status-error"}>
                    {offer.inStock ? `In stock (${offer.stock})` : "Out of stock"}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                <div className="text-lg font-semibold text-text-primary tabular-nums">
                  {formatINRFromPaise(offer.pricePaise)}
                </div>
                <button
                  type="button"
                  disabled={!offer.inStock}
                  onClick={() => void addComponentToCart(product.id, offer.id, 1)}
                  className="rounded-[6px] border border-border-strong bg-secondary px-3 py-1.5 text-xs font-medium text-text-primary hover:bg-surface-2 disabled:opacity-40"
                >
                  Add
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
