import Link from "next/link";
import {
  ArrowRight,
  Box,
  Cpu,
  HardDrive,
  Keyboard,
  Layers,
  MemoryStick,
  Monitor,
  PlugZap,
  Sparkles,
  Tv,
  Wind,
  Wrench,
  Zap,
} from "lucide-react";
import { getBuildById, queryBuilds } from "@/lib/db";
import { CATEGORY_META, CATEGORY_ORDER, type ComponentCategory } from "@/types";
import { formatINRFromPaise, formatWattage } from "@/lib/format";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { BuildCard } from "@/components/builds/BuildCard";
import ParticleRays from "@/components/home/ParticleRays";
import FluxLines from "@/components/home/FluxLines";

export const dynamic = "force-dynamic";

const CAT_ICON: Record<ComponentCategory, React.ComponentType<{ className?: string }>> = {
  cpu: Cpu,
  motherboard: Layers,
  cooler: Wind,
  ram: MemoryStick,
  gpu: Tv,
  storage: HardDrive,
  psu: PlugZap,
  case: Box,
  monitor: Monitor,
  peripheral: Keyboard,
};

export default async function HomePage() {
  const [heroBuild, ideaBuildsAll, customRigsAll, prebuiltsAll] =
    await Promise.all([
      getBuildById("bld-idea-1440p"),
      queryBuilds({ type: "ideas" }),
      queryBuilds({ type: "custom" }),
      queryBuilds({ type: "prebuilt" }),
    ]);
  const ideaBuilds = ideaBuildsAll.slice(0, 3);
  const customRigs = customRigsAll.slice(0, 2);
  const prebuilts = prebuiltsAll.slice(0, 2);

  return (
    <div>
      {/* Full-bleed Hero Background with ParticleRays */}
      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[620px]"
        >
          <ParticleRays
            color="#ff4d3d"
            particleColor="#ff9270"
            angle={0}
            spread={1.25}
            particleCount={18000}
            sparkle={1.3}
            rippleStrength={1.25}
            intro={true}
            intensity={0.7}
            length={1.15}
            rayCount={17}
            particleSize={0.85}
            speed={1.1}
            hoverRadius={0.19}
          />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-canvas to-transparent" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6">
          {/* Split Hero with 3D PC Showcase Banner + Live Build Preview */}
          <section className="py-10 sm:py-16 space-y-6">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5 space-y-6">
                <h1
                  className="font-semibold tracking-[-0.03em] leading-[1.06] text-text-primary"
                  style={{ fontSize: "clamp(2.25rem, 1.5rem + 2.4vw, 3.5rem)" }}
                >
                  Build a PC you know will fit, power, and run.
                </h1>
                <p className="max-w-[52ch] text-base sm:text-lg leading-relaxed text-text-secondary">
                  Pick parts with deterministic compatibility checks, compare multi-seller INR offers, clone curated builds, and track your order from parts check to delivery.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/builder"
                    className="inline-flex items-center gap-2 rounded-[6px] bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink hover:bg-accent-hover transition-colors"
                  >
                    Start Building
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/builds"
                    className="inline-flex items-center gap-2 rounded-[6px] border border-border-strong bg-surface-1/90 px-5 py-2.5 text-sm font-medium text-text-primary hover:bg-surface-2 transition-colors backdrop-blur-sm"
                  >
                    Explore Build Ideas
                  </Link>
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs text-text-secondary">
                  <span>56 sample parts · 10 categories</span>
                  <span>Deterministic rules engine</span>
                  <span>Starts clean · No sign-up</span>
                </div>
              </div>

              {/* 3D Studio Workstation Hero Banner */}
              <div className="lg:col-span-7">
                <div className="group relative overflow-hidden rounded-[16px] border border-border-subtle bg-secondary/90">
                  <img
                    src="/images/hero-workstation.jpg"
                    alt="Minimal dual-radiator workstation PC build on dark slate desk with subtle teal lighting"
                    className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-canvas/90 via-canvas/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-6">
                    <div className="space-y-1">
                      <div className="text-base sm:text-lg font-semibold text-text-primary">
                        Custom-Engineered Builds
                      </div>
                      <div className="text-xs sm:text-sm text-text-secondary">
                        Real-time socket, DDR, clearance, and PSU headroom verification.
                      </div>
                    </div>
                    <Link
                      href="/builder"
                      className="inline-flex items-center gap-1.5 rounded-[6px] border border-accent/50 bg-canvas/85 px-3.5 py-2 text-xs font-semibold text-accent backdrop-blur-sm hover:bg-accent hover:text-accent-ink transition-colors"
                    >
                      Configure Now <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Secondary Visual Banner Row: SFF 3D Render + Live Build Preview */}
            <div className="grid gap-6 lg:grid-cols-12">
              <Link
                href="/custom-pcs"
                className="group relative lg:col-span-5 overflow-hidden rounded-[16px] border border-border-subtle bg-secondary flex flex-col"
              >
                <img
                  src="/images/hero-sff.jpg"
                  alt="Compact matte-charcoal small-form-factor mesh PC cube with periwinkle rim lighting"
                  className="aspect-[4/3] lg:aspect-auto lg:h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-canvas/92 via-canvas/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
                  <div>
                    <div className="text-base font-semibold text-text-primary">
                      Compact &amp; Custom Rigs
                    </div>
                    <div className="mt-0.5 text-xs text-text-secondary">
                      Hand-picked SFF, ATX, and silent studio builds.
                    </div>
                  </div>
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-border-strong bg-canvas/80 text-accent-secondary group-hover:border-accent-secondary transition-colors">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>

              {/* Live Build Preview Panel */}
              {heroBuild && (
                <div className="lg:col-span-7 rounded-[16px] border border-border-subtle bg-surface-1/95 overflow-hidden flex flex-col backdrop-blur-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-secondary px-5 py-3.5">
                    <div>
                      <div className="text-sm font-semibold text-text-primary">{heroBuild.name}</div>
                      <div className="text-xs text-text-secondary">{heroBuild.purpose} · Featured curated idea</div>
                    </div>
                    <StatusBadge status={heroBuild.compatibility.overallStatus} />
                  </div>

                  <div className="divide-y divide-border-subtle flex-1">
                    {heroBuild.items.slice(0, 5).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm"
                      >
                        <div className="min-w-0 flex items-center gap-3">
                          <span className="w-20 shrink-0 font-mono text-[0.72rem] uppercase text-text-muted">
                            {CATEGORY_META[item.category].shortLabel}
                          </span>
                          <span className="truncate text-text-primary">
                            {item.product.brand} {item.product.name}
                          </span>
                        </div>
                        <span className="shrink-0 font-medium text-text-primary tabular-nums">
                          {formatINRFromPaise(item.lineTotalPaise)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle bg-secondary px-5 py-3.5">
                    <div className="flex items-center gap-5">
                      <div>
                        <div className="text-xs text-text-secondary">Estimated Total</div>
                        <div className="text-xl font-semibold text-text-primary tabular-nums">
                          {formatINRFromPaise(heroBuild.pricing.subtotalPaise)}
                        </div>
                      </div>
                      <div className="h-8 w-px bg-border-subtle" aria-hidden="true" />
                      <div>
                        <div className="text-xs text-text-secondary">Est. Wattage</div>
                        <div className="inline-flex items-center gap-1 font-mono text-sm font-medium text-accent-secondary tabular-nums">
                          <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                          {formatWattage(heroBuild.compatibility.estimatedWattage)}
                        </div>
                      </div>
                    </div>

                    <Link
                      href={`/builds/${heroBuild.id}`}
                      className="inline-flex items-center gap-1.5 rounded-[6px] border border-accent/40 bg-accent/10 px-3.5 py-2 text-xs font-medium text-accent hover:bg-accent/20 transition-colors"
                    >
                      Open &amp; Clone
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Lower Sections with FluxLines Background from "Browse by component" downward */}
      <div className="relative overflow-hidden border-t border-border-subtle">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[600px]"
        >
          <FluxLines
            colors={["#ffffff", "#ffffff", "#ffffff"]}
            glow={2}
            rimWidth={0.2}
            lineWidth={1}
            flowDirection="down"
            mouseInteraction
            clickSwirl={false}
            speed={0.5}
            scale={1.35}
            turbulence={1}
            fluidity={0.1}
            sharpness={3.5}
            shimmer={1.5}
            mouseStrength={1}
            mouseRadius={0.35}
            intro
            lightMode={false}
            opacity={0.32}
          />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-canvas to-transparent" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6">
          {/* Browse Components Strip */}
          <section className="py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2
              className="font-semibold tracking-[-0.025em] text-text-primary"
              style={{ fontSize: "clamp(1.5rem, 1.2rem + 1vw, 2.1rem)" }}
            >
              Browse by component
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Filter by socket, memory generation, form factor, wattage, and multi-seller INR prices.
            </p>
          </div>
          <Link
            href="/components"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover"
          >
            All components <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {CATEGORY_ORDER.map((cat) => {
            const Icon = CAT_ICON[cat];
            return (
              <Link
                key={cat}
                href={`/components?category=${cat}`}
                className="group flex flex-col gap-2.5 rounded-[10px] border border-border-subtle bg-surface-1 p-4 hover:border-border-strong hover:bg-surface-2 transition-colors"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-border-subtle bg-secondary text-accent group-hover:border-accent/40">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <div className="text-sm font-medium text-text-primary">
                    {CATEGORY_META[cat].shortLabel}
                  </div>
                  <div className="mt-0.5 text-xs text-text-muted">View &amp; filter</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Build with Ideas */}
      <section className="py-12 border-t border-border-subtle">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2
              className="flex items-center gap-2 font-semibold tracking-[-0.025em] text-text-primary"
              style={{ fontSize: "clamp(1.5rem, 1.2rem + 1vw, 2.1rem)" }}
            >
              <Sparkles className="h-5 w-5 text-accent" aria-hidden="true" />
              Build with ideas
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Start from a verified curated or community configuration and clone it non-destructively.
            </p>
          </div>
          <Link
            href="/builds"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover"
          >
            All build ideas <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {ideaBuilds.map((b) => (
            <BuildCard key={b.id} build={b} />
          ))}
        </div>
      </section>

      {/* Custom-Built & Ready-Made PCs */}
      <section className="py-12 border-t border-border-subtle grid gap-10 lg:grid-cols-2">
        <div>
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-[-0.02em] text-text-primary">
                <Wrench className="h-5 w-5 text-accent-secondary" aria-hidden="true" />
                Custom-built PCs
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                Complete rigs assembled by sample independent builders.
              </p>
            </div>
            <Link
              href="/custom-pcs"
              className="text-sm font-medium text-accent hover:text-accent-hover shrink-0"
            >
              View all
            </Link>
          </div>
          <div className="grid gap-4">
            {customRigs.map((b) => (
              <BuildCard key={b.id} build={b} compact />
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-[-0.02em] text-text-primary">
                <Box className="h-5 w-5 text-status-warn" aria-hidden="true" />
                Ready-made PCs
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                Everyday, student, office, and workstation desktops.
              </p>
            </div>
            <Link
              href="/prebuilt"
              className="text-sm font-medium text-accent hover:text-accent-hover shrink-0"
            >
              View all
            </Link>
          </div>
          <div className="grid gap-4">
            {prebuilts.map((b) => (
              <BuildCard key={b.id} build={b} compact />
            ))}
          </div>
        </div>
      </section>
        </div>
      </div>
    </div>
  );
}
