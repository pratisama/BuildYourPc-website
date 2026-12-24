"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronUp,
  Minus,
  Plus,
  RotateCcw,
  Share2,
  ShoppingCart,
  Store,
  Trash2,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import {
  CATEGORY_META,
  CATEGORY_ORDER,
  type BuildDetailed,
  type BuildItemDetailed,
  type ComponentCategory,
  type Listing,
} from "@/types";
import { formatINRFromPaise, formatWattage } from "@/lib/format";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { OfferCompareModal } from "@/components/shared/OfferCompareModal";
import { useCart } from "@/components/providers/CartProvider";
import { cn } from "@/lib/utils";

export function BuilderWorkspace() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { activeBuildId, setActiveBuildId, addBuildToCart, notify } = useCart();

  const paramBuildId = searchParams.get("buildId");
  const buildId = paramBuildId || activeBuildId || "bld-active-draft";

  const [build, setBuild] = useState<BuildDetailed | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [offerItem, setOfferItem] = useState<BuildItemDetailed | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const loadBuild = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/builds/${encodeURIComponent(buildId)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { build: BuildDetailed };
        setBuild(data.build);
        setNameDraft(data.build.name);
        if (paramBuildId) setActiveBuildId(data.build.id);
      } else if (buildId !== "bld-active-draft") {
        // Fallback to starter draft
        const fb = await fetch("/api/builds/bld-active-draft", { cache: "no-store" });
        if (fb.ok) {
          const data = (await fb.json()) as { build: BuildDetailed };
          setBuild(data.build);
          setNameDraft(data.build.name);
          setActiveBuildId(data.build.id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [buildId, paramBuildId, setActiveBuildId]);

  useEffect(() => {
    void loadBuild();
  }, [loadBuild]);

  const mutateBuild = async (payload: Record<string, unknown>, message?: string) => {
    if (!build) return;
    const res = await fetch(`/api/builds/${encodeURIComponent(build.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = (await res.json()) as { build: BuildDetailed };
      setBuild(data.build);
      if (message) notify(message);
    }
  };

  const handleSaveName = async () => {
    setEditingName(false);
    if (!build || !nameDraft.trim() || nameDraft.trim() === build.name) return;
    await mutateBuild({ action: "meta", name: nameDraft.trim() }, "Build name updated");
  };

  const handleShare = async () => {
    if (!build) return;
    const url = `${window.location.origin}/builds/${build.id}`;
    try {
      await navigator.clipboard.writeText(url);
      notify("Copied shareable build link", "info");
    } catch {
      notify(`Share URL: /builds/${build.id}`, "info");
    }
  };

  const handleNewBuild = async () => {
    const res = await fetch("/api/builds", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Untitled Custom Build", purpose: "Custom Build" }),
    });
    if (res.ok) {
      const data = (await res.json()) as { build: BuildDetailed };
      setActiveBuildId(data.build.id);
      setBuild(data.build);
      setNameDraft(data.build.name);
      router.replace(`/builder?buildId=${encodeURIComponent(data.build.id)}`);
      notify("Started a fresh build");
    }
  };

  const handleSwitchOffer = async (item: BuildItemDetailed, offer: Listing) => {
    await mutateBuild(
      { action: "update_item", itemId: item.id, listingId: offer.id },
      `Switched seller to ${offer.seller.name}`
    );
  };

  if (loading && !build) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
        <div className="h-12 w-72 rounded-[8px] bg-surface-1 animate-pulse mb-6" />
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-20 rounded-[12px] bg-surface-1 animate-pulse" />
            ))}
          </div>
          <div className="h-96 rounded-[12px] bg-surface-1 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!build) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold text-text-primary">Build not found</h1>
        <button
          type="button"
          onClick={handleNewBuild}
          className="mt-4 rounded-[6px] bg-accent px-4 py-2 text-sm font-semibold text-accent-ink"
        >
          Create New Build
        </button>
      </div>
    );
  }

  const compat = build.compatibility;
  const wattagePct = compat.psuWattage
    ? Math.min(100, Math.round((compat.estimatedWattage / compat.psuWattage) * 100))
    : 0;

  const summaryPanel = (
    <div className="space-y-5">
      {/* Status Banner */}
      <div className="rounded-[10px] border border-border-subtle bg-secondary p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-text-primary">Compatibility</span>
          <StatusBadge status={compat.overallStatus} />
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-[6px] border border-border-subtle bg-surface-1 p-2">
            <div className="text-base font-semibold text-status-ok tabular-nums">
              {compat.compatibleCount}
            </div>
            <div className="text-text-muted">OK</div>
          </div>
          <div className="rounded-[6px] border border-border-subtle bg-surface-1 p-2">
            <div className="text-base font-semibold text-status-warn tabular-nums">
              {compat.warningCount}
            </div>
            <div className="text-text-muted">Check</div>
          </div>
          <div className="rounded-[6px] border border-border-subtle bg-surface-1 p-2">
            <div className="text-base font-semibold text-status-error tabular-nums">
              {compat.errorCount}
            </div>
            <div className="text-text-muted">Conflict</div>
          </div>
        </div>

        {/* Wattage Meter */}
        <div className="pt-2 border-t border-border-subtle space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1 text-text-secondary">
              <Zap className="h-3.5 w-3.5 text-accent-secondary" />
              Est. Wattage
            </span>
            <span className="font-mono font-medium text-text-primary tabular-nums">
              {formatWattage(compat.estimatedWattage)}
              {compat.psuWattage ? ` / ${formatWattage(compat.psuWattage)}` : ""}
            </span>
          </div>
          {compat.psuWattage ? (
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
              <div
                className={cn(
                  "h-full transition-all",
                  wattagePct > 95
                    ? "bg-status-error"
                    : wattagePct > 80
                      ? "bg-status-warn"
                      : "bg-status-ok"
                )}
                style={{ width: `${wattagePct}%` }}
              />
            </div>
          ) : (
            <p className="text-[0.72rem] text-text-muted">
              Recommended PSU: {formatWattage(compat.recommendedPsuWatts)}+ (conservative estimate)
            </p>
          )}
        </div>
      </div>

      {/* Missing Required Parts */}
      {compat.missingRequired.length > 0 && (
        <div className="rounded-[10px] border border-border-subtle bg-secondary p-3.5">
          <div className="text-xs font-medium text-text-secondary mb-2">
            Missing core categories ({compat.missingRequired.length})
          </div>
          <div className="flex flex-wrap gap-1.5">
            {compat.missingRequired.map((cat) => (
              <Link
                key={cat}
                href={`/builder/select/${cat}?buildId=${encodeURIComponent(build.id)}`}
                className="rounded-[4px] border border-border-subtle bg-surface-1 px-2 py-0.5 text-xs text-accent hover:border-accent/40"
              >
                + {CATEGORY_META[cat].shortLabel}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Detailed Issues */}
      {compat.issues.length > 0 && (
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {compat.issues.map((issue) => (
            <div
              key={issue.id}
              className={cn(
                "flex items-start gap-2 rounded-[8px] border p-2.5 text-xs",
                issue.status === "incompatible"
                  ? "border-status-error/30 bg-status-error-bg text-status-error"
                  : issue.status === "unknown"
                    ? "border-status-warn/30 bg-status-warn-bg text-status-warn"
                    : "border-border-subtle bg-secondary text-text-secondary"
              )}
            >
              {issue.status === "incompatible" ? (
                <XCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
              ) : issue.status === "unknown" ? (
                <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0 text-status-ok" />
              )}
              <div>
                <div className="font-medium text-text-primary">{issue.title}</div>
                <div className="mt-0.5 leading-snug">{issue.detail}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pricing Summary */}
      <div className="border-t border-border-subtle pt-4 space-y-2 text-sm">
        <div className="flex justify-between text-text-secondary">
          <span>Parts ({build.items.length})</span>
          <span className="tabular-nums text-text-primary">
            {formatINRFromPaise(build.pricing.subtotalPaise)}
          </span>
        </div>
        <div className="flex justify-between text-text-secondary">
          <span>Est. Shipping</span>
          <span className="tabular-nums text-text-primary">
            {build.pricing.shippingPaise === 0
              ? "Free"
              : formatINRFromPaise(build.pricing.shippingPaise)}
          </span>
        </div>
        <div className="flex justify-between text-xs text-text-muted">
          <span>Incl. est. GST (18%)</span>
          <span className="tabular-nums">{formatINRFromPaise(build.pricing.gstIncludedPaise)}</span>
        </div>
        <div className="flex justify-between border-t border-border-subtle pt-3 text-lg font-semibold text-text-primary">
          <span>Total</span>
          <span className="tabular-nums">{formatINRFromPaise(build.pricing.totalPaise)}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-2">
        <button
          type="button"
          disabled={build.items.length === 0}
          onClick={async () => {
            await addBuildToCart(build.id);
            router.push("/cart");
          }}
          className="flex w-full items-center justify-center gap-2 rounded-[6px] bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink hover:bg-accent-hover disabled:opacity-50"
        >
          <ShoppingCart className="h-4 w-4" />
          Add Build to Cart
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center justify-center gap-1.5 rounded-[6px] border border-border-strong bg-secondary px-3 py-2 text-xs font-medium text-text-primary hover:bg-surface-2"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share Link
          </button>
          <button
            type="button"
            onClick={() => void mutateBuild({ action: "clear" }, "Cleared all parts")}
            className="inline-flex items-center justify-center gap-1.5 rounded-[6px] border border-border-subtle bg-secondary px-3 py-2 text-xs font-medium text-text-secondary hover:border-status-error/50 hover:text-status-error"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Build
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 pb-28 lg:pb-12 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          {editingName ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                autoFocus
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                onBlur={handleSaveName}
                onKeyDown={(e) => e.key === "Enter" && void handleSaveName()}
                className="rounded-[6px] border border-accent bg-surface-1 px-3 py-1.5 text-xl font-semibold text-text-primary caret-accent focus:outline-none"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setEditingName(true)}
              className="text-left text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-text-primary hover:text-accent transition-colors"
              title="Click to rename build"
            >
              {build.name}
            </button>
          )}
          <p className="text-sm text-text-secondary">
            Click any category to pick or replace parts. Prices recalculate deterministically on the server.
          </p>
        </div>

        <button
          type="button"
          onClick={handleNewBuild}
          className="inline-flex items-center gap-1.5 rounded-[6px] border border-border-strong bg-surface-1 px-3.5 py-2 text-sm font-medium text-text-primary hover:bg-surface-2"
        >
          <Plus className="h-4 w-4 text-accent" />
          New Build
        </button>
      </div>

      {/* Split Workspace */}
      <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        {/* Left: Category Rows */}
        <div className="space-y-3">
          {CATEGORY_ORDER.map((category: ComponentCategory) => {
            const meta = CATEGORY_META[category];
            const catItems = build.items.filter((i) => i.category === category);

            return (
              <section
                key={category}
                className="rounded-[12px] border border-border-subtle bg-surface-1 overflow-hidden"
              >
                <div className="flex items-center justify-between gap-3 border-b border-border-subtle bg-secondary px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-text-primary">{meta.label}</h2>
                    {meta.required && (
                      <span className="rounded-[4px] border border-border-subtle bg-surface-1 px-1.5 py-0.5 text-[0.65rem] font-medium text-text-muted">
                        Required
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/builder/select/${category}?buildId=${encodeURIComponent(build.id)}`}
                    className="inline-flex items-center gap-1 rounded-[6px] border border-accent/40 bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent hover:bg-accent/20 transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {catItems.length > 0 && !meta.allowMultiple
                      ? "Replace"
                      : catItems.length > 0
                        ? "Add Another"
                        : `Choose ${meta.shortLabel}`}
                  </Link>
                </div>

                {catItems.length === 0 ? (
                  <div className="flex items-center justify-between gap-3 px-4 py-4 text-sm text-text-muted">
                    <span>No {meta.shortLabel.toLowerCase()} selected yet</span>
                    <Link
                      href={`/builder/select/${category}?buildId=${encodeURIComponent(build.id)}`}
                      className="text-xs font-medium text-text-secondary hover:text-accent"
                    >
                      Browse {meta.shortLabel} →
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-border-subtle">
                    {catItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col sm:flex-row sm:items-center gap-3 p-4"
                      >
                        <Link
                          href={`/components/${item.product.slug}`}
                          className="h-14 w-20 shrink-0 overflow-hidden rounded-[6px] border border-border-subtle bg-secondary"
                        >
                          <img
                            src={item.product.imageUrl}
                            alt={item.product.name}
                            className="h-full w-full object-cover"
                          />
                        </Link>

                        <div className="flex-1 min-w-0 space-y-1">
                          <Link
                            href={`/components/${item.product.slug}`}
                            className="block truncate font-medium text-text-primary hover:text-accent"
                          >
                            {item.product.brand} {item.product.name}
                          </Link>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
                            <span className="truncate">{item.selectedOffer.seller.name}</span>
                            <button
                              type="button"
                              onClick={() => setOfferItem(item)}
                              className="inline-flex items-center gap-1 rounded-[4px] border border-border-subtle bg-secondary px-1.5 py-0.5 text-[0.7rem] text-accent-secondary hover:border-border-strong"
                            >
                              <Store className="h-3 w-3" />
                              {item.product.offers.length} offers · Compare
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                          {meta.allowMultiple && (
                            <div className="inline-flex items-center rounded-[6px] border border-border-subtle bg-secondary">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                disabled={item.quantity <= 1}
                                onClick={() =>
                                  void mutateBuild({
                                    action: "update_item",
                                    itemId: item.id,
                                    quantity: item.quantity - 1,
                                  })
                                }
                                className="p-1.5 text-text-secondary hover:text-text-primary disabled:opacity-40"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center text-xs font-medium tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                disabled={item.quantity >= 4}
                                onClick={() =>
                                  void mutateBuild({
                                    action: "update_item",
                                    itemId: item.id,
                                    quantity: item.quantity + 1,
                                  })
                                }
                                className="p-1.5 text-text-secondary hover:text-text-primary disabled:opacity-40"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          )}

                          <div className="text-right min-w-[84px]">
                            <div className="font-semibold text-text-primary tabular-nums">
                              {formatINRFromPaise(item.lineTotalPaise)}
                            </div>
                            {item.quantity > 1 && (
                              <div className="text-[0.68rem] text-text-muted tabular-nums">
                                {formatINRFromPaise(item.selectedOffer.pricePaise)} each
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            aria-label={`Remove ${item.product.name}`}
                            onClick={() =>
                              void mutateBuild(
                                { action: "remove_item", itemId: item.id },
                                `Removed ${item.product.name}`
                              )
                            }
                            className="rounded-[6px] border border-border-subtle p-1.5 text-text-muted hover:border-status-error/50 hover:text-status-error"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Right: Sticky Desktop Summary Rail */}
        <aside className="hidden lg:block sticky top-20 rounded-[12px] border border-border-subtle bg-surface-1 p-5">
          {summaryPanel}
        </aside>
      </div>

      {/* Mobile Sticky Bottom Summary Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border-strong bg-secondary/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold text-text-primary tabular-nums">
                {formatINRFromPaise(build.pricing.totalPaise)}
              </span>
              <StatusBadge status={compat.overallStatus} compact />
            </div>
            <div className="text-xs text-text-secondary tabular-nums">
              {formatWattage(compat.estimatedWattage)} est. · {build.items.length} parts
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-[6px] bg-accent px-4 py-2 text-sm font-semibold text-accent-ink"
          >
            View Build
            <ChevronUp className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mobile Summary Sheet */}
      {mobileSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/70 lg:hidden"
          onClick={() => setMobileSheetOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-h-[88vh] overflow-y-auto rounded-t-[16px] border-t border-border-subtle bg-surface-1 p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-text-primary">Build Summary</h2>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Close build summary"
                className="rounded-[6px] border border-border-subtle p-1.5 text-text-secondary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {summaryPanel}
          </div>
        </div>
      )}

      {/* Offer Compare Modal */}
      {offerItem && (
        <OfferCompareModal
          open={true}
          onClose={() => setOfferItem(null)}
          productName={`${offerItem.product.brand} ${offerItem.product.name}`}
          offers={offerItem.product.offers}
          selectedListingId={offerItem.selectedOffer.id}
          onSelectOffer={(offer) => void handleSwitchOffer(offerItem, offer)}
        />
      )}
    </div>
  );
}
