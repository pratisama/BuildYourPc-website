export type ComponentCategory =
  | "cpu"
  | "motherboard"
  | "cooler"
  | "ram"
  | "gpu"
  | "storage"
  | "psu"
  | "case"
  | "monitor"
  | "peripheral";

export const CATEGORY_ORDER: ComponentCategory[] = [
  "cpu",
  "motherboard",
  "cooler",
  "ram",
  "gpu",
  "storage",
  "psu",
  "case",
  "monitor",
  "peripheral",
];

export const CORE_BUILD_CATEGORIES: ComponentCategory[] = [
  "cpu",
  "motherboard",
  "cooler",
  "ram",
  "gpu",
  "storage",
  "psu",
  "case",
];

export const CATEGORY_META: Record<
  ComponentCategory,
  { label: string; shortLabel: string; description: string; required: boolean; allowMultiple: boolean }
> = {
  cpu: {
    label: "Processor (CPU)",
    shortLabel: "CPU",
    description: "AM5 and LGA1700 desktop processors across budget to enthusiast tiers.",
    required: true,
    allowMultiple: false,
  },
  motherboard: {
    label: "Motherboard",
    shortLabel: "Motherboard",
    description: "ATX, mATX, and ITX boards with DDR4 or DDR5 memory support.",
    required: true,
    allowMultiple: false,
  },
  cooler: {
    label: "CPU Cooler",
    shortLabel: "Cooler",
    description: "Tower air coolers and liquid AIOs with clearance specs.",
    required: false,
    allowMultiple: false,
  },
  ram: {
    label: "Memory (RAM)",
    shortLabel: "RAM",
    description: "DDR4 and DDR5 dual-channel desktop memory kits.",
    required: true,
    allowMultiple: true,
  },
  gpu: {
    label: "Graphics Card (GPU)",
    shortLabel: "GPU",
    description: "Dedicated graphics cards with length and power draw specs.",
    required: false,
    allowMultiple: false,
  },
  storage: {
    label: "Storage",
    shortLabel: "Storage",
    description: "Internal NVMe M.2, SATA SSD, HDD, and external USB drives.",
    required: true,
    allowMultiple: true,
  },
  psu: {
    label: "Power Supply (PSU)",
    shortLabel: "PSU",
    description: "80+ Bronze, Gold, and Platinum power supplies with modularity ratings.",
    required: true,
    allowMultiple: false,
  },
  case: {
    label: "PC Case",
    shortLabel: "Case",
    description: "Mid-tower, mATX, and compact enclosures with clearance limits.",
    required: true,
    allowMultiple: false,
  },
  monitor: {
    label: "Monitor",
    shortLabel: "Monitor",
    description: "1080p, 1440p, and 4K IPS & OLED displays for gaming and creator desks.",
    required: false,
    allowMultiple: true,
  },
  peripheral: {
    label: "Peripherals",
    shortLabel: "Peripherals",
    description: "Mechanical keyboards, wireless mice, and studio headsets.",
    required: false,
    allowMultiple: true,
  },
};

export interface ProductSpecs {
  // CPU
  socket?: string;
  cores?: number;
  threads?: number;
  boostClockGhz?: number;
  tdpWatts?: number;
  integratedGraphics?: boolean;
  // Motherboard
  formFactor?: "ATX" | "mATX" | "ITX";
  memoryType?: "DDR4" | "DDR5";
  memorySlots?: number;
  maxMemoryGb?: number;
  m2Slots?: number;
  wifi?: boolean;
  chipset?: string;
  // Cooler
  coolerType?: "Air" | "AIO";
  heightMm?: number;
  radiatorMm?: number;
  supportedSockets?: string[]; // intentionally omitted on 1 item to trigger "unknown"
  // RAM
  capacityGb?: number;
  modules?: number;
  speedMhz?: number;
  casLatency?: string;
  // GPU
  vramGb?: number;
  lengthMm?: number;
  recommendedPsuWatts?: number;
  gpuSeries?: string;
  // Storage
  storageType?: "NVMe M.2" | "SATA SSD" | "HDD" | "External USB";
  interface?: string;
  capacityLabel?: string;
  readSpeedMb?: number;
  internal?: boolean;
  // PSU
  wattage?: number;
  efficiency?: "80+ Bronze" | "80+ Gold" | "80+ Platinum";
  modularity?: "Modular" | "Semi-Modular" | "Non-Modular";
  // Case
  supportedFormFactors?: Array<"ATX" | "mATX" | "ITX">;
  maxGpuLengthMm?: number;
  maxCoolerHeightMm?: number;
  maxRadiatorMm?: number;
  // Monitor
  sizeInches?: number;
  resolution?: "1080p" | "1440p" | "4K";
  refreshRateHz?: number;
  panelType?: "IPS" | "OLED" | "VA";
  // Peripheral
  peripheralType?: "Keyboard" | "Mouse" | "Headset";
  connectivity?: "Wireless" | "Wired";
  [key: string]: unknown;
}

export interface Seller {
  id: string;
  name: string;
  slug: string;
  city: string;
  rating: number;
  fulfillmentLabel: string;
  isSample: boolean;
}

export interface Listing {
  id: string;
  productId: string;
  sellerId: string;
  pricePaise: number;
  stock: number;
  condition: "New" | "Open Box";
  deliveryDays: number;
  inStock: boolean;
  seller: Seller;
}

export interface ProductWithOffers {
  id: string;
  slug: string;
  category: ComponentCategory;
  brand: string;
  name: string;
  sku: string;
  imageUrl: string;
  description: string;
  specs: ProductSpecs;
  popularScore: number;
  createdAt: string;
  offers: Listing[];
  lowestOffer: Listing | null;
  inStockOfferCount: number;
}

export type CompatibilityStatus = "compatible" | "incompatible" | "unknown";

export interface CompatibilityIssue {
  id: string;
  rule: string;
  status: CompatibilityStatus;
  title: string;
  detail: string;
  categories: ComponentCategory[];
}

export interface CompatibilityReport {
  overallStatus: CompatibilityStatus;
  compatibleCount: number;
  warningCount: number;
  errorCount: number;
  issues: CompatibilityIssue[];
  estimatedWattage: number;
  recommendedPsuWatts: number;
  psuWattage: number | null;
  psuHeadroomWatts: number | null;
  missingRequired: ComponentCategory[];
}

export interface ProductCompatibilityHint {
  status: CompatibilityStatus;
  reason: string;
}

export interface ProductWithCompatibility extends ProductWithOffers {
  compatibility?: ProductCompatibilityHint;
}

export interface BuildItemDetailed {
  id: string;
  buildId: string;
  category: ComponentCategory;
  productId: string;
  listingId: string;
  quantity: number;
  product: ProductWithOffers;
  selectedOffer: Listing;
  lineTotalPaise: number;
}

export interface BuildPricingSummary {
  subtotalPaise: number;
  shippingPaise: number;
  gstIncludedPaise: number;
  totalPaise: number;
  freeShippingThresholdPaise: number;
}

export interface BuildDetailed {
  id: string;
  shareSlug: string;
  name: string;
  description: string;
  purpose: string;
  isCurated: boolean;
  isCommunity: boolean;
  isCustomRig: boolean;
  isPrebuilt: boolean;
  authorName: string;
  badgeLabel: string | null;
  imageUrl: string | null;
  clonedFromId: string | null;
  createdAt: string;
  updatedAt: string;
  items: BuildItemDetailed[];
  pricing: BuildPricingSummary;
  compatibility: CompatibilityReport;
}

export interface CartItemDetailed {
  id: string;
  itemType: "component" | "build";
  productId: string | null;
  listingId: string | null;
  buildId: string | null;
  label: string;
  quantity: number;
  unitPricePaise: number;
  lineTotalPaise: number;
  sellerName: string;
  categoryLabel: string;
  slug: string;
  inStock: boolean;
  imageUrl: string | null;
}

export interface CartResponse {
  items: CartItemDetailed[];
  pricing: BuildPricingSummary;
  itemCount: number;
}

export type OrderStatus =
  | "PLACED"
  | "VERIFIED"
  | "ALLOCATED"
  | "ASSEMBLY"
  | "SHIPPED"
  | "DELIVERED";

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  "PLACED",
  "VERIFIED",
  "ALLOCATED",
  "ASSEMBLY",
  "SHIPPED",
  "DELIVERED",
];

export const ORDER_STATUS_META: Record<OrderStatus, { title: string; description: string }> = {
  PLACED: {
    title: "Order Placed",
    description: "Your demo order has been received and locked with server-verified INR totals.",
  },
  VERIFIED: {
    title: "Compatibility Verified",
    description: "Our deterministic engine and bench team verified specs, clearances, and PSU headroom.",
  },
  ALLOCATED: {
    title: "Parts Allocated",
    description: "Sample seller inventory reserved across our partner fulfilment hubs.",
  },
  ASSEMBLY: {
    title: "Assembly & QA Burn-in",
    description: "Components staged for assembly check, BIOS update, and thermal stress testing.",
  },
  SHIPPED: {
    title: "Shipped via Courier",
    description: "Packed in anti-static foam and dispatched with live tracking (demo).",
  },
  DELIVERED: {
    title: "Delivered",
    description: "Order marked delivered in the BuildYourPC demo tracker.",
  },
};

export interface OrderItemSnapshot {
  label: string;
  categoryLabel: string;
  sellerName: string;
  quantity: number;
  unitPricePaise: number;
  lineTotalPaise: number;
  itemType: "component" | "build";
}

export interface OrderEvent {
  id: string;
  orderId: string;
  status: OrderStatus;
  title: string;
  description: string;
  timestamp: string;
  completed: boolean;
}

export interface OrderDetailed {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: string;
  subtotalPaise: number;
  shippingPaise: number;
  taxPaise: number;
  totalPaise: number;
  items: OrderItemSnapshot[];
  estimatedDelivery: string;
  createdAt: string;
  updatedAt: string;
  events: OrderEvent[];
}
