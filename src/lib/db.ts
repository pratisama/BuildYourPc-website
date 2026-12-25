import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  evaluateCandidateCompatibility,
  evaluateCompatibility,
  type CompatibilityItemInput,
} from "./compatibility";
import { calculateLineTotalPaise, calculatePricingSummary } from "./pricing";
import { slugify } from "./format";
import {
  CATEGORY_META,
  ORDER_STATUS_META,
  ORDER_STATUS_SEQUENCE,
  type BuildDetailed,
  type BuildItemDetailed,
  type CartItemDetailed,
  type CartResponse,
  type ComponentCategory,
  type Listing,
  type OrderDetailed,
  type OrderEvent,
  type OrderItemSnapshot,
  type OrderStatus,
  type ProductSpecs,
  type ProductWithCompatibility,
  type ProductWithOffers,
  type Seller,
} from "@/types";

let clientInstance: SupabaseClient | null = null;

function uid(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

function getSupabase(): SupabaseClient {
  if (clientInstance) return clientInstance;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY"
    );
  }
  clientInstance = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return clientInstance;
}

function mapSellerRow(r: Record<string, unknown>): Seller {
  return {
    id: String(r.id),
    name: String(r.name),
    slug: String(r.slug),
    city: String(r.city),
    rating: Number(r.rating),
    fulfillmentLabel: String(r.fulfillment_label),
    isSample: Boolean(r.is_sample),
  };
}

function mapListingRow(
  r: Record<string, unknown>,
  sellerMap: Map<string, Seller>
): Listing {
  const seller = sellerMap.get(String(r.seller_id)) ?? {
    id: String(r.seller_id),
    name: "Sample Seller",
    slug: "sample-seller",
    city: "India",
    rating: 4.7,
    fulfillmentLabel: "3–5 days (Sample)",
    isSample: true,
  };
  return {
    id: String(r.id),
    productId: String(r.product_id),
    sellerId: String(r.seller_id),
    pricePaise: Number(r.price_paise),
    stock: Number(r.stock),
    condition: String(r.condition) === "Open Box" ? "Open Box" : "New",
    deliveryDays: Number(r.delivery_days),
    inStock: Boolean(r.in_stock),
    seller,
  };
}

function mapProductRow(
  r: Record<string, unknown>,
  offers: Listing[]
): ProductWithOffers {
  const sortedOffers = [...offers].sort((a, b) => {
    if (a.inStock !== b.inStock) return a.inStock ? -1 : 1;
    return a.pricePaise - b.pricePaise;
  });
  const inStockOffers = sortedOffers.filter((o) => o.inStock);
  const lowestOffer = inStockOffers[0] ?? sortedOffers[0] ?? null;
  const rawSpecs = r.specs_json;
  const specs: ProductSpecs =
    typeof rawSpecs === "string"
      ? (JSON.parse(rawSpecs) as ProductSpecs)
      : ((rawSpecs as ProductSpecs) ?? {});

  return {
    id: String(r.id),
    slug: String(r.slug),
    category: String(r.category) as ComponentCategory,
    brand: String(r.brand),
    name: String(r.name),
    sku: String(r.sku),
    imageUrl: String(r.image_url),
    description: String(r.description),
    specs,
    popularScore: Number(r.popular_score),
    createdAt: String(r.created_at),
    offers: sortedOffers,
    lowestOffer,
    inStockOfferCount: inStockOffers.length,
  };
}

let sellerCache: { data: Map<string, Seller>; expiresAt: number } | null = null;
const SELLER_CACHE_TTL_MS = 60_000;

async function fetchSellerMap(): Promise<Map<string, Seller>> {
  const now = Date.now();
  if (sellerCache && sellerCache.expiresAt > now) {
    return sellerCache.data;
  }
  const sb = getSupabase();
  const { data } = await sb.from("sellers").select("*");
  const map = new Map<string, Seller>();
  for (const r of (data ?? []) as Array<Record<string, unknown>>) {
    const s = mapSellerRow(r);
    map.set(s.id, s);
  }
  sellerCache = { data: map, expiresAt: now + SELLER_CACHE_TTL_MS };
  return map;
}

async function hydrateProductsByIds(
  productIds: string[],
  existingSellerMap?: Map<string, Seller>
): Promise<Map<string, ProductWithOffers>> {
  const uniqueIds = Array.from(new Set(productIds.filter(Boolean)));
  const result = new Map<string, ProductWithOffers>();
  if (uniqueIds.length === 0) return result;

  const sb = getSupabase();
  const [{ data: prodRows }, { data: listingRows }, sellerMap] = await Promise.all([
    sb.from("products").select("*").in("id", uniqueIds),
    sb.from("listings").select("*").in("product_id", uniqueIds),
    existingSellerMap ? Promise.resolve(existingSellerMap) : fetchSellerMap(),
  ]);

  const offersByProduct = new Map<string, Listing[]>();
  for (const lr of (listingRows ?? []) as Array<Record<string, unknown>>) {
    const l = mapListingRow(lr, sellerMap);
    const arr = offersByProduct.get(l.productId) ?? [];
    arr.push(l);
    offersByProduct.set(l.productId, arr);
  }

  for (const r of (prodRows ?? []) as Array<Record<string, unknown>>) {
    const p = mapProductRow(r, offersByProduct.get(String(r.id)) ?? []);
    result.set(p.id, p);
  }
  return result;
}

// ===== Products API =====

export interface ProductQueryParams {
  category?: ComponentCategory;
  search?: string;
  brand?: string;
  socket?: string;
  memoryType?: string;
  formFactor?: string;
  storageType?: string;
  efficiency?: string;
  resolution?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  compatibleOnly?: boolean;
  sort?: "compatibility_price" | "price_asc" | "price_desc" | "popular" | "newest";
  buildId?: string;
}

export async function queryProducts(
  params: ProductQueryParams = {}
): Promise<ProductWithCompatibility[]> {
  const sb = getSupabase();
  let query = sb.from("products").select("*");

  if (params.category) {
    query = query.eq("category", params.category);
  }
  if (params.brand) {
    query = query.ilike("brand", params.brand);
  }

  const [{ data: prodRows }, { data: listingRows }, sellerMap] = await Promise.all([
    query,
    sb.from("listings").select("*"),
    fetchSellerMap(),
  ]);

  const offersByProduct = new Map<string, Listing[]>();
  for (const lr of (listingRows ?? []) as Array<Record<string, unknown>>) {
    const l = mapListingRow(lr, sellerMap);
    const arr = offersByProduct.get(l.productId) ?? [];
    arr.push(l);
    offersByProduct.set(l.productId, arr);
  }

  let items: ProductWithCompatibility[] = (
    (prodRows ?? []) as Array<Record<string, unknown>>
  ).map((r) => mapProductRow(r, offersByProduct.get(String(r.id)) ?? []));

  if (params.search && params.search.trim()) {
    const q = params.search.trim().toLowerCase();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }
  if (params.socket) {
    items = items.filter((p) => p.specs.socket === params.socket);
  }
  if (params.memoryType) {
    items = items.filter((p) => p.specs.memoryType === params.memoryType);
  }
  if (params.formFactor) {
    items = items.filter(
      (p) =>
        p.specs.formFactor === params.formFactor ||
        (Array.isArray(p.specs.supportedFormFactors) &&
          p.specs.supportedFormFactors.includes(
            params.formFactor as "ATX" | "mATX" | "ITX"
          ))
    );
  }
  if (params.storageType) {
    items = items.filter((p) => p.specs.storageType === params.storageType);
  }
  if (params.efficiency) {
    items = items.filter((p) => p.specs.efficiency === params.efficiency);
  }
  if (params.resolution) {
    items = items.filter((p) => p.specs.resolution === params.resolution);
  }
  if (params.minPrice !== undefined) {
    items = items.filter(
      (p) => (p.lowestOffer?.pricePaise ?? 0) >= params.minPrice! * 100
    );
  }
  if (params.maxPrice !== undefined) {
    items = items.filter(
      (p) => (p.lowestOffer?.pricePaise ?? Infinity) <= params.maxPrice! * 100
    );
  }
  if (params.inStockOnly) {
    items = items.filter((p) => p.inStockOfferCount > 0);
  }

  if (params.buildId) {
    const build = await getBuildById(params.buildId);
    if (build) {
      const existingInputs: CompatibilityItemInput[] = build.items.map((bi) => ({
        category: bi.category,
        name: bi.product.name,
        brand: bi.product.brand,
        specs: bi.product.specs,
        quantity: bi.quantity,
      }));
      items = items.map((p) => ({
        ...p,
        compatibility: evaluateCandidateCompatibility(existingInputs, {
          category: p.category,
          name: p.name,
          brand: p.brand,
          specs: p.specs,
          quantity: 1,
        }),
      }));
    }
  }

  if (params.compatibleOnly) {
    items = items.filter(
      (p) => !p.compatibility || p.compatibility.status === "compatible"
    );
  }

  const sort = params.sort ?? (params.buildId ? "compatibility_price" : "popular");
  const statusRank = { compatible: 0, unknown: 1, incompatible: 2 };

  items.sort((a, b) => {
    const priceA = a.lowestOffer?.pricePaise ?? Number.MAX_SAFE_INTEGER;
    const priceB = b.lowestOffer?.pricePaise ?? Number.MAX_SAFE_INTEGER;
    if (sort === "compatibility_price") {
      const rA = a.compatibility ? statusRank[a.compatibility.status] : 0;
      const rB = b.compatibility ? statusRank[b.compatibility.status] : 0;
      if (rA !== rB) return rA - rB;
      return priceA - priceB;
    }
    if (sort === "price_asc") return priceA - priceB;
    if (sort === "price_desc") return priceB - priceA;
    if (sort === "newest") return b.createdAt.localeCompare(a.createdAt);
    return b.popularScore - a.popularScore;
  });

  return items;
}

export async function getProductBySlugOrId(
  slugOrId: string
): Promise<ProductWithOffers | null> {
  const sb = getSupabase();
  const { data: prod } = await sb
    .from("products")
    .select("*")
    .or(`slug.eq.${slugOrId},id.eq.${slugOrId}`)
    .limit(1)
    .maybeSingle();

  if (!prod) return null;

  const [{ data: listingRows }, sellerMap] = await Promise.all([
    sb.from("listings").select("*").eq("product_id", String(prod.id)),
    fetchSellerMap(),
  ]);

  const offers = ((listingRows ?? []) as Array<Record<string, unknown>>).map((lr) =>
    mapListingRow(lr, sellerMap)
  );
  return mapProductRow(prod as Record<string, unknown>, offers);
}

export async function getCategoryBrands(
  category?: ComponentCategory
): Promise<string[]> {
  const sb = getSupabase();
  let query = sb.from("products").select("brand");
  if (category) query = query.eq("category", category);
  const { data } = await query;
  const set = new Set<string>();
  for (const r of (data ?? []) as Array<{ brand: string }>) {
    set.add(r.brand);
  }
  return Array.from(set).sort();
}

// ===== Builds API =====

export function createEmptyDraftSnapshot(): BuildDetailed {
  const now = new Date().toISOString();
  return {
    id: "bld-active-draft",
    shareSlug: "active-demo-build",
    name: "My Custom Build",
    description:
      "Start picking parts to check compatibility and live INR pricing.",
    purpose: "Custom Build",
    isCurated: false,
    isCommunity: false,
    isCustomRig: false,
    isPrebuilt: false,
    authorName: "Guest Builder",
    badgeLabel: null,
    imageUrl: null,
    clonedFromId: null,
    createdAt: now,
    updatedAt: now,
    items: [],
    pricing: calculatePricingSummary([]),
    compatibility: evaluateCompatibility([]),
  };
}

export async function getOrCreateDraftBuild(
  idOrSlug: string
): Promise<BuildDetailed> {
  const existing = await getBuildById(idOrSlug);
  if (existing) return existing;
  const sb = getSupabase();
  if (idOrSlug === "bld-active-draft") {
    const now = new Date().toISOString();
    await sb.from("builds").upsert(
      {
        id: "bld-active-draft",
        share_slug: "active-demo-build",
        name: "My Custom Build",
        description: "Work-in-progress custom PC configuration.",
        purpose: "Custom Build",
        is_curated: false,
        is_community: false,
        is_custom_rig: false,
        is_prebuilt: false,
        author_name: "Guest Builder",
        created_at: now,
        updated_at: now,
      },
      { onConflict: "id" }
    );
    return (await getBuildById("bld-active-draft"))!;
  }
  return createBuild({ name: "My Custom Build" });
}

function assembleBuild(
  bRow: Record<string, unknown>,
  biRows: Array<Record<string, unknown>>,
  productMap: Map<string, ProductWithOffers>
): BuildDetailed {
  const buildId = String(bRow.id);
  const items: BuildItemDetailed[] = [];
  for (const bi of biRows) {
    const product = productMap.get(String(bi.product_id));
    if (!product) continue;
    const selectedOffer =
      product.offers.find((o) => o.id === String(bi.listing_id)) ??
      product.lowestOffer;
    if (!selectedOffer) continue;
    const quantity = Math.max(1, Number(bi.quantity));
    items.push({
      id: String(bi.id),
      buildId,
      category: String(bi.category) as ComponentCategory,
      productId: product.id,
      listingId: selectedOffer.id,
      quantity,
      product,
      selectedOffer,
      lineTotalPaise: calculateLineTotalPaise(selectedOffer.pricePaise, quantity),
    });
  }

  const pricing = calculatePricingSummary(items.map((i) => i.lineTotalPaise));
  const compatibility = evaluateCompatibility(
    items.map((i) => ({
      category: i.category,
      name: i.product.name,
      brand: i.product.brand,
      specs: i.product.specs,
      quantity: i.quantity,
    }))
  );

  return {
    id: buildId,
    shareSlug: String(bRow.share_slug),
    name: String(bRow.name),
    description: String(bRow.description),
    purpose: String(bRow.purpose),
    isCurated: Boolean(bRow.is_curated),
    isCommunity: Boolean(bRow.is_community),
    isCustomRig: Boolean(bRow.is_custom_rig),
    isPrebuilt: Boolean(bRow.is_prebuilt),
    authorName: String(bRow.author_name),
    badgeLabel: bRow.badge_label ? String(bRow.badge_label) : null,
    imageUrl: bRow.image_url ? String(bRow.image_url) : null,
    clonedFromId: bRow.cloned_from_id ? String(bRow.cloned_from_id) : null,
    createdAt: String(bRow.created_at),
    updatedAt: String(bRow.updated_at),
    items,
    pricing,
    compatibility,
  };
}

async function hydrateBuildsFromRows(
  bRows: Array<Record<string, unknown>>
): Promise<BuildDetailed[]> {
  if (bRows.length === 0) return [];
  const sb = getSupabase();
  const buildIds = bRows.map((r) => String(r.id));

  const { data: allBiRows } = await sb
    .from("build_items")
    .select("*")
    .in("build_id", buildIds);

  const biList = (allBiRows ?? []) as Array<Record<string, unknown>>;
  const productIds = biList.map((bi) => String(bi.product_id));
  const productMap = await hydrateProductsByIds(productIds);

  const biByBuild = new Map<string, Array<Record<string, unknown>>>();
  for (const bi of biList) {
    const bid = String(bi.build_id);
    const arr = biByBuild.get(bid) ?? [];
    arr.push(bi);
    biByBuild.set(bid, arr);
  }

  return bRows.map((bRow) =>
    assembleBuild(bRow, biByBuild.get(String(bRow.id)) ?? [], productMap)
  );
}

export async function getBuildById(
  idOrSlug: string
): Promise<BuildDetailed | null> {
  const sb = getSupabase();
  const { data: bRow } = await sb
    .from("builds")
    .select("*")
    .or(`id.eq.${idOrSlug},share_slug.eq.${idOrSlug}`)
    .limit(1)
    .maybeSingle();

  if (!bRow) return null;
  const [hydrated] = await hydrateBuildsFromRows([
    bRow as Record<string, unknown>,
  ]);
  return hydrated ?? null;
}

export async function queryBuilds(
  filter: {
    type?:
      | "curated"
      | "community"
      | "ideas"
      | "custom"
      | "prebuilt"
      | "saved"
      | "all";
    search?: string;
    limit?: number;
  } = {}
): Promise<BuildDetailed[]> {
  const sb = getSupabase();
  let query = sb
    .from("builds")
    .select("*")
    .order("updated_at", { ascending: false });

  if (filter.type === "curated") query = query.eq("is_curated", true);
  else if (filter.type === "community") query = query.eq("is_community", true);
  else if (filter.type === "ideas")
    query = query.or("is_curated.eq.true,is_community.eq.true");
  else if (filter.type === "custom") query = query.eq("is_custom_rig", true);
  else if (filter.type === "prebuilt") query = query.eq("is_prebuilt", true);
  else if (filter.type === "saved") {
    query = query
      .eq("is_curated", false)
      .eq("is_community", false)
      .eq("is_custom_rig", false)
      .eq("is_prebuilt", false);
  }

  if (filter.limit && (!filter.search || !filter.search.trim())) {
    query = query.limit(filter.limit);
  }

  const { data: rows } = await query;
  let filtered = (rows ?? []) as Array<Record<string, unknown>>;

  if (filter.search && filter.search.trim()) {
    const q = filter.search.trim().toLowerCase();
    filtered = filtered.filter(
      (r) =>
        String(r.name ?? "").toLowerCase().includes(q) ||
        String(r.purpose ?? "").toLowerCase().includes(q) ||
        String(r.description ?? "").toLowerCase().includes(q)
    );
    if (filter.limit) {
      filtered = filtered.slice(0, filter.limit);
    }
  }

  return hydrateBuildsFromRows(filtered);
}

export async function createBuild(input: {
  name: string;
  description?: string;
  purpose?: string;
  authorName?: string;
}): Promise<BuildDetailed> {
  const sb = getSupabase();
  const id = uid("bld");
  const now = new Date().toISOString();
  const shareSlug = `${slugify(input.name) || "custom-build"}-${crypto.randomBytes(2).toString("hex")}`;

  await sb.from("builds").insert({
    id,
    share_slug: shareSlug,
    name: input.name.trim(),
    description:
      input.description?.trim() ?? "Custom PC build created in BuildYourPC.",
    purpose: input.purpose?.trim() ?? "Custom Build",
    is_curated: false,
    is_community: false,
    is_custom_rig: false,
    is_prebuilt: false,
    author_name: input.authorName?.trim() ?? "Guest Builder",
    created_at: now,
    updated_at: now,
  });

  return (await getBuildById(id))!;
}

export async function updateBuildMeta(
  buildId: string,
  meta: { name?: string; description?: string; purpose?: string }
): Promise<BuildDetailed | null> {
  const sb = getSupabase();
  const existing = await getBuildById(buildId);
  if (!existing) return null;
  const now = new Date().toISOString();
  await sb
    .from("builds")
    .update({
      name: meta.name?.trim() || existing.name,
      description: meta.description?.trim() ?? existing.description,
      purpose: meta.purpose?.trim() || existing.purpose,
      updated_at: now,
    })
    .eq("id", existing.id);

  return getBuildById(existing.id);
}

export async function setBuildItem(input: {
  buildId: string;
  productId: string;
  listingId?: string;
  quantity?: number;
  replaceExisting?: boolean;
}): Promise<BuildDetailed | null> {
  const sb = getSupabase();
  const build = await getBuildById(input.buildId);
  if (!build) return null;
  const product = await getProductBySlugOrId(input.productId);
  if (!product) return null;

  const chosenOffer = input.listingId
    ? product.offers.find((o) => o.id === input.listingId)
    : product.offers.find((o) => o.inStock) ?? product.lowestOffer;
  if (!chosenOffer) return null;

  const allowMultiple = CATEGORY_META[product.category].allowMultiple;
  const qty = Math.max(1, Math.min(8, Math.floor(input.quantity ?? 1)));

  if (!allowMultiple || input.replaceExisting) {
    await sb
      .from("build_items")
      .delete()
      .eq("build_id", build.id)
      .eq("category", product.category);
  } else {
    const { data: same } = await sb
      .from("build_items")
      .select("id")
      .eq("build_id", build.id)
      .eq("product_id", product.id)
      .maybeSingle();
    if (same) {
      await sb
        .from("build_items")
        .update({ listing_id: chosenOffer.id, quantity: qty })
        .eq("id", String(same.id));
      await sb
        .from("builds")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", build.id);
      return getBuildById(build.id);
    }
  }

  await sb.from("build_items").insert({
    id: uid("bi"),
    build_id: build.id,
    category: product.category,
    product_id: product.id,
    listing_id: chosenOffer.id,
    quantity: qty,
  });

  await sb
    .from("builds")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", build.id);
  return getBuildById(build.id);
}

export async function updateBuildItemById(
  buildId: string,
  itemId: string,
  patch: { listingId?: string; quantity?: number }
): Promise<BuildDetailed | null> {
  const sb = getSupabase();
  const { data: item } = await sb
    .from("build_items")
    .select("*")
    .eq("id", itemId)
    .eq("build_id", buildId)
    .maybeSingle();
  if (!item) return null;

  const newListingId = patch.listingId ?? String(item.listing_id);
  const newQty =
    patch.quantity !== undefined
      ? Math.max(1, Math.min(8, Math.floor(patch.quantity)))
      : Number(item.quantity);

  await sb
    .from("build_items")
    .update({ listing_id: newListingId, quantity: newQty })
    .eq("id", itemId);
  await sb
    .from("builds")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", buildId);
  return getBuildById(buildId);
}

export async function removeBuildItem(
  buildId: string,
  itemId: string
): Promise<BuildDetailed | null> {
  const sb = getSupabase();
  await sb
    .from("build_items")
    .delete()
    .eq("id", itemId)
    .eq("build_id", buildId);
  await sb
    .from("builds")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", buildId);
  return getBuildById(buildId);
}

export async function clearBuildItems(
  buildId: string
): Promise<BuildDetailed | null> {
  const sb = getSupabase();
  await sb.from("build_items").delete().eq("build_id", buildId);
  await sb
    .from("builds")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", buildId);
  return getBuildById(buildId);
}

export async function cloneBuild(
  sourceId: string,
  newName?: string
): Promise<BuildDetailed | null> {
  const sb = getSupabase();
  const source = await getBuildById(sourceId);
  if (!source) return null;

  const id = uid("bld");
  const now = new Date().toISOString();
  const name = newName?.trim() || `${source.name} (Copy)`;
  const shareSlug = `${slugify(name)}-${crypto.randomBytes(2).toString("hex")}`;

  await sb.from("builds").insert({
    id,
    share_slug: shareSlug,
    name,
    description: source.description,
    purpose: source.purpose,
    is_curated: false,
    is_community: false,
    is_custom_rig: false,
    is_prebuilt: false,
    author_name: "Guest Builder",
    image_url: source.imageUrl,
    cloned_from_id: source.id,
    created_at: now,
    updated_at: now,
  });

  if (source.items.length > 0) {
    await sb.from("build_items").insert(
      source.items.map((item) => ({
        id: uid("bi"),
        build_id: id,
        category: item.category,
        product_id: item.productId,
        listing_id: item.listingId,
        quantity: item.quantity,
      }))
    );
  }

  return getBuildById(id);
}

// ===== Cart API =====

export async function getCart(): Promise<CartResponse> {
  const sb = getSupabase();
  const { data: rows } = await sb
    .from("cart_items")
    .select("*")
    .order("created_at", { ascending: false });

  const cartRows = (rows ?? []) as Array<Record<string, unknown>>;
  if (cartRows.length === 0) {
    return {
      items: [],
      pricing: calculatePricingSummary([]),
      itemCount: 0,
    };
  }

  const componentProductIds = cartRows
    .filter((r) => String(r.item_type) !== "build" && r.product_id)
    .map((r) => String(r.product_id));
  const buildIds = Array.from(
    new Set(
      cartRows
        .filter((r) => String(r.item_type) === "build" && r.build_id)
        .map((r) => String(r.build_id))
    )
  );

  const [productMap, buildsList] = await Promise.all([
    hydrateProductsByIds(componentProductIds),
    buildIds.length > 0
      ? sb
          .from("builds")
          .select("*")
          .in("id", buildIds)
          .then(({ data }) =>
            hydrateBuildsFromRows((data ?? []) as Array<Record<string, unknown>>)
          )
      : Promise.resolve([] as BuildDetailed[]),
  ]);

  const buildMap = new Map<string, BuildDetailed>(
    buildsList.map((b) => [b.id, b])
  );

  const items: CartItemDetailed[] = [];
  for (const r of cartRows) {
    const id = String(r.id);
    const itemType = String(r.item_type) === "build" ? "build" : "component";
    const quantity = Math.max(1, Number(r.quantity));

    if (itemType === "component" && r.product_id) {
      const product = productMap.get(String(r.product_id));
      if (!product) continue;
      const offer =
        product.offers.find((o) => o.id === String(r.listing_id)) ??
        product.lowestOffer;
      if (!offer) continue;
      items.push({
        id,
        itemType: "component",
        productId: product.id,
        listingId: offer.id,
        buildId: null,
        label: `${product.brand} ${product.name}`,
        quantity,
        unitPricePaise: offer.pricePaise,
        lineTotalPaise: calculateLineTotalPaise(offer.pricePaise, quantity),
        sellerName: offer.seller.name,
        categoryLabel: CATEGORY_META[product.category].shortLabel,
        slug: `/components/${product.slug}`,
        inStock: offer.inStock,
        imageUrl: product.imageUrl,
      });
    } else if (itemType === "build" && r.build_id) {
      const build = buildMap.get(String(r.build_id));
      if (!build) continue;
      items.push({
        id,
        itemType: "build",
        productId: null,
        listingId: null,
        buildId: build.id,
        label: build.name,
        quantity,
        unitPricePaise: build.pricing.subtotalPaise,
        lineTotalPaise: calculateLineTotalPaise(
          build.pricing.subtotalPaise,
          quantity
        ),
        sellerName: "Multi-seller demo bundle",
        categoryLabel: `${build.items.length} parts`,
        slug: `/builds/${build.id}`,
        inStock: true,
        imageUrl: null,
      });
    }
  }

  const pricing = calculatePricingSummary(items.map((i) => i.lineTotalPaise));
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  return { items, pricing, itemCount };
}

export async function addToCart(input: {
  itemType: "component" | "build";
  productId?: string;
  listingId?: string;
  buildId?: string;
  quantity?: number;
}): Promise<CartResponse> {
  const sb = getSupabase();
  const qty = Math.max(1, Math.min(10, Math.floor(input.quantity ?? 1)));
  const now = new Date().toISOString();

  if (input.itemType === "component" && input.productId) {
    const product = await getProductBySlugOrId(input.productId);
    if (!product) return getCart();
    const offer = input.listingId
      ? product.offers.find((o) => o.id === input.listingId)
      : product.offers.find((o) => o.inStock) ?? product.lowestOffer;
    if (!offer) return getCart();

    const { data: existing } = await sb
      .from("cart_items")
      .select("id, quantity")
      .eq("item_type", "component")
      .eq("product_id", product.id)
      .eq("listing_id", offer.id)
      .maybeSingle();

    if (existing) {
      await sb
        .from("cart_items")
        .update({ quantity: Math.min(10, Number(existing.quantity) + qty) })
        .eq("id", String(existing.id));
    } else {
      await sb.from("cart_items").insert({
        id: uid("ci"),
        item_type: "component",
        product_id: product.id,
        listing_id: offer.id,
        build_id: null,
        label: `${product.brand} ${product.name}`,
        quantity: qty,
        created_at: now,
      });
    }
  } else if (input.itemType === "build" && input.buildId) {
    const build = await getBuildById(input.buildId);
    if (!build || build.items.length === 0) return getCart();

    const { data: existing } = await sb
      .from("cart_items")
      .select("id, quantity")
      .eq("item_type", "build")
      .eq("build_id", build.id)
      .maybeSingle();

    if (existing) {
      await sb
        .from("cart_items")
        .update({ quantity: Math.min(10, Number(existing.quantity) + qty) })
        .eq("id", String(existing.id));
    } else {
      await sb.from("cart_items").insert({
        id: uid("ci"),
        item_type: "build",
        product_id: null,
        listing_id: null,
        build_id: build.id,
        label: build.name,
        quantity: qty,
        created_at: now,
      });
    }
  }

  return getCart();
}

export async function updateCartItemQty(
  id: string,
  quantity: number
): Promise<CartResponse> {
  const sb = getSupabase();
  if (quantity <= 0) {
    await sb.from("cart_items").delete().eq("id", id);
  } else {
    await sb
      .from("cart_items")
      .update({ quantity: Math.min(10, Math.floor(quantity)) })
      .eq("id", id);
  }
  return getCart();
}

export async function removeCartItem(id: string): Promise<CartResponse> {
  const sb = getSupabase();
  await sb.from("cart_items").delete().eq("id", id);
  return getCart();
}

export async function clearCart(): Promise<CartResponse> {
  const sb = getSupabase();
  await sb.from("cart_items").delete().neq("id", "");
  return getCart();
}

// ===== Orders & Tracking API =====

async function mapOrderRow(
  r: Record<string, unknown>
): Promise<OrderDetailed> {
  const sb = getSupabase();
  const orderId = String(r.id);
  const { data: eventsRows } = await sb
    .from("order_events")
    .select("*")
    .eq("order_id", orderId);

  const events: OrderEvent[] = (
    (eventsRows ?? []) as Array<Record<string, unknown>>
  )
    .map((e) => ({
      id: String(e.id),
      orderId: String(e.order_id),
      status: String(e.status) as OrderStatus,
      title: String(e.title),
      description: String(e.description),
      timestamp: String(e.timestamp ?? ""),
      completed: Boolean(e.completed),
    }))
    .sort(
      (a, b) =>
        ORDER_STATUS_SEQUENCE.indexOf(a.status) -
        ORDER_STATUS_SEQUENCE.indexOf(b.status)
    );

  const rawItems = r.items_json;
  const items: OrderItemSnapshot[] =
    typeof rawItems === "string"
      ? (JSON.parse(rawItems) as OrderItemSnapshot[])
      : ((rawItems as OrderItemSnapshot[]) ?? []);

  return {
    id: orderId,
    orderNumber: String(r.order_number),
    status: String(r.status) as OrderStatus,
    customerName: String(r.customer_name),
    customerEmail: String(r.customer_email),
    customerPhone: String(r.customer_phone),
    addressLine: String(r.address_line),
    city: String(r.city),
    state: String(r.state),
    pincode: String(r.pincode),
    paymentMethod: String(r.payment_method),
    subtotalPaise: Number(r.subtotal_paise),
    shippingPaise: Number(r.shipping_paise),
    taxPaise: Number(r.tax_paise),
    totalPaise: Number(r.total_paise),
    items,
    estimatedDelivery: String(r.estimated_delivery),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
    events,
  };
}

export async function createOrderFromCart(input: {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: string;
}): Promise<OrderDetailed | null> {
  const sb = getSupabase();
  const cart = await getCart();
  if (cart.items.length === 0) return null;

  const id = uid("ord");
  const numSuffix = Math.floor(1000 + Math.random() * 9000);
  const orderNumber = `BYP-2026-${numSuffix}`;
  const now = new Date();
  const est = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);
  const nowIso = now.toISOString();

  const itemsSnapshot: OrderItemSnapshot[] = cart.items.map((item) => ({
    label: item.label,
    categoryLabel: item.categoryLabel,
    sellerName: item.sellerName,
    quantity: item.quantity,
    unitPricePaise: item.unitPricePaise,
    lineTotalPaise: item.lineTotalPaise,
    itemType: item.itemType,
  }));

  await sb.from("orders").insert({
    id,
    order_number: orderNumber,
    status: "PLACED",
    customer_name: input.customerName.trim(),
    customer_email: input.customerEmail.trim(),
    customer_phone: input.customerPhone.trim(),
    address_line: input.addressLine.trim(),
    city: input.city.trim(),
    state: input.state.trim(),
    pincode: input.pincode.trim(),
    payment_method: input.paymentMethod,
    subtotal_paise: cart.pricing.subtotalPaise,
    shipping_paise: cart.pricing.shippingPaise,
    tax_paise: cart.pricing.gstIncludedPaise,
    total_paise: cart.pricing.totalPaise,
    items_json: itemsSnapshot,
    estimated_delivery: est.toISOString(),
    created_at: nowIso,
    updated_at: nowIso,
  });

  await sb.from("order_events").insert(
    ORDER_STATUS_SEQUENCE.map((status) => {
      const meta = ORDER_STATUS_META[status];
      return {
        id: uid("oe"),
        order_id: id,
        status,
        title: meta.title,
        description: meta.description,
        timestamp: status === "PLACED" ? nowIso : "",
        completed: status === "PLACED",
      };
    })
  );

  await clearCart();
  return getOrderByNumber(orderNumber);
}

export async function getOrderByNumber(
  orderNumber: string
): Promise<OrderDetailed | null> {
  const sb = getSupabase();
  const clean = orderNumber.trim();
  const { data: row } = await sb
    .from("orders")
    .select("*")
    .or(`order_number.ilike.${clean},id.eq.${clean}`)
    .limit(1)
    .maybeSingle();

  if (!row) return null;
  return mapOrderRow(row as Record<string, unknown>);
}

export async function listOrders(): Promise<OrderDetailed[]> {
  const sb = getSupabase();
  const { data: rows } = await sb
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(25);
  const orderRows = (rows ?? []) as Array<Record<string, unknown>>;
  if (orderRows.length === 0) return [];

  const orderIds = orderRows.map((r) => String(r.id));
  const { data: allEvents } = await sb
    .from("order_events")
    .select("*")
    .in("order_id", orderIds);

  const eventsByOrder = new Map<string, OrderEvent[]>();
  for (const e of (allEvents ?? []) as Array<Record<string, unknown>>) {
    const oid = String(e.order_id);
    const arr = eventsByOrder.get(oid) ?? [];
    arr.push({
      id: String(e.id),
      orderId: oid,
      status: String(e.status) as OrderStatus,
      title: String(e.title),
      description: String(e.description),
      timestamp: String(e.timestamp ?? ""),
      completed: Boolean(e.completed),
    });
    eventsByOrder.set(oid, arr);
  }

  return orderRows.map((r) => {
    const orderId = String(r.id);
    const events = (eventsByOrder.get(orderId) ?? []).sort(
      (a, b) =>
        ORDER_STATUS_SEQUENCE.indexOf(a.status) -
        ORDER_STATUS_SEQUENCE.indexOf(b.status)
    );
    const rawItems = r.items_json;
    const items: OrderItemSnapshot[] =
      typeof rawItems === "string"
        ? (JSON.parse(rawItems) as OrderItemSnapshot[])
        : ((rawItems as OrderItemSnapshot[]) ?? []);

    return {
      id: orderId,
      orderNumber: String(r.order_number),
      status: String(r.status) as OrderStatus,
      customerName: String(r.customer_name),
      customerEmail: String(r.customer_email),
      customerPhone: String(r.customer_phone),
      addressLine: String(r.address_line),
      city: String(r.city),
      state: String(r.state),
      pincode: String(r.pincode),
      paymentMethod: String(r.payment_method),
      subtotalPaise: Number(r.subtotal_paise),
      shippingPaise: Number(r.shipping_paise),
      taxPaise: Number(r.tax_paise),
      totalPaise: Number(r.total_paise),
      items,
      estimatedDelivery: String(r.estimated_delivery),
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
      events,
    };
  });
}

export async function advanceOrderStatus(
  orderNumber: string
): Promise<OrderDetailed | null> {
  const sb = getSupabase();
  const order = await getOrderByNumber(orderNumber);
  if (!order) return null;

  const idx = ORDER_STATUS_SEQUENCE.indexOf(order.status);
  if (idx < 0 || idx >= ORDER_STATUS_SEQUENCE.length - 1) return order;

  const nextStatus = ORDER_STATUS_SEQUENCE[idx + 1];
  const nowIso = new Date().toISOString();

  await sb
    .from("orders")
    .update({ status: nextStatus, updated_at: nowIso })
    .eq("id", order.id);

  await sb
    .from("order_events")
    .update({ completed: true, timestamp: nowIso })
    .eq("order_id", order.id)
    .eq("status", nextStatus);

  return getOrderByNumber(order.orderNumber);
}
