"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  CATEGORY_META,
  CATEGORY_ORDER,
  type ComponentCategory,
  type Listing,
  type ProductWithCompatibility,
} from "@/types";
import { ProductCard } from "./ProductCard";
import { useCart } from "@/components/providers/CartProvider";
import { cn } from "@/lib/utils";

interface CatalogueViewProps {
  mode: "catalogue" | "picker";
  initialCategory?: ComponentCategory;
  initialSearch?: string;
  buildId?: string;
}

export function CatalogueView({
  mode,
  initialCategory,
  initialSearch = "",
  buildId,
}: CatalogueViewProps) {
  const router = useRouter();
  const { addComponentToCart, activeBuildId, notify } = useCart();
  const effectiveBuildId = buildId ?? (mode === "picker" ? activeBuildId : undefined);

  const [category, setCategory] = useState<ComponentCategory | "">(initialCategory ?? "");
  const [search, setSearch] = useState(initialSearch);
  const [brand, setBrand] = useState("");
  const [socket, setSocket] = useState("");
  const [memoryType, setMemoryType] = useState("");
  const [formFactor, setFormFactor] = useState("");
  const [storageType, setStorageType] = useState("");
  const [efficiency, setEfficiency] = useState("");
  const [resolution, setResolution] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [compatibleOnly, setCompatibleOnly] = useState(false);
  const [sort, setSort] = useState<
    "compatibility_price" | "price_asc" | "price_desc" | "popular" | "newest"
  >(mode === "picker" ? "compatibility_price" : "popular");

  const [products, setProducts] = useState<ProductWithCompatibility[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (category) sp.set("category", category);
      if (search.trim()) sp.set("search", search.trim());
      if (brand) sp.set("brand", brand);
      if (socket) sp.set("socket", socket);
      if (memoryType) sp.set("memoryType", memoryType);
      if (formFactor) sp.set("formFactor", formFactor);
      if (storageType) sp.set("storageType", storageType);
      if (efficiency) sp.set("efficiency", efficiency);
      if (resolution) sp.set("resolution", resolution);
      if (maxPrice) sp.set("maxPrice", maxPrice);
      if (inStockOnly) sp.set("inStockOnly", "true");
      if (compatibleOnly) sp.set("compatibleOnly", "true");
      if (sort) sp.set("sort", sort);
      if (effectiveBuildId && mode === "picker") sp.set("buildId", effectiveBuildId);

      const res = await fetch(`/api/products?${sp.toString()}`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          products: ProductWithCompatibility[];
          brands: string[];
        };
        setProducts(data.products);
        setBrands(data.brands);
      }
    } finally {
      setLoading(false);
    }
  }, [
    category,
    search,
    brand,
    socket,
    memoryType,
    formFactor,
    storageType,
    efficiency,
    resolution,
    maxPrice,
    inStockOnly,
    compatibleOnly,
    sort,
    effectiveBuildId,
    mode,
  ]);

  useEffect(() => {
    const timer = window.setTimeout(() => void fetchProducts(), 120);
    return () => window.clearTimeout(timer);
  }, [fetchProducts]);

  const resetFilters = () => {
    if (mode === "catalogue") setCategory("");
    setSearch("");
    setBrand("");
    setSocket("");
    setMemoryType("");
    setFormFactor("");
    setStorageType("");
    setEfficiency("");
    setResolution("");
    setMaxPrice("");
    setInStockOnly(false);
    setCompatibleOnly(false);
  };

  const handlePrimaryAction = async (product: ProductWithCompatibility, offer: Listing) => {
    if (mode === "picker" && effectiveBuildId) {
      const res = await fetch(`/api/builds/${effectiveBuildId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "set_item",
          productId: product.id,
          listingId: offer.id,
          quantity: 1,
        }),
      });
      if (res.ok) {
        notify(`Added ${product.brand} ${product.name} to build`);
        router.push(`/builder?buildId=${encodeURIComponent(effectiveBuildId)}`);
      }
    } else {
      await addComponentToCart(product.id, offer.id, 1);
    }
  };

  const activeCategoryLabel = category
    ? CATEGORY_META[category].label
    : "All Components";

  const filtersPanel = (
    <div className="space-y-5 text-sm">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 font-semibold text-text-primary">
          <SlidersHorizontal className="h-4 w-4 text-accent" />
          Filters
        </span>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs text-text-secondary hover:text-accent"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* Category (catalogue mode) */}
      {mode === "catalogue" && (
        <div className="space-y-2">
          <label className="text-xs font-medium text-text-secondary">Category</label>
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value as ComponentCategory | "");
              setBrand("");
            }}
            className="w-full rounded-[6px] border border-border-subtle bg-secondary px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
          >
            <option value="">All Categories</option>
            {CATEGORY_ORDER.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_META[cat].label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Toggles */}
      <div className="space-y-2.5 border-t border-border-subtle pt-4">
        {mode === "picker" && (
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={compatibleOnly}
              onChange={(e) => setCompatibleOnly(e.target.checked)}
              className="h-4 w-4 rounded border-border-strong bg-secondary"
            />
            <span className="text-text-primary">Compatible only</span>
          </label>
        )}
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 rounded border-border-strong bg-secondary"
          />
          <span className="text-text-primary">In stock only</span>
        </label>
      </div>

      {/* Brand */}
      <div className="space-y-2 border-t border-border-subtle pt-4">
        <label className="text-xs font-medium text-text-secondary">Brand</label>
        <select
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="w-full rounded-[6px] border border-border-subtle bg-secondary px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
        >
          <option value="">Any Brand</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      {/* Max Price */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-text-secondary">Max Price (₹)</label>
        <select
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className="w-full rounded-[6px] border border-border-subtle bg-secondary px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
        >
          <option value="">Any Budget</option>
          <option value="5000">Under ₹5,000</option>
          <option value="10000">Under ₹10,000</option>
          <option value="20000">Under ₹20,000</option>
          <option value="35000">Under ₹35,000</option>
          <option value="60000">Under ₹60,000</option>
          <option value="100000">Under ₹1,00,000</option>
        </select>
      </div>

      {/* Contextual Structured Spec Filters */}
      {(category === "" || category === "cpu" || category === "motherboard") && (
        <div className="space-y-2 border-t border-border-subtle pt-4">
          <label className="text-xs font-medium text-text-secondary">Socket</label>
          <div className="flex flex-wrap gap-1.5">
            {["", "AM5", "LGA1700"].map((val) => (
              <button
                key={val || "all"}
                type="button"
                onClick={() => setSocket(val)}
                className={cn(
                  "rounded-[4px] border px-2.5 py-1 text-xs font-medium transition-colors",
                  socket === val
                    ? "border-accent bg-accent/15 text-accent"
                    : "border-border-subtle bg-secondary text-text-secondary hover:text-text-primary"
                )}
              >
                {val || "All"}
              </button>
            ))}
          </div>
        </div>
      )}

      {(category === "" || category === "motherboard" || category === "ram") && (
        <div className="space-y-2">
          <label className="text-xs font-medium text-text-secondary">Memory Generation</label>
          <div className="flex flex-wrap gap-1.5">
            {["", "DDR5", "DDR4"].map((val) => (
              <button
                key={val || "all"}
                type="button"
                onClick={() => setMemoryType(val)}
                className={cn(
                  "rounded-[4px] border px-2.5 py-1 text-xs font-medium transition-colors",
                  memoryType === val
                    ? "border-accent bg-accent/15 text-accent"
                    : "border-border-subtle bg-secondary text-text-secondary hover:text-text-primary"
                )}
              >
                {val || "All"}
              </button>
            ))}
          </div>
        </div>
      )}

      {(category === "" || category === "motherboard" || category === "case") && (
        <div className="space-y-2">
          <label className="text-xs font-medium text-text-secondary">Form Factor</label>
          <div className="flex flex-wrap gap-1.5">
            {["", "ATX", "mATX", "ITX"].map((val) => (
              <button
                key={val || "all"}
                type="button"
                onClick={() => setFormFactor(val)}
                className={cn(
                  "rounded-[4px] border px-2.5 py-1 text-xs font-medium transition-colors",
                  formFactor === val
                    ? "border-accent bg-accent/15 text-accent"
                    : "border-border-subtle bg-secondary text-text-secondary hover:text-text-primary"
                )}
              >
                {val || "All"}
              </button>
            ))}
          </div>
        </div>
      )}

      {category === "storage" && (
        <div className="space-y-2">
          <label className="text-xs font-medium text-text-secondary">Storage Type</label>
          <select
            value={storageType}
            onChange={(e) => setStorageType(e.target.value)}
            className="w-full rounded-[6px] border border-border-subtle bg-secondary px-3 py-2 text-sm text-text-primary"
          >
            <option value="">All Types</option>
            <option value="NVMe M.2">NVMe M.2</option>
            <option value="SATA SSD">SATA SSD</option>
            <option value="HDD">HDD</option>
            <option value="External USB">External USB</option>
          </select>
        </div>
      )}

      {category === "psu" && (
        <div className="space-y-2">
          <label className="text-xs font-medium text-text-secondary">Efficiency Rating</label>
          <select
            value={efficiency}
            onChange={(e) => setEfficiency(e.target.value)}
            className="w-full rounded-[6px] border border-border-subtle bg-secondary px-3 py-2 text-sm text-text-primary"
          >
            <option value="">Any Efficiency</option>
            <option value="80+ Bronze">80+ Bronze</option>
            <option value="80+ Gold">80+ Gold</option>
            <option value="80+ Platinum">80+ Platinum</option>
          </select>
        </div>
      )}

      {category === "monitor" && (
        <div className="space-y-2">
          <label className="text-xs font-medium text-text-secondary">Resolution</label>
          <select
            value={resolution}
            onChange={(e) => setResolution(e.target.value)}
            className="w-full rounded-[6px] border border-border-subtle bg-secondary px-3 py-2 text-sm text-text-primary"
          >
            <option value="">Any Resolution</option>
            <option value="1080p">1080p</option>
            <option value="1440p">1440p</option>
            <option value="4K">4K</option>
          </select>
        </div>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {mode === "picker" && (
            <Link
              href={effectiveBuildId ? `/builder?buildId=${encodeURIComponent(effectiveBuildId)}` : "/builder"}
              className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:text-accent-hover"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to PC Builder
            </Link>
          )}
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-text-primary">
            {mode === "picker" ? `Choose ${activeCategoryLabel}` : activeCategoryLabel}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            {mode === "picker"
              ? "Compatible parts appear first. Incompatible and unverified items stay visible with exact reasons."
              : "Compare sample hardware specifications and multi-seller INR offers."}
          </p>
        </div>

        <div className="text-xs text-text-secondary tabular-nums">
          {loading ? "Loading..." : `${products.length} item${products.length === 1 ? "" : "s"}`}
        </div>
      </div>

      {/* Top Toolbar */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brand, model, or SKU..."
            className="w-full rounded-[6px] border border-border-subtle bg-surface-1 py-2 pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted caret-accent focus:border-accent focus:outline-none"
          />
        </div>

        <select
          aria-label="Sort products"
          value={sort}
          onChange={(e) =>
            setSort(
              e.target.value as
                | "compatibility_price"
                | "price_asc"
                | "price_desc"
                | "popular"
                | "newest"
            )
          }
          className="rounded-[6px] border border-border-subtle bg-surface-1 px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none"
        >
          {mode === "picker" && (
            <option value="compatibility_price">Compatibility + Price</option>
          )}
          <option value="popular">Popular</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="newest">Newest</option>
        </select>

        <button
          type="button"
          onClick={() => setMobileFiltersOpen(true)}
          className="inline-flex lg:hidden items-center gap-1.5 rounded-[6px] border border-border-strong bg-surface-1 px-3 py-2 text-sm font-medium text-text-primary"
        >
          <Filter className="h-4 w-4 text-accent" />
          Filters
        </button>
      </div>

      {/* Main Split Grid */}
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block h-fit rounded-[12px] border border-border-subtle bg-surface-1 p-5 sticky top-20">
          {filtersPanel}
        </aside>

        {/* Product Grid */}
        <div>
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-80 rounded-[12px] border border-border-subtle bg-surface-1 animate-pulse"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-[12px] border border-border-subtle bg-surface-1 p-10 text-center">
              <p className="text-base font-medium text-text-primary">No matching components</p>
              <p className="mt-1 text-sm text-text-secondary">
                Try clearing a filter or broadening your search term.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-[6px] bg-accent px-4 py-2 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  mode={mode}
                  onPrimaryAction={handlePrimaryAction}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Slide-Over Filter Sheet */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/70 lg:hidden"
          onClick={() => setMobileFiltersOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="h-full w-full max-w-xs border-l border-border-subtle bg-surface-1 p-5 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-base font-semibold text-text-primary">Filter parts</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="rounded-[6px] border border-border-subtle p-1.5 text-text-secondary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {filtersPanel}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full rounded-[6px] bg-accent py-2.5 text-sm font-semibold text-accent-ink"
            >
              Show {products.length} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
