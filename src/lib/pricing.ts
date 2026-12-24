import type { BuildPricingSummary } from "@/types";

export const FREE_SHIPPING_THRESHOLD_PAISE = 5000000; // ₹50,000
export const STANDARD_SHIPPING_PAISE = 49900; // ₹499
export const GST_RATE = 0.18; // 18% GST inclusive (illustrative demo display)

/**
 * Pure server-authoritative pricing calculation in integer minor units (paise).
 * Zero floating-point accumulation errors on totals.
 */
export function calculatePricingSummary(lineTotalsPaise: number[]): BuildPricingSummary {
  const subtotalPaise = lineTotalsPaise.reduce((sum, val) => sum + Math.max(0, Math.round(val)), 0);
  const shippingPaise =
    subtotalPaise === 0 || subtotalPaise >= FREE_SHIPPING_THRESHOLD_PAISE
      ? 0
      : STANDARD_SHIPPING_PAISE;
  const totalPaise = subtotalPaise + shippingPaise;
  // GST already included in Indian retail MRP/display prices; extract informational component
  const gstIncludedPaise = Math.round(subtotalPaise - subtotalPaise / (1 + GST_RATE));

  return {
    subtotalPaise,
    shippingPaise,
    gstIncludedPaise,
    totalPaise,
    freeShippingThresholdPaise: FREE_SHIPPING_THRESHOLD_PAISE,
  };
}

export function calculateLineTotalPaise(unitPricePaise: number, quantity: number): number {
  const qty = Math.max(1, Math.floor(quantity));
  return Math.max(0, Math.round(unitPricePaise)) * qty;
}
