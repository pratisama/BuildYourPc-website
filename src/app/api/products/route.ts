import { NextRequest, NextResponse } from "next/server";
import { getCategoryBrands, queryProducts } from "@/lib/db";
import type { ComponentCategory } from "@/types";
import { CATEGORY_ORDER } from "@/types";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const rawCat = sp.get("category") ?? undefined;
    const category =
      rawCat && CATEGORY_ORDER.includes(rawCat as ComponentCategory)
        ? (rawCat as ComponentCategory)
        : undefined;

    const minPriceRaw = sp.get("minPrice");
    const maxPriceRaw = sp.get("maxPrice");

    const products = await queryProducts({
      category,
      search: sp.get("search") ?? undefined,
      brand: sp.get("brand") ?? undefined,
      socket: sp.get("socket") ?? undefined,
      memoryType: sp.get("memoryType") ?? undefined,
      formFactor: sp.get("formFactor") ?? undefined,
      storageType: sp.get("storageType") ?? undefined,
      efficiency: sp.get("efficiency") ?? undefined,
      resolution: sp.get("resolution") ?? undefined,
      minPrice: minPriceRaw ? Number(minPriceRaw) : undefined,
      maxPrice: maxPriceRaw ? Number(maxPriceRaw) : undefined,
      inStockOnly: sp.get("inStockOnly") === "true",
      compatibleOnly: sp.get("compatibleOnly") === "true",
      sort: (sp.get("sort") as
        | "compatibility_price"
        | "price_asc"
        | "price_desc"
        | "popular"
        | "newest") ?? undefined,
      buildId: sp.get("buildId") ?? undefined,
    });

    const brands = await getCategoryBrands(category);
    return NextResponse.json({ products, brands, total: products.length });
  } catch (err) {
    console.error("GET /api/products failed:", err);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}
