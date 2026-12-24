import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getProductBySlugOrId } from "@/lib/db";
import { CATEGORY_META } from "@/types";
import { formatINRFromPaise } from "@/lib/format";
import { ProductDetailActions } from "@/components/catalogue/ProductDetailActions";

export const dynamic = "force-dynamic";

const SPEC_LABELS: Record<string, string> = {
  socket: "Socket",
  cores: "Cores",
  threads: "Threads",
  boostClockGhz: "Boost Clock (GHz)",
  tdpWatts: "TDP (W)",
  integratedGraphics: "Integrated Graphics",
  formFactor: "Form Factor",
  memoryType: "Memory Type",
  memorySlots: "DIMM Slots",
  maxMemoryGb: "Max Memory (GB)",
  m2Slots: "M.2 Slots",
  wifi: "Built-in Wi-Fi",
  chipset: "Chipset",
  coolerType: "Cooler Type",
  heightMm: "Height (mm)",
  radiatorMm: "Radiator (mm)",
  supportedSockets: "Supported Sockets",
  capacityGb: "Capacity (GB)",
  modules: "Modules",
  speedMhz: "Speed (MT/s)",
  casLatency: "CAS Latency",
  vramGb: "VRAM (GB)",
  lengthMm: "Card Length (mm)",
  recommendedPsuWatts: "Recommended PSU (W)",
  gpuSeries: "Series",
  storageType: "Type",
  interface: "Interface",
  capacityLabel: "Capacity",
  readSpeedMb: "Seq. Read (MB/s)",
  internal: "Internal Drive",
  wattage: "Wattage (W)",
  efficiency: "Efficiency",
  modularity: "Modularity",
  supportedFormFactors: "Supported Boards",
  maxGpuLengthMm: "Max GPU Length (mm)",
  maxCoolerHeightMm: "Max Cooler Height (mm)",
  maxRadiatorMm: "Max Radiator (mm)",
  sizeInches: "Screen Size (\")",
  resolution: "Resolution",
  refreshRateHz: "Refresh Rate (Hz)",
  panelType: "Panel Type",
  peripheralType: "Device Type",
  connectivity: "Connectivity",
};

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlugOrId(slug);
  if (!product) notFound();

  const specEntries = Object.entries(product.specs).filter(
    ([, val]) => val !== undefined && val !== null
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
      <Link
        href={`/components?category=${product.category}`}
        className="mb-5 inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-accent"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to {CATEGORY_META[product.category].label}
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Image & Specs */}
        <div className="lg:col-span-5 space-y-5">
          <div className="overflow-hidden rounded-[12px] border border-border-subtle bg-secondary">
            <img
              src={product.imageUrl}
              alt={`${product.brand} ${product.name}`}
              className="aspect-[7/5] w-full object-cover"
            />
          </div>

          <div className="rounded-[12px] border border-border-subtle bg-surface-1 overflow-hidden">
            <div className="border-b border-border-subtle bg-secondary px-4 py-3 text-sm font-semibold text-text-primary">
              Structured Specifications
            </div>
            <dl className="divide-y divide-border-subtle text-sm">
              <div className="flex justify-between gap-4 px-4 py-2.5">
                <dt className="text-text-secondary">SKU</dt>
                <dd className="font-mono text-xs text-text-primary">{product.sku}</dd>
              </div>
              {specEntries.map(([key, val]) => (
                <div key={key} className="flex justify-between gap-4 px-4 py-2.5">
                  <dt className="text-text-secondary">{SPEC_LABELS[key] ?? key}</dt>
                  <dd className="font-mono text-xs text-text-primary text-right">
                    {Array.isArray(val)
                      ? val.join(", ")
                      : typeof val === "boolean"
                        ? val
                          ? "Yes"
                          : "No"
                        : String(val)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Info & Seller Offers */}
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
              <span className="rounded-[4px] border border-border-subtle bg-surface-1 px-2 py-0.5 font-mono">
                {CATEGORY_META[product.category].shortLabel}
              </span>
              <span>{product.brand}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-text-primary">
              {product.brand} {product.name}
            </h1>
            <p className="max-w-[60ch] text-sm sm:text-base text-text-secondary leading-relaxed">
              {product.description}
            </p>
          </div>

          {product.lowestOffer && (
            <div className="rounded-[10px] border border-border-subtle bg-secondary p-4">
              <div className="text-xs text-text-secondary">Lowest in-stock sample offer</div>
              <div className="mt-0.5 text-3xl font-semibold text-text-primary tabular-nums">
                {formatINRFromPaise(product.lowestOffer.pricePaise)}
              </div>
              <div className="mt-1 text-xs text-text-muted">
                Sold by {product.lowestOffer.seller.name} · Est. {product.lowestOffer.deliveryDays} days delivery
              </div>
            </div>
          )}

          <ProductDetailActions product={product} />
        </div>
      </div>
    </div>
  );
}
