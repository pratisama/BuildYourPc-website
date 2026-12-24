import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, CheckCircle2, XCircle, Zap } from "lucide-react";
import { getBuildById } from "@/lib/db";
import { CATEGORY_META } from "@/types";
import { formatINRFromPaise, formatWattage } from "@/lib/format";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { BuildDetailActions } from "@/components/builds/BuildDetailActions";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function BuildDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const build = await getBuildById(id);
  if (!build) notFound();

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 space-y-6">
      <Link
        href="/builds"
        className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-accent"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Builds
      </Link>

      {/* Header */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between border-b border-border-subtle pb-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {build.badgeLabel && (
              <span className="rounded-[4px] border border-border-subtle bg-surface-1 px-2 py-0.5 text-xs font-medium text-text-secondary">
                {build.badgeLabel}
              </span>
            )}
            <StatusBadge status={build.compatibility.overallStatus} />
            <span className="text-xs text-text-muted">{build.purpose} · {build.authorName}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-text-primary">
            {build.name}
          </h1>
          <p className="max-w-[65ch] text-sm sm:text-base text-text-secondary">
            {build.description}
          </p>
        </div>

        <BuildDetailActions build={build} />
      </div>

      {/* Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-[10px] border border-border-subtle bg-surface-1 p-4">
          <div className="text-xs text-text-secondary">Parts Subtotal</div>
          <div className="mt-1 text-2xl font-semibold text-text-primary tabular-nums">
            {formatINRFromPaise(build.pricing.subtotalPaise)}
          </div>
        </div>
        <div className="rounded-[10px] border border-border-subtle bg-surface-1 p-4">
          <div className="text-xs text-text-secondary">Est. Wattage</div>
          <div className="mt-1 inline-flex items-center gap-1.5 font-mono text-xl font-semibold text-accent-secondary tabular-nums">
            <Zap className="h-4 w-4" />
            {formatWattage(build.compatibility.estimatedWattage)}
          </div>
        </div>
        <div className="rounded-[10px] border border-border-subtle bg-surface-1 p-4">
          <div className="text-xs text-text-secondary">Selected Parts</div>
          <div className="mt-1 text-2xl font-semibold text-text-primary tabular-nums">
            {build.items.length}
          </div>
        </div>
        <div className="rounded-[10px] border border-border-subtle bg-surface-1 p-4">
          <div className="text-xs text-text-secondary">Recommended PSU</div>
          <div className="mt-1 font-mono text-xl font-semibold text-text-primary tabular-nums">
            {formatWattage(build.compatibility.recommendedPsuWatts)}+
          </div>
        </div>
      </div>

      {/* Parts Table */}
      <div className="rounded-[12px] border border-border-subtle bg-surface-1 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-border-subtle bg-secondary text-xs text-text-secondary">
            <tr>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Component</th>
              <th className="px-4 py-3 font-medium">Sample Seller</th>
              <th className="px-4 py-3 font-medium text-right">Qty</th>
              <th className="px-4 py-3 font-medium text-right">Price</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {build.items.map((item) => (
              <tr key={item.id} className="hover:bg-surface-2/50">
                <td className="px-4 py-3 font-mono text-xs text-text-muted">
                  {CATEGORY_META[item.category].shortLabel}
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/components/${item.product.slug}`}
                    className="font-medium text-text-primary hover:text-accent"
                  >
                    {item.product.brand} {item.product.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-text-secondary text-xs">
                  {item.selectedOffer.seller.name}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-text-secondary">
                  {item.quantity}
                </td>
                <td className="px-4 py-3 text-right font-medium text-text-primary tabular-nums">
                  {formatINRFromPaise(item.lineTotalPaise)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Compatibility Report */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-text-primary">Deterministic compatibility checks</h2>
        <div className="grid gap-2.5 md:grid-cols-2">
          {build.compatibility.issues.map((issue) => (
            <div
              key={issue.id}
              className={cn(
                "flex items-start gap-2.5 rounded-[10px] border p-3.5 text-sm",
                issue.status === "incompatible"
                  ? "border-status-error/30 bg-status-error-bg text-status-error"
                  : issue.status === "unknown"
                    ? "border-status-warn/30 bg-status-warn-bg text-status-warn"
                    : "border-border-subtle bg-surface-1 text-text-secondary"
              )}
            >
              {issue.status === "incompatible" ? (
                <XCircle className="h-4 w-4 mt-0.5 shrink-0" />
              ) : issue.status === "unknown" ? (
                <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
              ) : (
                <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-status-ok" />
              )}
              <div>
                <div className="font-medium text-text-primary">{issue.title}</div>
                <div className="mt-0.5 text-xs">{issue.detail}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
