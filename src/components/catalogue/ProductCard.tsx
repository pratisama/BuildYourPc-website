"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, ShoppingCart, Store } from "lucide-react";
import type { Listing, ProductWithCompatibility } from "@/types";
import { CATEGORY_META } from "@/types";
import { formatINRFromPaise } from "@/lib/format";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { OfferCompareModal } from "@/components/shared/OfferCompareModal";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: ProductWithCompatibility;
  mode?: "catalogue" | "picker";
  onPrimaryAction?: (product: ProductWithCompatibility, offer: Listing) => void;
  primaryLabel?: string;
}

function getSpecChips(p: ProductWithCompatibility): string[] {
  const s = p.specs;
  const chips: string[] = [];
  if (s.socket) chips.push(String(s.socket));
  if (s.cores) chips.push(`${s.cores}C/${s.threads ?? s.cores}T`);
  if (s.formFactor) chips.push(String(s.formFactor));
  if (s.memoryType) chips.push(String(s.memoryType));
  if (s.capacityGb && p.category === "ram") chips.push(`${s.capacityGb}GB`);
  if (s.speedMhz) chips.push(`${s.speedMhz} MT/s`);
  if (s.vramGb) chips.push(`${s.vramGb}GB VRAM`);
  if (s.lengthMm) chips.push(`${s.lengthMm}mm`);
  if (s.capacityLabel) chips.push(String(s.capacityLabel));
  if (s.storageType) chips.push(String(s.storageType));
  if (s.wattage) chips.push(`${s.wattage}W`);
  if (s.efficiency) chips.push(String(s.efficiency));
  if (s.coolerType) chips.push(String(s.coolerType));
  if (s.heightMm) chips.push(`${s.heightMm}mm`);
  if (s.radiatorMm) chips.push(`${s.radiatorMm}mm Rad`);
  if (s.maxGpuLengthMm) chips.push(`GPU ≤${s.maxGpuLengthMm}mm`);
  if (s.resolution) chips.push(String(s.resolution));
  if (s.refreshRateHz) chips.push(`${s.refreshRateHz}Hz`);
  if (s.panelType) chips.push(String(s.panelType));
  if (s.peripheralType) chips.push(String(s.peripheralType));
  if (s.connectivity) chips.push(String(s.connectivity));
  if (s.tdpWatts) chips.push(`${s.tdpWatts}W TDP`);
  return chips.slice(0, 4);
}

export function ProductCard({
  product,
  mode = "catalogue",
  onPrimaryAction,
  primaryLabel,
}: ProductCardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const lowest = product.lowestOffer;
  const specChips = getSpecChips(product);

  return (
    <>
      <article
        className={cn(
          "flex flex-col rounded-[12px] border bg-surface-1 overflow-hidden transition-colors hover:border-border-strong",
          product.compatibility?.status === "incompatible"
            ? "border-status-error/40"
            : product.compatibility?.status === "unknown"
              ? "border-status-warn/35"
              : "border-border-subtle"
        )}
      >
        {/* Thumbnail */}
        <Link
          href={`/components/${product.slug}`}
          className="relative block aspect-[7/5] w-full overflow-hidden border-b border-border-subtle bg-secondary"
        >
          <img
            src={product.imageUrl}
            alt={`${product.brand} ${product.name}`}
            className="h-full w-full object-cover"
          />
          <span className="absolute left-2.5 top-2.5 rounded-[4px] border border-border-subtle bg-canvas/90 px-1.5 py-0.5 font-mono text-[0.6875rem] text-text-secondary">
            {CATEGORY_META[product.category].shortLabel}
          </span>
          {product.compatibility && (
            <div className="absolute right-2.5 top-2.5">
              <StatusBadge status={product.compatibility.status} compact />
            </div>
          )}
        </Link>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-3 p-4">
          <div>
            <div className="text-xs font-medium text-text-secondary">{product.brand}</div>
            <Link
              href={`/components/${product.slug}`}
              className="mt-0.5 block text-[0.95rem] font-semibold leading-snug text-text-primary hover:text-accent transition-colors"
            >
              {product.name}
            </Link>
          </div>

          {/* Spec chips */}
          <div className="flex flex-wrap gap-1.5">
            {specChips.map((chip) => (
              <span
                key={chip}
                className="rounded-[4px] border border-border-subtle bg-secondary px-1.5 py-0.5 font-mono text-[0.6875rem] text-text-secondary"
              >
                {chip}
              </span>
            ))}
          </div>

          {/* Compatibility reason (picker mode) */}
          {product.compatibility && product.compatibility.status !== "compatible" && (
            <p
              className={cn(
                "rounded-[6px] border px-2.5 py-1.5 text-xs leading-snug",
                product.compatibility.status === "incompatible"
                  ? "border-status-error/30 bg-status-error-bg text-status-error"
                  : "border-status-warn/30 bg-status-warn-bg text-status-warn"
              )}
            >
              {product.compatibility.reason}
            </p>
          )}

          {/* Price & Actions */}
          <div className="mt-auto pt-3 border-t border-border-subtle space-y-2.5">
            <div className="flex items-end justify-between gap-2">
              <div>
                <div className="text-[0.7rem] text-text-muted">Lowest in-stock</div>
                <div className="text-lg font-semibold text-text-primary tabular-nums leading-tight">
                  {lowest ? formatINRFromPaise(lowest.pricePaise) : "N/A"}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-1 rounded-[6px] border border-border-subtle bg-secondary px-2 py-1 text-xs font-medium text-text-secondary hover:border-border-strong hover:text-text-primary transition-colors"
              >
                <Store className="h-3 w-3" aria-hidden="true" />
                {product.offers.length} offers · Compare
              </button>
            </div>

            {onPrimaryAction && lowest && (
              <button
                type="button"
                disabled={!lowest.inStock}
                onClick={() => onPrimaryAction(product, lowest)}
                className={cn(
                  "flex w-full items-center justify-center gap-1.5 rounded-[6px] px-3 py-2 text-sm font-semibold transition-colors",
                  lowest.inStock
                    ? "bg-accent text-accent-ink hover:bg-accent-hover"
                    : "cursor-not-allowed border border-border-subtle bg-surface-2 text-text-muted"
                )}
              >
                {mode === "picker" ? (
                  <>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {primaryLabel ?? "Add to Build"}
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                    {primaryLabel ?? "Add to Cart"}
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </article>

      <OfferCompareModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        productName={`${product.brand} ${product.name}`}
        offers={product.offers}
        selectedListingId={lowest?.id}
        actionLabel={mode === "picker" ? "Add with Offer" : "Add to Cart"}
        onSelectOffer={
          onPrimaryAction ? (offer) => onPrimaryAction(product, offer) : undefined
        }
      />
    </>
  );
}
