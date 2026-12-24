import React from "react";
import { queryBuilds } from "@/lib/db";
import { BuildCard } from "@/components/builds/BuildCard";

export const dynamic = "force-dynamic";

export default async function CustomPCsPage() {
  const rigs = await queryBuilds({ type: "custom" });
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-text-primary">
          Custom-built PCs
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Complete custom rigs assembled by sample independent Indian builders. Add directly to cart or clone to tweak.
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {rigs.map((b) => (
          <BuildCard key={b.id} build={b} />
        ))}
      </div>
    </div>
  );
}
