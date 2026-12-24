import React from "react";
import Link from "next/link";
import { queryBuilds } from "@/lib/db";
import { BuildCard } from "@/components/builds/BuildCard";

export const dynamic = "force-dynamic";

export default async function BuildsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const sp = await searchParams;
  const tab = sp.tab ?? "ideas";
  const filterType =
    tab === "saved" ? "saved" : tab === "curated" ? "curated" : tab === "community" ? "community" : "ideas";
  const builds = await queryBuilds({ type: filterType });

  const tabs = [
    { key: "ideas", label: "All Ideas" },
    { key: "curated", label: "Curated Picks" },
    { key: "community", label: "Community" },
    { key: "saved", label: "Your Saved Drafts" },
  ];

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-text-primary">
            Build with ideas
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Explore curated and community PC builds. Clone any build non-destructively into your builder.
          </p>
        </div>
        <Link
          href="/builder"
          className="rounded-[6px] bg-accent px-4 py-2 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
        >
          Open Builder
        </Link>
      </div>

      <div className="mb-6 flex flex-wrap gap-2 border-b border-border-subtle pb-3">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={`/builds?tab=${t.key}`}
            className={`rounded-[6px] px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === t.key
                ? "bg-accent/15 text-accent border border-accent/40"
                : "text-text-secondary hover:bg-surface-1 hover:text-text-primary border border-transparent"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {builds.length === 0 ? (
        <div className="rounded-[12px] border border-border-subtle bg-surface-1 p-10 text-center text-sm text-text-secondary">
          No builds in this category yet. Start one in the PC Builder or clone an idea.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {builds.map((b) => (
            <BuildCard key={b.id} build={b} />
          ))}
        </div>
      )}
    </div>
  );
}
