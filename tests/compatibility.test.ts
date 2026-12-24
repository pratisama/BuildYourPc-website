import { describe, expect, it } from "vitest";
import {
  evaluateCandidateCompatibility,
  evaluateCompatibility,
  type CompatibilityItemInput,
} from "@/lib/compatibility";

const r5: CompatibilityItemInput = {
  category: "cpu",
  name: "Ryzen 5 7600",
  brand: "AMD",
  specs: { socket: "AM5", tdpWatts: 65, integratedGraphics: true },
  quantity: 1,
};

const b650m: CompatibilityItemInput = {
  category: "motherboard",
  name: "B650M Pro RS WiFi",
  brand: "ASRock",
  specs: { socket: "AM5", formFactor: "mATX", memoryType: "DDR5", memorySlots: 4, maxMemoryGb: 192, m2Slots: 3 },
  quantity: 1,
};

const b760mDdr4: CompatibilityItemInput = {
  category: "motherboard",
  name: "B760M DS3H DDR4",
  brand: "Gigabyte",
  specs: { socket: "LGA1700", formFactor: "mATX", memoryType: "DDR4", memorySlots: 4, maxMemoryGb: 128, m2Slots: 2 },
  quantity: 1,
};

const ddr5: CompatibilityItemInput = {
  category: "ram",
  name: "Flare X5 32GB DDR5",
  brand: "G.Skill",
  specs: { memoryType: "DDR5", capacityGb: 32, modules: 2 },
  quantity: 1,
};

const unverifiedCooler: CompatibilityItemInput = {
  category: "cooler",
  name: "V2 Compact Tower",
  brand: "CoolStack",
  specs: { coolerType: "Air", heightMm: 148 },
  quantity: 1,
};

const smallCase: CompatibilityItemInput = {
  category: "case",
  name: "NR200P",
  brand: "Cooler Master",
  specs: { supportedFormFactors: ["ITX"], maxGpuLengthMm: 330, maxCoolerHeightMm: 155 },
  quantity: 1,
};

const longGpu: CompatibilityItemInput = {
  category: "gpu",
  name: "RTX 4080 Super",
  brand: "Gigabyte",
  specs: { lengthMm: 342, tdpWatts: 320 },
  quantity: 1,
};

const smallPsu: CompatibilityItemInput = {
  category: "psu",
  name: "CX550",
  brand: "Corsair",
  specs: { wattage: 550 },
  quantity: 1,
};

describe("Deterministic Compatibility Engine", () => {
  it("marks matching AM5 CPU + DDR5 mobo + DDR5 RAM compatible", () => {
    const report = evaluateCompatibility([r5, b650m, ddr5]);
    expect(report.overallStatus).toBe("compatible");
    expect(report.errorCount).toBe(0);
    expect(report.warningCount).toBe(0);
  });

  it("flags socket and DDR generation mismatch as incompatible", () => {
    const report = evaluateCompatibility([r5, b760mDdr4, ddr5]);
    expect(report.overallStatus).toBe("incompatible");
    expect(report.issues.some((i) => i.rule === "cpu_motherboard_socket" && i.status === "incompatible")).toBe(true);
    expect(report.issues.some((i) => i.rule === "ram_motherboard_type" && i.status === "incompatible")).toBe(true);
  });

  it("returns unknown (never falsely compatible) when cooler bracket specs are missing", () => {
    const report = evaluateCompatibility([r5, b650m, unverifiedCooler]);
    expect(report.overallStatus).toBe("unknown");
    expect(report.warningCount).toBeGreaterThanOrEqual(1);
    expect(report.issues.some((i) => i.rule === "cooler_cpu_socket" && i.status === "unknown")).toBe(true);
  });

  it("flags GPU length clearance and form factor violations", () => {
    const report = evaluateCompatibility([b650m, longGpu, smallCase]);
    expect(report.overallStatus).toBe("incompatible");
    expect(report.issues.some((i) => i.rule === "motherboard_case_form_factor" && i.status === "incompatible")).toBe(true);
    expect(report.issues.some((i) => i.rule === "gpu_case_clearance" && i.status === "incompatible")).toBe(true);
  });

  it("flags insufficient PSU headroom for heavy GPU", () => {
    const report = evaluateCompatibility([r5, longGpu, smallPsu]);
    expect(report.issues.some((i) => i.rule === "psu_headroom" && i.status !== "compatible")).toBe(true);
  });

  it("evaluates candidate compatibility hints accurately", () => {
    const hint = evaluateCandidateCompatibility([r5], b760mDdr4);
    expect(hint.status).toBe("incompatible");
    expect(hint.reason).toContain("AM5");
  });
});
