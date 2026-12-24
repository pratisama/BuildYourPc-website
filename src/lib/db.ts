import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import {
  SEED_BUILDS,
  SEED_PRODUCTS,
  SEED_SELLERS,
} from "./db-seed";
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

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "buildyourpc.db");

let dbInstance: DatabaseSync | null = null;

function uid(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  initSchema(db);
  seedIfEmpty(db);
  dbInstance = db;
  return db;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS sellers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      city TEXT NOT NULL,
      rating REAL NOT NULL,
      fulfillment_label TEXT NOT NULL,
      is_sample INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL,
      brand TEXT NOT NULL,
      name TEXT NOT NULL,
      sku TEXT NOT NULL,
      image_url TEXT NOT NULL,
      description TEXT NOT NULL,
      specs_json TEXT NOT NULL,
      popular_score INTEGER NOT NULL DEFAULT 50,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS listings (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      seller_id TEXT NOT NULL,
      price_paise INTEGER NOT NULL,
      stock INTEGER NOT NULL,
      condition TEXT NOT NULL,
      delivery_days INTEGER NOT NULL,
      in_stock INTEGER NOT NULL,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      FOREIGN KEY (seller_id) REFERENCES sellers(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS builds (
      id TEXT PRIMARY KEY,
      share_slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      purpose TEXT NOT NULL,
      is_curated INTEGER NOT NULL DEFAULT 0,
      is_community INTEGER NOT NULL DEFAULT 0,
      is_custom_rig INTEGER NOT NULL DEFAULT 0,
      is_prebuilt INTEGER NOT NULL DEFAULT 0,
      author_name TEXT NOT NULL,
      badge_label TEXT,
      image_url TEXT,
      cloned_from_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS build_items (
      id TEXT PRIMARY KEY,
      build_id TEXT NOT NULL,
      category TEXT NOT NULL,
      product_id TEXT NOT NULL,
      listing_id TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      FOREIGN KEY (build_id) REFERENCES builds(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id TEXT PRIMARY KEY,
      item_type TEXT NOT NULL,
      product_id TEXT,
      listing_id TEXT,
      build_id TEXT,
      label TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_number TEXT UNIQUE NOT NULL,
      status TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      address_line TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pincode TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      subtotal_paise INTEGER NOT NULL,
      shipping_paise INTEGER NOT NULL,
      tax_paise INTEGER NOT NULL,
      total_paise INTEGER NOT NULL,
      items_json TEXT NOT NULL,
      estimated_delivery TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_events (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      status TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
    CREATE INDEX IF NOT EXISTS idx_listings_product ON listings(product_id);
    CREATE INDEX IF NOT EXISTS idx_build_items_build ON build_items(build_id);
    CREATE INDEX IF NOT EXISTS idx_order_events_order ON order_events(order_id);
  `);
}

function seedIfEmpty(db: DatabaseSync) {
  const row = db.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number };
  if (row.count > 0) return;

  const insertSeller = db.prepare(`
    INSERT INTO sellers (id, name, slug, city, rating, fulfillment_label, is_sample)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const s of SEED_SELLERS) {
    insertSeller.run(s.id, s.name, s.slug, s.city, s.rating, s.fulfillmentLabel, s.isSample ? 1 : 0);
  }

  const insertProduct = db.prepare(`
    INSERT INTO products (id, slug, category, brand, name, sku, image_url, description, specs_json, popular_score, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertListing = db.prepare(`
    INSERT INTO listings (id, product_id, seller_id, price_paise, stock, condition, delivery_days, in_stock)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  SEED_PRODUCTS.forEach((p, idx) => {
    insertProduct.run(
      p.id,
      p.slug,
      p.category,
      p.brand,
      p.name,
      p.sku,
      p.imageUrl,
      p.description,
      JSON.stringify(p.specs),
      p.popularScore,
      p.createdAt
    );

    // Create 2 to 3 deterministic seller offers per product with realistic INR spread
    const offerCount = idx % 3 === 0 ? 3 : 2;
    const basePaise = p.basePriceInr * 100;
    for (let i = 0; i < offerCount; i++) {
      const seller = SEED_SELLERS[(idx + i) % SEED_SELLERS.length];
      const deltaPct = i === 0 ? 0 : i === 1 ? 0.03 + ((idx % 4) * 0.01) : 0.07;
      const pricePaise = Math.round((basePaise * (1 + deltaPct)) / 10000) * 10000;
      const isOutOfStock = i === 2 && idx % 6 === 0;
      const stock = isOutOfStock ? 0 : 4 + ((idx * 3 + i * 5) % 18);
      insertListing.run(
        `lst-${p.id}-${seller.slug.slice(0, 6)}`,
        p.id,
        seller.id,
        pricePaise,
        stock,
        "New",
        2 + i + (idx % 2),
        isOutOfStock ? 0 : 1
      );
    }
  });

  const insertBuild = db.prepare(`
    INSERT INTO builds (id, share_slug, name, description, purpose, is_curated, is_community, is_custom_rig, is_prebuilt, author_name, badge_label, image_url, cloned_from_id, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertBuildItem = db.prepare(`
    INSERT INTO build_items (id, build_id, category, product_id, listing_id, quantity)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const now = new Date().toISOString();
  for (const b of SEED_BUILDS) {
    insertBuild.run(
      b.id,
      b.shareSlug,
      b.name,
      b.description,
      b.purpose,
      b.isCurated ? 1 : 0,
      b.isCommunity ? 1 : 0,
      b.isCustomRig ? 1 : 0,
      b.isPrebuilt ? 1 : 0,
      b.authorName,
      b.badgeLabel,
      b.imageUrl,
      null,
      now,
      now
    );

    for (const pid of b.productIds) {
      const pRow = db.prepare("SELECT id, category FROM products WHERE id = ?").get(pid) as
        | { id: string; category: string }
        | undefined;
      if (!pRow) continue;
      const lowest = db
        .prepare("SELECT id FROM listings WHERE product_id = ? AND in_stock = 1 ORDER BY price_paise ASC LIMIT 1")
        .get(pid) as { id: string } | undefined;
      if (!lowest) continue;
      insertBuildItem.run(uid("bi"), b.id, pRow.category, pRow.id, lowest.id, 1);
    }
  }

  // Do not seed any pre-saved user builds, orders, or cart items.
  // The user starts completely fresh with 0 selected parts, 0 saved builds, and 0 orders.
  void now;
}

// ===== Row mappers =====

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

function getListingsForProduct(db: DatabaseSync, productId: string): Listing[] {
  const rows = db
    .prepare(`
      SELECT l.*, s.name as s_name, s.slug as s_slug, s.city as s_city, s.rating as s_rating,
             s.fulfillment_label as s_fulfillment, s.is_sample as s_sample
      FROM listings l
      JOIN sellers s ON s.id = l.seller_id
      WHERE l.product_id = ?
      ORDER BY l.in_stock DESC, l.price_paise ASC
    `)
    .all(productId) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    productId: String(r.product_id),
    sellerId: String(r.seller_id),
    pricePaise: Number(r.price_paise),
    stock: Number(r.stock),
    condition: String(r.condition) === "Open Box" ? "Open Box" : "New",
    deliveryDays: Number(r.delivery_days),
    inStock: Boolean(r.in_stock),
    seller: {
      id: String(r.seller_id),
      name: String(r.s_name),
      slug: String(r.s_slug),
      city: String(r.s_city),
      rating: Number(r.s_rating),
      fulfillmentLabel: String(r.s_fulfillment),
      isSample: Boolean(r.s_sample),
    },
  }));
}

function mapProductRow(db: DatabaseSync, r: Record<string, unknown>): ProductWithOffers {
  const id = String(r.id);
  const offers = getListingsForProduct(db, id);
  const inStockOffers = offers.filter((o) => o.inStock);
  const lowestOffer = inStockOffers[0] ?? offers[0] ?? null;
  let specs: ProductSpecs = {};
  try {
    specs = JSON.parse(String(r.specs_json)) as ProductSpecs;
  } catch {
    specs = {};
  }
  return {
    id,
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
    offers,
    lowestOffer,
    inStockOfferCount: inStockOffers.length,
  };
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
  minPrice?: number; // in INR rupees
  maxPrice?: number; // in INR rupees
  inStockOnly?: boolean;
  compatibleOnly?: boolean;
  sort?: "compatibility_price" | "price_asc" | "price_desc" | "popular" | "newest";
  buildId?: string;
}

export function queryProducts(params: ProductQueryParams = {}): ProductWithCompatibility[] {
  const db = getDb();
  const where: string[] = [];
  const args: Array<string | number> = [];

  if (params.category) {
    where.push("category = ?");
    args.push(params.category);
  }
  if (params.brand) {
    where.push("LOWER(brand) = LOWER(?)");
    args.push(params.brand);
  }
  if (params.search && params.search.trim()) {
    const q = `%${params.search.trim().toLowerCase()}%`;
    where.push("(LOWER(name) LIKE ? OR LOWER(brand) LIKE ? OR LOWER(sku) LIKE ? OR LOWER(description) LIKE ?)");
    args.push(q, q, q, q);
  }

  const sql = `SELECT * FROM products ${where.length ? `WHERE ${where.join(" AND ")}` : ""}`;
  const rows = db.prepare(sql).all(...args) as Array<Record<string, unknown>>;

  let items: ProductWithCompatibility[] = rows.map((r) => mapProductRow(db, r));

  // Structured spec filters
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
          p.specs.supportedFormFactors.includes(params.formFactor as "ATX" | "mATX" | "ITX"))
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
    items = items.filter((p) => (p.lowestOffer?.pricePaise ?? 0) >= params.minPrice! * 100);
  }
  if (params.maxPrice !== undefined) {
    items = items.filter((p) => (p.lowestOffer?.pricePaise ?? Infinity) <= params.maxPrice! * 100);
  }
  if (params.inStockOnly) {
    items = items.filter((p) => p.inStockOfferCount > 0);
  }

  // Evaluate compatibility against active build if requested
  if (params.buildId) {
    const build = getBuildById(params.buildId);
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
    items = items.filter((p) => !p.compatibility || p.compatibility.status === "compatible");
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

export function getProductBySlugOrId(slugOrId: string): ProductWithOffers | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM products WHERE slug = ? OR id = ? LIMIT 1")
    .get(slugOrId, slugOrId) as Record<string, unknown> | undefined;
  if (!row) return null;
  return mapProductRow(db, row);
}

export function getCategoryBrands(category?: ComponentCategory): string[] {
  const db = getDb();
  const rows = (category
    ? db.prepare("SELECT DISTINCT brand FROM products WHERE category = ? ORDER BY brand ASC").all(category)
    : db.prepare("SELECT DISTINCT brand FROM products ORDER BY brand ASC").all()) as Array<{ brand: string }>;
  return rows.map((r) => r.brand);
}

// ===== Builds API =====

export function createEmptyDraftSnapshot(): BuildDetailed {
  const now = new Date().toISOString();
  return {
    id: "bld-active-draft",
    shareSlug: "active-demo-build",
    name: "My Custom Build",
    description: "Start picking parts to check compatibility and live INR pricing.",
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

export function getOrCreateDraftBuild(idOrSlug: string): BuildDetailed {
  const existing = getBuildById(idOrSlug);
  if (existing) return existing;
  if (idOrSlug === "bld-active-draft") {
    const db = getDb();
    const now = new Date().toISOString();
    db.prepare(`
      INSERT OR IGNORE INTO builds (id, share_slug, name, description, purpose, is_curated, is_community, is_custom_rig, is_prebuilt, author_name, badge_label, image_url, cloned_from_id, created_at, updated_at)
      VALUES ('bld-active-draft', 'active-demo-build', 'My Custom Build', 'Work-in-progress custom PC configuration.', 'Custom Build', 0, 0, 0, 0, 'Guest Builder', NULL, NULL, NULL, ?, ?)
    `).run(now, now);
    return getBuildById("bld-active-draft")!;
  }
  return getBuildById("bld-active-draft") ?? createBuild({ name: "My Custom Build" });
}

export function getBuildById(idOrSlug: string): BuildDetailed | null {
  const db = getDb();
  const bRow = db
    .prepare("SELECT * FROM builds WHERE id = ? OR share_slug = ? LIMIT 1")
    .get(idOrSlug, idOrSlug) as Record<string, unknown> | undefined;
  if (!bRow) return null;

  const buildId = String(bRow.id);
  const biRows = db
    .prepare("SELECT * FROM build_items WHERE build_id = ?")
    .all(buildId) as Array<Record<string, unknown>>;

  const items: BuildItemDetailed[] = [];
  for (const bi of biRows) {
    const product = getProductBySlugOrId(String(bi.product_id));
    if (!product) continue;
    const selectedOffer =
      product.offers.find((o) => o.id === String(bi.listing_id)) ?? product.lowestOffer;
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

export function queryBuilds(filter: {
  type?: "curated" | "community" | "ideas" | "custom" | "prebuilt" | "saved" | "all";
  search?: string;
} = {}): BuildDetailed[] {
  const db = getDb();
  const where: string[] = [];
  const args: string[] = [];

  if (filter.type === "curated") where.push("is_curated = 1");
  else if (filter.type === "community") where.push("is_community = 1");
  else if (filter.type === "ideas") where.push("(is_curated = 1 OR is_community = 1)");
  else if (filter.type === "custom") where.push("is_custom_rig = 1");
  else if (filter.type === "prebuilt") where.push("is_prebuilt = 1");
  else if (filter.type === "saved") {
    where.push("is_curated = 0 AND is_community = 0 AND is_custom_rig = 0 AND is_prebuilt = 0");
  }

  if (filter.search && filter.search.trim()) {
    const q = `%${filter.search.trim().toLowerCase()}%`;
    where.push("(LOWER(name) LIKE ? OR LOWER(purpose) LIKE ? OR LOWER(description) LIKE ?)");
    args.push(q, q, q);
  }

  const sql = `SELECT id FROM builds ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY updated_at DESC`;
  const rows = db.prepare(sql).all(...args) as Array<{ id: string }>;
  return rows.map((r) => getBuildById(r.id)).filter((b): b is BuildDetailed => b !== null);
}

export function createBuild(input: {
  name: string;
  description?: string;
  purpose?: string;
  authorName?: string;
}): BuildDetailed {
  const db = getDb();
  const id = uid("bld");
  const now = new Date().toISOString();
  const shareSlug = `${slugify(input.name) || "custom-build"}-${crypto.randomBytes(2).toString("hex")}`;

  db.prepare(`
    INSERT INTO builds (id, share_slug, name, description, purpose, is_curated, is_community, is_custom_rig, is_prebuilt, author_name, badge_label, image_url, cloned_from_id, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 0, 0, 0, 0, ?, NULL, NULL, NULL, ?, ?)
  `).run(
    id,
    shareSlug,
    input.name.trim(),
    input.description?.trim() ?? "Custom PC build created in BuildYourPC.",
    input.purpose?.trim() ?? "Custom Build",
    input.authorName?.trim() ?? "Guest Builder",
    now,
    now
  );

  return getBuildById(id)!;
}

export function updateBuildMeta(
  buildId: string,
  meta: { name?: string; description?: string; purpose?: string }
): BuildDetailed | null {
  const db = getDb();
  const existing = getBuildById(buildId);
  if (!existing) return null;
  const now = new Date().toISOString();
  db.prepare("UPDATE builds SET name = ?, description = ?, purpose = ?, updated_at = ? WHERE id = ?").run(
    meta.name?.trim() || existing.name,
    meta.description?.trim() ?? existing.description,
    meta.purpose?.trim() || existing.purpose,
    now,
    existing.id
  );
  return getBuildById(existing.id);
}

export function setBuildItem(input: {
  buildId: string;
  productId: string;
  listingId?: string;
  quantity?: number;
  replaceExisting?: boolean;
}): BuildDetailed | null {
  const db = getDb();
  const build = getBuildById(input.buildId);
  if (!build) return null;
  const product = getProductBySlugOrId(input.productId);
  if (!product) return null;

  const chosenOffer = input.listingId
    ? product.offers.find((o) => o.id === input.listingId)
    : product.offers.find((o) => o.inStock) ?? product.lowestOffer;
  if (!chosenOffer) return null;

  const allowMultiple = CATEGORY_META[product.category].allowMultiple;
  const qty = Math.max(1, Math.min(8, Math.floor(input.quantity ?? 1)));

  if (!allowMultiple || input.replaceExisting) {
    db.prepare("DELETE FROM build_items WHERE build_id = ? AND category = ?").run(
      build.id,
      product.category
    );
  } else {
    // If exact same product already exists in multi-slot category, update it instead of duplicating
    const same = db
      .prepare("SELECT id FROM build_items WHERE build_id = ? AND product_id = ?")
      .get(build.id, product.id) as { id: string } | undefined;
    if (same) {
      db.prepare("UPDATE build_items SET listing_id = ?, quantity = ? WHERE id = ?").run(
        chosenOffer.id,
        qty,
        same.id
      );
      db.prepare("UPDATE builds SET updated_at = ? WHERE id = ?").run(
        new Date().toISOString(),
        build.id
      );
      return getBuildById(build.id);
    }
  }

  db.prepare(`
    INSERT INTO build_items (id, build_id, category, product_id, listing_id, quantity)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(uid("bi"), build.id, product.category, product.id, chosenOffer.id, qty);

  db.prepare("UPDATE builds SET updated_at = ? WHERE id = ?").run(
    new Date().toISOString(),
    build.id
  );
  return getBuildById(build.id);
}

export function updateBuildItemById(
  buildId: string,
  itemId: string,
  patch: { listingId?: string; quantity?: number }
): BuildDetailed | null {
  const db = getDb();
  const item = db
    .prepare("SELECT * FROM build_items WHERE id = ? AND build_id = ?")
    .get(itemId, buildId) as Record<string, unknown> | undefined;
  if (!item) return null;

  const newListingId = patch.listingId ?? String(item.listing_id);
  const newQty = patch.quantity !== undefined ? Math.max(1, Math.min(8, Math.floor(patch.quantity))) : Number(item.quantity);

  db.prepare("UPDATE build_items SET listing_id = ?, quantity = ? WHERE id = ?").run(
    newListingId,
    newQty,
    itemId
  );
  db.prepare("UPDATE builds SET updated_at = ? WHERE id = ?").run(
    new Date().toISOString(),
    buildId
  );
  return getBuildById(buildId);
}

export function removeBuildItem(buildId: string, itemId: string): BuildDetailed | null {
  const db = getDb();
  db.prepare("DELETE FROM build_items WHERE id = ? AND build_id = ?").run(itemId, buildId);
  db.prepare("UPDATE builds SET updated_at = ? WHERE id = ?").run(
    new Date().toISOString(),
    buildId
  );
  return getBuildById(buildId);
}

export function clearBuildItems(buildId: string): BuildDetailed | null {
  const db = getDb();
  db.prepare("DELETE FROM build_items WHERE build_id = ?").run(buildId);
  db.prepare("UPDATE builds SET updated_at = ? WHERE id = ?").run(
    new Date().toISOString(),
    buildId
  );
  return getBuildById(buildId);
}

export function cloneBuild(sourceId: string, newName?: string): BuildDetailed | null {
  const db = getDb();
  const source = getBuildById(sourceId);
  if (!source) return null;

  const id = uid("bld");
  const now = new Date().toISOString();
  const name = newName?.trim() || `${source.name} (Copy)`;
  const shareSlug = `${slugify(name)}-${crypto.randomBytes(2).toString("hex")}`;

  db.prepare(`
    INSERT INTO builds (id, share_slug, name, description, purpose, is_curated, is_community, is_custom_rig, is_prebuilt, author_name, badge_label, image_url, cloned_from_id, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 0, 0, 0, 0, 'Guest Builder', NULL, ?, ?, ?, ?)
  `).run(id, shareSlug, name, source.description, source.purpose, source.imageUrl, source.id, now, now);

  const insertItem = db.prepare(`
    INSERT INTO build_items (id, build_id, category, product_id, listing_id, quantity)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (const item of source.items) {
    insertItem.run(uid("bi"), id, item.category, item.productId, item.listingId, item.quantity);
  }

  return getBuildById(id);
}

// ===== Cart API =====

export function getCart(): CartResponse {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM cart_items ORDER BY created_at DESC")
    .all() as Array<Record<string, unknown>>;

  const items: CartItemDetailed[] = [];
  for (const r of rows) {
    const id = String(r.id);
    const itemType = String(r.item_type) === "build" ? "build" : "component";
    const quantity = Math.max(1, Number(r.quantity));

    if (itemType === "component" && r.product_id) {
      const product = getProductBySlugOrId(String(r.product_id));
      if (!product) continue;
      const offer =
        product.offers.find((o) => o.id === String(r.listing_id)) ?? product.lowestOffer;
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
      const build = getBuildById(String(r.build_id));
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
        lineTotalPaise: calculateLineTotalPaise(build.pricing.subtotalPaise, quantity),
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

export function addToCart(input: {
  itemType: "component" | "build";
  productId?: string;
  listingId?: string;
  buildId?: string;
  quantity?: number;
}): CartResponse {
  const db = getDb();
  const qty = Math.max(1, Math.min(10, Math.floor(input.quantity ?? 1)));
  const now = new Date().toISOString();

  if (input.itemType === "component" && input.productId) {
    const product = getProductBySlugOrId(input.productId);
    if (!product) return getCart();
    const offer = input.listingId
      ? product.offers.find((o) => o.id === input.listingId)
      : product.offers.find((o) => o.inStock) ?? product.lowestOffer;
    if (!offer) return getCart();

    const existing = db
      .prepare(
        "SELECT id, quantity FROM cart_items WHERE item_type = 'component' AND product_id = ? AND listing_id = ?"
      )
      .get(product.id, offer.id) as { id: string; quantity: number } | undefined;

    if (existing) {
      db.prepare("UPDATE cart_items SET quantity = ? WHERE id = ?").run(
        Math.min(10, existing.quantity + qty),
        existing.id
      );
    } else {
      db.prepare(`
        INSERT INTO cart_items (id, item_type, product_id, listing_id, build_id, label, quantity, created_at)
        VALUES (?, 'component', ?, ?, NULL, ?, ?, ?)
      `).run(uid("ci"), product.id, offer.id, `${product.brand} ${product.name}`, qty, now);
    }
  } else if (input.itemType === "build" && input.buildId) {
    const build = getBuildById(input.buildId);
    if (!build || build.items.length === 0) return getCart();
    const existing = db
      .prepare("SELECT id, quantity FROM cart_items WHERE item_type = 'build' AND build_id = ?")
      .get(build.id) as { id: string; quantity: number } | undefined;
    if (existing) {
      db.prepare("UPDATE cart_items SET quantity = ? WHERE id = ?").run(
        Math.min(10, existing.quantity + qty),
        existing.id
      );
    } else {
      db.prepare(`
        INSERT INTO cart_items (id, item_type, product_id, listing_id, build_id, label, quantity, created_at)
        VALUES (?, 'build', NULL, NULL, ?, ?, ?, ?)
      `).run(uid("ci"), build.id, build.name, qty, now);
    }
  }

  return getCart();
}

export function updateCartItemQty(id: string, quantity: number): CartResponse {
  const db = getDb();
  if (quantity <= 0) {
    db.prepare("DELETE FROM cart_items WHERE id = ?").run(id);
  } else {
    db.prepare("UPDATE cart_items SET quantity = ? WHERE id = ?").run(
      Math.min(10, Math.floor(quantity)),
      id
    );
  }
  return getCart();
}

export function removeCartItem(id: string): CartResponse {
  const db = getDb();
  db.prepare("DELETE FROM cart_items WHERE id = ?").run(id);
  return getCart();
}

export function clearCart(): CartResponse {
  const db = getDb();
  db.prepare("DELETE FROM cart_items").run();
  return getCart();
}

// ===== Orders & Tracking API =====

function mapOrderRow(db: DatabaseSync, r: Record<string, unknown>): OrderDetailed {
  const orderId = String(r.id);
  const eventsRows = db
    .prepare("SELECT * FROM order_events WHERE order_id = ?")
    .all(orderId) as Array<Record<string, unknown>>;

  // Keep events ordered by status sequence
  const events: OrderEvent[] = eventsRows
    .map((e) => ({
      id: String(e.id),
      orderId: String(e.order_id),
      status: String(e.status) as OrderStatus,
      title: String(e.title),
      description: String(e.description),
      timestamp: String(e.timestamp),
      completed: Boolean(e.completed),
    }))
    .sort(
      (a, b) =>
        ORDER_STATUS_SEQUENCE.indexOf(a.status) - ORDER_STATUS_SEQUENCE.indexOf(b.status)
    );

  let items: OrderItemSnapshot[] = [];
  try {
    items = JSON.parse(String(r.items_json)) as OrderItemSnapshot[];
  } catch {
    items = [];
  }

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

export function createOrderFromCart(input: {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: string;
}): OrderDetailed | null {
  const db = getDb();
  const cart = getCart();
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

  db.prepare(`
    INSERT INTO orders (
      id, order_number, status, customer_name, customer_email, customer_phone,
      address_line, city, state, pincode, payment_method,
      subtotal_paise, shipping_paise, tax_paise, total_paise,
      items_json, estimated_delivery, created_at, updated_at
    ) VALUES (?, ?, 'PLACED', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    orderNumber,
    input.customerName.trim(),
    input.customerEmail.trim(),
    input.customerPhone.trim(),
    input.addressLine.trim(),
    input.city.trim(),
    input.state.trim(),
    input.pincode.trim(),
    input.paymentMethod,
    cart.pricing.subtotalPaise,
    cart.pricing.shippingPaise,
    cart.pricing.gstIncludedPaise,
    cart.pricing.totalPaise,
    JSON.stringify(itemsSnapshot),
    est.toISOString(),
    nowIso,
    nowIso
  );

  const insertEvent = db.prepare(`
    INSERT INTO order_events (id, order_id, status, title, description, timestamp, completed)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const status of ORDER_STATUS_SEQUENCE) {
    const meta = ORDER_STATUS_META[status];
    insertEvent.run(
      uid("oe"),
      id,
      status,
      meta.title,
      meta.description,
      status === "PLACED" ? nowIso : "",
      status === "PLACED" ? 1 : 0
    );
  }

  clearCart();
  return getOrderByNumber(orderNumber);
}

export function getOrderByNumber(orderNumber: string): OrderDetailed | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM orders WHERE UPPER(order_number) = UPPER(?) OR id = ? LIMIT 1")
    .get(orderNumber.trim(), orderNumber.trim()) as Record<string, unknown> | undefined;
  if (!row) return null;
  return mapOrderRow(db, row);
}

export function listOrders(): OrderDetailed[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT 25")
    .all() as Array<Record<string, unknown>>;
  return rows.map((r) => mapOrderRow(db, r));
}

export function advanceOrderStatus(orderNumber: string): OrderDetailed | null {
  const db = getDb();
  const order = getOrderByNumber(orderNumber);
  if (!order) return null;

  const idx = ORDER_STATUS_SEQUENCE.indexOf(order.status);
  if (idx < 0 || idx >= ORDER_STATUS_SEQUENCE.length - 1) return order;

  const nextStatus = ORDER_STATUS_SEQUENCE[idx + 1];
  const nowIso = new Date().toISOString();

  db.prepare("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?").run(
    nextStatus,
    nowIso,
    order.id
  );
  db.prepare("UPDATE order_events SET completed = 1, timestamp = ? WHERE order_id = ? AND status = ?").run(
    nowIso,
    order.id,
    nextStatus
  );

  return getOrderByNumber(order.orderNumber);
}

export function getSellers(): Seller[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM sellers ORDER BY rating DESC").all() as Array<Record<string, unknown>>;
  return rows.map(mapSellerRow);
}
