import React from "react";
import { notFound } from "next/navigation";
import { CatalogueView } from "@/components/catalogue/CatalogueView";
import { CATEGORY_ORDER, type ComponentCategory } from "@/types";

export const dynamic = "force-dynamic";

export default async function PickerPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ buildId?: string }>;
}) {
  const { category } = await params;
  const sp = await searchParams;
  if (!CATEGORY_ORDER.includes(category as ComponentCategory)) {
    notFound();
  }
  return (
    <CatalogueView
      mode="picker"
      initialCategory={category as ComponentCategory}
      buildId={sp.buildId}
    />
  );
}
