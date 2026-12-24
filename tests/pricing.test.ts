import { describe, expect, it } from "vitest";
import {
  calculateLineTotalPaise,
  calculatePricingSummary,
  FREE_SHIPPING_THRESHOLD_PAISE,
  STANDARD_SHIPPING_PAISE,
} from "@/lib/pricing";

describe("Integer-paise pricing calculations", () => {
  it("computes line totals accurately without float drift", () => {
    expect(calculateLineTotalPaise(1899900, 2)).toBe(3799800);
    expect(calculateLineTotalPaise(559900, 3)).toBe(1679700);
  });

  it("charges standard shipping below ₹50,000 threshold", () => {
    const summary = calculatePricingSummary([2500000]);
    expect(summary.shippingPaise).toBe(STANDARD_SHIPPING_PAISE);
    expect(summary.totalPaise).toBe(2500000 + STANDARD_SHIPPING_PAISE);
  });

  it("waives shipping at or above ₹50,000 threshold", () => {
    const summary = calculatePricingSummary([FREE_SHIPPING_THRESHOLD_PAISE]);
    expect(summary.shippingPaise).toBe(0);
    expect(summary.totalPaise).toBe(FREE_SHIPPING_THRESHOLD_PAISE);
    expect(summary.gstIncludedPaise).toBeGreaterThan(0);
  });

  it("handles empty cart totals cleanly", () => {
    const summary = calculatePricingSummary([]);
    expect(summary.subtotalPaise).toBe(0);
    expect(summary.shippingPaise).toBe(0);
    expect(summary.totalPaise).toBe(0);
  });
});
