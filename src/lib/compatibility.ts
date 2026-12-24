import type {
  CompatibilityIssue,
  CompatibilityReport,
  CompatibilityStatus,
  ComponentCategory,
  ProductCompatibilityHint,
  ProductSpecs,
} from "@/types";
import { CORE_BUILD_CATEGORIES } from "@/types";

export interface CompatibilityItemInput {
  category: ComponentCategory;
  name: string;
  brand: string;
  specs: ProductSpecs;
  quantity: number;
}

const REQUIRED_BUILD_CATEGORIES: ComponentCategory[] = [
  "cpu",
  "motherboard",
  "ram",
  "storage",
  "psu",
  "case",
];

const BASE_SYSTEM_WATTS = 65;

export function estimateSystemWattage(items: CompatibilityItemInput[]): number {
  let total = BASE_SYSTEM_WATTS;
  for (const item of items) {
    const qty = Math.max(1, item.quantity);
    if (item.category === "cpu") {
      total += (item.specs.tdpWatts ?? 65) * 1.15;
    } else if (item.category === "gpu") {
      total += item.specs.tdpWatts ?? 150;
    } else if (item.category === "ram") {
      const modules = item.specs.modules ?? 2;
      total += modules * 5 * qty;
    } else if (item.category === "storage") {
      const t = item.specs.storageType;
      total += (t === "HDD" ? 10 : t === "External USB" ? 0 : 6) * qty;
    } else if (item.category === "cooler") {
      total += item.specs.coolerType === "AIO" ? 18 : 6;
    }
  }
  return Math.round(total);
}

export function evaluateCompatibility(items: CompatibilityItemInput[]): CompatibilityReport {
  const issues: CompatibilityIssue[] = [];

  const cpu = items.find((i) => i.category === "cpu");
  const mobo = items.find((i) => i.category === "motherboard");
  const cooler = items.find((i) => i.category === "cooler");
  const gpu = items.find((i) => i.category === "gpu");
  const psu = items.find((i) => i.category === "psu");
  const pcCase = items.find((i) => i.category === "case");
  const ramItems = items.filter((i) => i.category === "ram");
  const storageItems = items.filter((i) => i.category === "storage");

  const estimatedWattage = estimateSystemWattage(items);
  const recommendedPsuWatts = Math.ceil((estimatedWattage * 1.25) / 50) * 50;

  // 1. CPU <-> Motherboard Socket
  if (cpu && mobo) {
    if (!cpu.specs.socket || !mobo.specs.socket) {
      issues.push({
        id: "cpu-mobo-socket-unknown",
        rule: "cpu_motherboard_socket",
        status: "unknown",
        title: "Socket verification needed",
        detail: "Missing socket spec on the selected CPU or motherboard. Verify before ordering.",
        categories: ["cpu", "motherboard"],
      });
    } else if (cpu.specs.socket !== mobo.specs.socket) {
      issues.push({
        id: "cpu-mobo-socket-mismatch",
        rule: "cpu_motherboard_socket",
        status: "incompatible",
        title: "CPU & motherboard socket mismatch",
        detail: `${cpu.name} uses ${cpu.specs.socket}, while ${mobo.name} has an ${mobo.specs.socket} socket.`,
        categories: ["cpu", "motherboard"],
      });
    } else {
      issues.push({
        id: "cpu-mobo-socket-ok",
        rule: "cpu_motherboard_socket",
        status: "compatible",
        title: `Socket match (${cpu.specs.socket})`,
        detail: `${cpu.name} fits ${mobo.name}.`,
        categories: ["cpu", "motherboard"],
      });
    }
  }

  // 2. RAM <-> Motherboard DDR Generation & Slots
  if (mobo && ramItems.length > 0) {
    let totalModules = 0;
    let totalGb = 0;
    for (const r of ramItems) {
      const qty = Math.max(1, r.quantity);
      totalModules += (r.specs.modules ?? 0) * qty;
      totalGb += (r.specs.capacityGb ?? 0) * qty;

      if (!mobo.specs.memoryType || !r.specs.memoryType) {
        issues.push({
          id: `ram-ddr-unknown-${r.name}`,
          rule: "ram_motherboard_type",
          status: "unknown",
          title: "Memory generation needs verification",
          detail: `Could not confirm DDR generation between ${r.name} and ${mobo.name}.`,
          categories: ["ram", "motherboard"],
        });
      } else if (r.specs.memoryType !== mobo.specs.memoryType) {
        issues.push({
          id: `ram-ddr-mismatch-${r.name}`,
          rule: "ram_motherboard_type",
          status: "incompatible",
          title: "RAM type incompatible with motherboard",
          detail: `${r.name} is ${r.specs.memoryType}, but ${mobo.name} supports ${mobo.specs.memoryType} only.`,
          categories: ["ram", "motherboard"],
        });
      }
    }

    if (mobo.specs.memorySlots && totalModules > mobo.specs.memorySlots) {
      issues.push({
        id: "ram-slots-exceeded",
        rule: "ram_slot_count",
        status: "incompatible",
        title: "Not enough RAM slots",
        detail: `Selected memory uses ${totalModules} sticks, but ${mobo.name} only has ${mobo.specs.memorySlots} DIMM slots.`,
        categories: ["ram", "motherboard"],
      });
    } else if (mobo.specs.maxMemoryGb && totalGb > mobo.specs.maxMemoryGb) {
      issues.push({
        id: "ram-capacity-exceeded",
        rule: "ram_max_capacity",
        status: "incompatible",
        title: "Memory capacity exceeds board limit",
        detail: `Total ${totalGb}GB exceeds ${mobo.name}'s ${mobo.specs.maxMemoryGb}GB maximum.`,
        categories: ["ram", "motherboard"],
      });
    } else if (
      ramItems.every((r) => r.specs.memoryType && r.specs.memoryType === mobo.specs.memoryType)
    ) {
      issues.push({
        id: "ram-mobo-ok",
        rule: "ram_motherboard_type",
        status: "compatible",
        title: `Memory match (${mobo.specs.memoryType})`,
        detail: `${totalGb}GB across ${totalModules || "kit"} DIMM slot(s) fits ${mobo.name}.`,
        categories: ["ram", "motherboard"],
      });
    }
  }

  // 3. Motherboard <-> Case Form Factor
  if (mobo && pcCase) {
    if (!mobo.specs.formFactor || !pcCase.specs.supportedFormFactors) {
      issues.push({
        id: "mobo-case-unknown",
        rule: "motherboard_case_form_factor",
        status: "unknown",
        title: "Case form-factor clearance unknown",
        detail: `Verify whether ${mobo.name} fits inside ${pcCase.name}.`,
        categories: ["motherboard", "case"],
      });
    } else if (!pcCase.specs.supportedFormFactors.includes(mobo.specs.formFactor)) {
      issues.push({
        id: "mobo-case-mismatch",
        rule: "motherboard_case_form_factor",
        status: "incompatible",
        title: "Motherboard does not fit case",
        detail: `${mobo.name} is ${mobo.specs.formFactor}, but ${pcCase.name} supports ${pcCase.specs.supportedFormFactors.join(", ")}.`,
        categories: ["motherboard", "case"],
      });
    } else {
      issues.push({
        id: "mobo-case-ok",
        rule: "motherboard_case_form_factor",
        status: "compatible",
        title: `Case supports ${mobo.specs.formFactor}`,
        detail: `${mobo.name} mounts cleanly in ${pcCase.name}.`,
        categories: ["motherboard", "case"],
      });
    }
  }

  // 4. GPU <-> Case Length Clearance
  if (gpu && pcCase) {
    if (!gpu.specs.lengthMm || !pcCase.specs.maxGpuLengthMm) {
      issues.push({
        id: "gpu-case-unknown",
        rule: "gpu_case_clearance",
        status: "unknown",
        title: "GPU length clearance needs verification",
        detail: `Length data missing for ${gpu.name} or ${pcCase.name}.`,
        categories: ["gpu", "case"],
      });
    } else if (gpu.specs.lengthMm > pcCase.specs.maxGpuLengthMm) {
      issues.push({
        id: "gpu-case-too-long",
        rule: "gpu_case_clearance",
        status: "incompatible",
        title: "GPU is too long for this case",
        detail: `${gpu.name} is ${gpu.specs.lengthMm}mm long, exceeding ${pcCase.name}'s ${pcCase.specs.maxGpuLengthMm}mm max GPU clearance.`,
        categories: ["gpu", "case"],
      });
    } else {
      const margin = pcCase.specs.maxGpuLengthMm - gpu.specs.lengthMm;
      issues.push({
        id: "gpu-case-ok",
        rule: "gpu_case_clearance",
        status: "compatible",
        title: `GPU clearance OK (${margin}mm spare)`,
        detail: `${gpu.name} (${gpu.specs.lengthMm}mm) fits ${pcCase.name} (max ${pcCase.specs.maxGpuLengthMm}mm).`,
        categories: ["gpu", "case"],
      });
    }
  }

  // 5. CPU <-> Cooler Socket Support (intentionally triggers "unknown" on demo cooler missing specs!)
  if (cooler && cpu) {
    if (!cooler.specs.supportedSockets || cooler.specs.supportedSockets.length === 0) {
      issues.push({
        id: "cooler-socket-unknown",
        rule: "cooler_cpu_socket",
        status: "unknown",
        title: "Cooler bracket compatibility unknown",
        detail: `${cooler.name} is missing structured socket-bracket data for ${cpu.specs.socket ?? "this CPU"}. Verify mounting kit before purchase.`,
        categories: ["cooler", "cpu"],
      });
    } else if (cpu.specs.socket && !cooler.specs.supportedSockets.includes(cpu.specs.socket)) {
      issues.push({
        id: "cooler-socket-mismatch",
        rule: "cooler_cpu_socket",
        status: "incompatible",
        title: "Cooler does not support CPU socket",
        detail: `${cooler.name} supports ${cooler.specs.supportedSockets.join(", ")}, not ${cpu.specs.socket}.`,
        categories: ["cooler", "cpu"],
      });
    } else {
      issues.push({
        id: "cooler-socket-ok",
        rule: "cooler_cpu_socket",
        status: "compatible",
        title: `Cooler supports ${cpu.specs.socket}`,
        detail: `${cooler.name} includes mounting support for ${cpu.name}.`,
        categories: ["cooler", "cpu"],
      });
    }
  }

  // 6. Cooler <-> Case Height / Radiator Clearance
  if (cooler && pcCase) {
    if (cooler.specs.coolerType === "Air") {
      if (!cooler.specs.heightMm || !pcCase.specs.maxCoolerHeightMm) {
        issues.push({
          id: "cooler-height-unknown",
          rule: "cooler_case_clearance",
          status: "unknown",
          title: "Cooler height clearance unknown",
          detail: `Verify cooler height against ${pcCase.name} side-panel limit.`,
          categories: ["cooler", "case"],
        });
      } else if (cooler.specs.heightMm > pcCase.specs.maxCoolerHeightMm) {
        issues.push({
          id: "cooler-height-exceeded",
          rule: "cooler_case_clearance",
          status: "incompatible",
          title: "Air cooler too tall for case",
          detail: `${cooler.name} is ${cooler.specs.heightMm}mm tall, exceeding ${pcCase.name}'s ${pcCase.specs.maxCoolerHeightMm}mm clearance.`,
          categories: ["cooler", "case"],
        });
      } else {
        issues.push({
          id: "cooler-height-ok",
          rule: "cooler_case_clearance",
          status: "compatible",
          title: "Cooler height fits case",
          detail: `${cooler.name} (${cooler.specs.heightMm}mm) clears ${pcCase.name} (max ${pcCase.specs.maxCoolerHeightMm}mm).`,
          categories: ["cooler", "case"],
        });
      }
    } else if (cooler.specs.coolerType === "AIO") {
      if (!cooler.specs.radiatorMm || !pcCase.specs.maxRadiatorMm) {
        issues.push({
          id: "cooler-rad-unknown",
          rule: "cooler_case_clearance",
          status: "unknown",
          title: "Radiator mount clearance unknown",
          detail: `Verify ${cooler.specs.radiatorMm ?? "AIO"}mm radiator support inside ${pcCase.name}.`,
          categories: ["cooler", "case"],
        });
      } else if (cooler.specs.radiatorMm > pcCase.specs.maxRadiatorMm) {
        issues.push({
          id: "cooler-rad-exceeded",
          rule: "cooler_case_clearance",
          status: "incompatible",
          title: "AIO radiator too large for case",
          detail: `${cooler.name} uses a ${cooler.specs.radiatorMm}mm radiator, exceeding ${pcCase.name}'s ${pcCase.specs.maxRadiatorMm}mm support.`,
          categories: ["cooler", "case"],
        });
      } else {
        issues.push({
          id: "cooler-rad-ok",
          rule: "cooler_case_clearance",
          status: "compatible",
          title: `Radiator fits (${cooler.specs.radiatorMm}mm)`,
          detail: `${pcCase.name} supports up to ${pcCase.specs.maxRadiatorMm}mm radiators.`,
          categories: ["cooler", "case"],
        });
      }
    }
  }

  // 7. PSU Wattage & Headroom
  let psuWattage: number | null = null;
  let psuHeadroomWatts: number | null = null;
  if (psu) {
    psuWattage = psu.specs.wattage ?? null;
    if (!psuWattage) {
      issues.push({
        id: "psu-wattage-unknown",
        rule: "psu_headroom",
        status: "unknown",
        title: "PSU wattage missing",
        detail: `Could not verify wattage capacity for ${psu.name}.`,
        categories: ["psu"],
      });
    } else {
      psuHeadroomWatts = psuWattage - estimatedWattage;
      if (psuWattage < estimatedWattage) {
        issues.push({
          id: "psu-insufficient",
          rule: "psu_headroom",
          status: "incompatible",
          title: "Power supply wattage insufficient",
          detail: `Estimated system peak is ${estimatedWattage}W, exceeding ${psu.name}'s ${psuWattage}W rating. Recommended: ${recommendedPsuWatts}W+.`,
          categories: ["psu", "gpu", "cpu"],
        });
      } else if (psuWattage < recommendedPsuWatts) {
        issues.push({
          id: "psu-low-headroom",
          rule: "psu_headroom",
          status: "unknown",
          title: "Tight PSU headroom (needs verification)",
          detail: `${psu.name} (${psuWattage}W) covers ${estimatedWattage}W, but falls under the conservative ${recommendedPsuWatts}W headroom target.`,
          categories: ["psu"],
        });
      } else {
        issues.push({
          id: "psu-ok",
          rule: "psu_headroom",
          status: "compatible",
          title: `Healthy PSU headroom (+${psuHeadroomWatts}W)`,
          detail: `${psu.name} (${psuWattage}W) comfortably covers the estimated ${estimatedWattage}W draw.`,
          categories: ["psu"],
        });
      }
    }
  }

  // 8. Storage M.2 slots & External drive warning
  if (mobo && storageItems.length > 0) {
    const nvmeCount = storageItems
      .filter((s) => s.specs.storageType === "NVMe M.2")
      .reduce((acc, s) => acc + Math.max(1, s.quantity), 0);
    if (mobo.specs.m2Slots && nvmeCount > mobo.specs.m2Slots) {
      issues.push({
        id: "storage-m2-exceeded",
        rule: "storage_m2_slots",
        status: "incompatible",
        title: "Not enough M.2 slots",
        detail: `${nvmeCount} NVMe M.2 drives selected, but ${mobo.name} only has ${mobo.specs.m2Slots} M.2 slot(s).`,
        categories: ["storage", "motherboard"],
      });
    }
    const externalDrives = storageItems.filter((s) => s.specs.internal === false);
    if (externalDrives.length > 0) {
      issues.push({
        id: "storage-external-notice",
        rule: "storage_internal_os",
        status: "unknown",
        title: "External drive selected",
        detail: `${externalDrives.map((d) => d.name).join(", ")} connects over USB — make sure you also have an internal boot drive.`,
        categories: ["storage"],
      });
    }
  }

  // 9. Missing integrated graphics warning when no GPU is chosen
  if (cpu && !gpu && cpu.specs.integratedGraphics === false) {
    issues.push({
      id: "cpu-no-igpu",
      rule: "display_output",
      status: "unknown",
      title: "No display output detected",
      detail: `${cpu.name} does not include integrated graphics. Add a dedicated GPU for video output.`,
      categories: ["cpu", "gpu"],
    });
  }

  const missingRequired = REQUIRED_BUILD_CATEGORIES.filter(
    (cat) => !items.some((i) => i.category === cat)
  );

  const errorCount = issues.filter((i) => i.status === "incompatible").length;
  const warningCount = issues.filter((i) => i.status === "unknown").length;
  const compatibleCount = issues.filter((i) => i.status === "compatible").length;

  let overallStatus: CompatibilityStatus = "compatible";
  if (errorCount > 0) {
    overallStatus = "incompatible";
  } else if (warningCount > 0) {
    overallStatus = "unknown";
  }

  return {
    overallStatus,
    compatibleCount,
    warningCount,
    errorCount,
    issues,
    estimatedWattage,
    recommendedPsuWatts,
    psuWattage,
    psuHeadroomWatts,
    missingRequired,
  };
}

/**
 * Evaluates a single candidate product against an existing build (replacing same non-multi category).
 */
export function evaluateCandidateCompatibility(
  existingItems: CompatibilityItemInput[],
  candidate: CompatibilityItemInput
): ProductCompatibilityHint {
  const allowMultiple =
    candidate.category === "ram" ||
    candidate.category === "storage" ||
    candidate.category === "monitor" ||
    candidate.category === "peripheral";

  const filtered = allowMultiple
    ? existingItems.filter(
        (i) => !(i.category === candidate.category && i.name === candidate.name)
      )
    : existingItems.filter((i) => i.category !== candidate.category);

  const report = evaluateCompatibility([...filtered, candidate]);

  const relevant = report.issues.filter((issue) =>
    issue.categories.includes(candidate.category)
  );

  const err = relevant.find((i) => i.status === "incompatible");
  if (err) {
    return { status: "incompatible", reason: err.detail };
  }
  const warn = relevant.find((i) => i.status === "unknown");
  if (warn) {
    return { status: "unknown", reason: warn.detail };
  }
  const ok = relevant.find((i) => i.status === "compatible");
  if (ok) {
    return { status: "compatible", reason: ok.title };
  }

  if (CORE_BUILD_CATEGORIES.includes(candidate.category)) {
    return { status: "compatible", reason: "No conflicts with selected parts" };
  }
  return { status: "compatible", reason: "Universal compatibility" };
}
