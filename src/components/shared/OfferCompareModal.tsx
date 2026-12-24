"use client";

import React, { useEffect } from "react";
import { Check, MapPin, PackageCheck, PackageX, Star, Truck, X } from "lucide-react";
import type { Listing } from "@/types";
import { formatINRFromPaise } from "@/lib/format";
import { cn } from "@/lib/utils";

interface OfferCompareModalProps {
  open: boolean;
  onClose: () => void;
  productName: string;
  offers: Listing[];
  selectedListingId?: string;
  onSelectOffer?: (listing: Listing) => void;
  actionLabel?: string;
}

export function OfferCompareModal({
  open,
  onClose,
  productName,
  offers,
  selectedListingId,
  onSelectOffer,
  actionLabel = "Select Offer",
}: OfferCompareModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="offer-modal-title"
    >
      <div
        className="w-full sm:max-w-2xl rounded-t-[16px] sm:rounded-[12px] border border-border-subtle bg-surface-1 p-5 sm:p-6 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-border-subtle">
          <div>
            <h2 id="offer-modal-title" className="text-lg font-semibold text-text-primary">
              Compare seller offers
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              {productName} · Sample INR offers &amp; stock for demo
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close offer comparison"
            className="rounded-[6px] border border-border-subtle p-1.5 text-text-secondary hover:bg-surface-2 hover:text-text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          {offers.map((offer, idx) => {
            const isSelected = offer.id === selectedListingId;
            const isLowest = idx === 0 && offer.inStock;
            return (
              <div
                key={offer.id}
                className={cn(
                  "flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[10px] border p-3.5 transition-colors",
                  isSelected
                    ? "border-accent bg-accent/5"
                    : "border-border-subtle bg-secondary hover:border-border-strong",
                  !offer.inStock && "opacity-65"
                )}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-text-primary">{offer.seller.name}</span>
                    {isLowest && (
                      <span className="rounded-[4px] border border-status-ok/30 bg-status-ok-bg px-1.5 py-0.5 text-[0.7rem] font-medium text-status-ok">
                        Lowest in stock
                      </span>
                    )}
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 rounded-[4px] border border-accent/40 bg-accent/15 px-1.5 py-0.5 text-[0.7rem] font-medium text-accent">
                        <Check className="h-3 w-3" /> Selected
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
                    {offer.inStock ? (
                      <span className="inline-flex items-center gap-1 text-status-ok">
                        <PackageCheck className="h-3 w-3" />
                        In stock ({offer.stock})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-status-error">
                        <PackageX className="h-3 w-3" />
                        Out of stock
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <div className="text-left sm:text-right">
                    <div className="text-base font-semibold text-text-primary tabular-nums">
                      {formatINRFromPaise(offer.pricePaise)}
                    </div>
                    <div className="text-xs text-text-muted">{offer.condition}</div>
                  </div>
                  {onSelectOffer && (
                    <button
                      type="button"
                      disabled={!offer.inStock}
                      onClick={() => {
                        onSelectOffer(offer);
                        onClose();
                      }}
                      className={cn(
                        "rounded-[6px] px-3 py-1.5 text-sm font-medium transition-colors",
                        !offer.inStock
                          ? "cursor-not-allowed border border-border-subtle bg-surface-2 text-text-muted"
                          : isSelected
                            ? "border border-accent/40 bg-accent/15 text-accent"
                            : "bg-accent text-accent-ink hover:bg-accent-hover"
                      )}
                    >
                      {isSelected ? "Using" : actionLabel}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
