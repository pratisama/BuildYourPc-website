"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Share2, ShoppingCart } from "lucide-react";
import type { BuildDetailed } from "@/types";
import { useCart } from "@/components/providers/CartProvider";

export function BuildDetailActions({ build }: { build: BuildDetailed }) {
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

  const handleShare = async () => {
    const url = `${window.location.origin}/builds/${build.id}`;
    try {
      await navigator.clipboard.writeText(url);
      notify("Copied shareable link", "info");
    } catch {
      notify(`Link: /builds/${build.id}`, "info");
    }
  };

  return (
    <div className="flex flex-wrap gap-2.5">
      <button
        type="button"
        disabled={cloning}
        onClick={handleClone}
        className="inline-flex items-center gap-2 rounded-[6px] border border-border-strong bg-surface-1 px-4 py-2 text-sm font-medium text-text-primary hover:bg-surface-2"
      >
        <Copy className="h-4 w-4 text-accent" />
        {cloning ? "Cloning..." : "Clone to Builder"}
      </button>
      <button
        type="button"
        onClick={() => void addBuildToCart(build.id)}
        className="inline-flex items-center gap-2 rounded-[6px] bg-accent px-4 py-2 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
      >
        <ShoppingCart className="h-4 w-4" />
        Add Build to Cart
      </button>
      <button
        type="button"
        onClick={handleShare}
        className="inline-flex items-center gap-2 rounded-[6px] border border-border-subtle bg-secondary px-3.5 py-2 text-sm font-medium text-text-secondary hover:text-text-primary"
      >
        <Share2 className="h-4 w-4" />
        Share
      </button>
    </div>
  );
}
