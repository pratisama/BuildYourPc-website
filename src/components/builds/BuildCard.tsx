"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Copy, ShoppingCart, Zap } from "lucide-react";
import type { BuildDetailed } from "@/types";
import { formatINRFromPaise, formatWattage } from "@/lib/format";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useCart } from "@/components/providers/CartProvider";
import { cn } from "@/lib/utils";

interface BuildCardProps {
  build: BuildDetailed;
  compact?: boolean;
}

export function BuildCard({ build, compact = false }: BuildCardProps) {
  const router = useRouter();
  const { addBuildToCart, setActiveBuildId, notify } = useCart();
  const [cloning, setCloning] = useState(false);

  const handleClone = async () => {
    setCloning(true);
    try {
      const res = await fetch(`/api/builds/${build.id}/clone`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: `${build.name} (My Copy)` }),
      });
      if (res.ok) {
        const data = (await res.json()) as { build: BuildDetailed };
        setActiveBuildId(data.build.id);
        notify(`Cloned "${build.name}" into your builder`);
        router.push(`/builder?buildId=${encodeURIComponent(data.build.id)}`);
      }
    } finally {
      setCloning(false);
    }
  };

  const cpu = build.items.find((i) => i.category === "cpu");
  const gpu = build.items.find((i) => i.category === "gpu");
  const ram = build.items.find((i) => i.category === "ram");

  return (
    <article
      className={cn(
        "flex flex-col rounded-[12px] border border-border-subtle bg-surface-1 p-5 transition-colors hover:border-border-strong",
        compact && "p-4"
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {build.badgeLabel && (
              <span className="rounded-[4px] border border-border-subtle bg-secondary px-2 py-0.5 text-[0.7rem] font-medium text-text-secondary">
                {build.badgeLabel}
              </span>
            )}
            <span className="text-xs text-text-muted">{build.purpose}</span>
          </div>
          <Link
            href={`/builds/${build.id}`}
            className="block text-lg font-semibold text-text-primary hover:text-accent transition-colors"
          >
            {build.name}
          </Link>
        </div>
        <StatusBadge status={build.compatibility.overallStatus} compact />
      </div>

      <p className="mt-2 text-sm text-text-secondary line-clamp-2">{build.description}</p>

      <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
        {cpu && (
          <span className="rounded-[4px] border border-border-subtle bg-secondary px-2 py-0.5 font-mono text-[0.7rem] text-text-secondary">
            {cpu.product.name}
          </span>
        )}
        {gpu && (
          <span className="rounded-[4px] border border-border-subtle bg-secondary px-2 py-0.5 font-mono text-[0.7rem] text-text-secondary">
            {gpu.product.name}
          </span>
        )}
        {ram && (
          <span className="rounded-[4px] border border-border-subtle bg-secondary px-2 py-0.5 font-mono text-[0.7rem] text-text-secondary">
            {ram.product.specs.capacityGb}GB {ram.product.specs.memoryType}
          </span>
        )}
      </div>

      <div className="mt-auto pt-4 flex flex-wrap items-end justify-between gap-3 border-t border-border-subtle mt-4">
        <div>
          <div className="text-[0.7rem] text-text-muted">
            {build.items.length} parts · {build.authorName}
          </div>
          <div className="flex items-center gap-3 mt-0.5">
            <span className="text-xl font-semibold text-text-primary tabular-nums">
              {formatINRFromPaise(build.pricing.subtotalPaise)}
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-xs text-accent-secondary tabular-nums">
              <Zap className="h-3 w-3" />
              {formatWattage(build.compatibility.estimatedWattage)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={cloning}
            onClick={handleClone}
            className="inline-flex items-center gap-1.5 rounded-[6px] border border-border-strong bg-secondary px-3 py-1.5 text-xs font-medium text-text-primary hover:bg-surface-2 transition-colors"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            {cloning ? "Cloning..." : "Clone"}
          </button>
          {build.isCustomRig || build.isPrebuilt ? (
            <button
              type="button"
              onClick={() => void addBuildToCart(build.id)}
              className="inline-flex items-center gap-1.5 rounded-[6px] bg-accent px-3 py-1.5 text-xs font-semibold text-accent-ink hover:bg-accent-hover transition-colors"
            >
              <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
              Add Rig
            </button>
          ) : (
            <Link
              href={`/builds/${build.id}`}
              className="inline-flex items-center gap-1 rounded-[6px] bg-accent px-3 py-1.5 text-xs font-semibold text-accent-ink hover:bg-accent-hover transition-colors"
            >
              Details <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
