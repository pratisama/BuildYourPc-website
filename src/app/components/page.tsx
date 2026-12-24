import React from "react";
import { CatalogueView } from "@/components/catalogue/CatalogueView";
import { CATEGORY_ORDER, type ComponentCategory } from "@/types";

export const dynamic = "force-dynamic";

export default async function ComponentsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string }>;
}) {
  const sp = await searchParams;
  const initialCategory =
    sp.category && CATEGORY_ORDER.includes(sp.category as ComponentCategory)
      ? (sp.category as ComponentCategory)
      : undefined;

  return (
    <CatalogueView
      mode="catalogue"
      initialCategory={initialCategory}
      initialSearch={sp.search ?? ""}
    />
  );
}
