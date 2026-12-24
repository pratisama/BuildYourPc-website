import fs from "node:fs";
import path from "node:path";

const outDir = path.join(process.cwd(), "public", "images");
fs.mkdirSync(outDir, { recursive: true });

const configs = {
  cpu: {
    count: 6,
    accent: "#56D6B0",
    label: "CPU",
    draw: (a, i) => `
      <rect x="82" y="42" width="116" height="116" rx="10" fill="#141922" stroke="#435061" stroke-width="2"/>
      <rect x="96" y="56" width="88" height="88" rx="6" fill="#222A35" stroke="${a}" stroke-width="1.5" stroke-opacity="0.8"/>
      <rect x="116" y="76" width="48" height="48" rx="4" fill="#101318" stroke="#303946" stroke-width="1.5"/>
      <line x1="126" y1="90" x2="154" y2="90" stroke="${a}" stroke-width="2"/>
      <line x1="126" y1="100" x2="148" y2="100" stroke="#A3ADBA" stroke-width="1.5" stroke-opacity="0.7"/>
      <line x1="126" y1="110" x2="142" y2="110" stroke="#7C8A9C" stroke-width="1.5" stroke-opacity="0.6"/>
      <circle cx="90" cy="50" r="2.5" fill="${a}" opacity="${i % 2 === 0 ? 1 : 0.6}"/>`,
  },
  mobo: {
    count: 6,
    accent: "#8B9CF7",
    label: "MOBO",
    draw: (a) => `
      <rect x="78" y="34" width="124" height="132" rx="8" fill="#141922" stroke="#435061" stroke-width="2"/>
      <rect x="92" y="48" width="38" height="38" rx="4" fill="#222A35" stroke="${a}" stroke-width="1.5"/>
      <rect x="142" y="48" width="10" height="48" rx="2" fill="#222A35" stroke="#435061"/>
      <rect x="158" y="48" width="10" height="48" rx="2" fill="#222A35" stroke="#435061"/>
      <rect x="174" y="48" width="10" height="48" rx="2" fill="#222A35" stroke="${a}" stroke-opacity="0.7"/>
      <rect x="92" y="108" width="88" height="9" rx="2" fill="#222A35" stroke="${a}" stroke-width="1.5"/>
      <rect x="92" y="128" width="66" height="8" rx="2" fill="#222A35" stroke="#435061"/>
      <rect x="166" y="128" width="22" height="22" rx="3" fill="#222A35" stroke="#435061"/>
      <rect x="92" y="146" width="52" height="6" rx="2" fill="#303946"/>`,
  },
  cooler: {
    count: 5,
    accent: "#56D6B0",
    label: "COOLER",
    draw: (a, i) =>
      i === 4
        ? `
      <rect x="60" y="64" width="160" height="42" rx="6" fill="#141922" stroke="#435061" stroke-width="2"/>
      <circle cx="94" cy="85" r="14" fill="#222A35" stroke="${a}" stroke-width="1.5"/>
      <circle cx="140" cy="85" r="14" fill="#222A35" stroke="${a}" stroke-width="1.5"/>
      <circle cx="186" cy="85" r="14" fill="#222A35" stroke="${a}" stroke-width="1.5"/>
      <path d="M110 106 C110 132, 128 132, 134 142" fill="none" stroke="#435061" stroke-width="4" stroke-linecap="round"/>
      <rect x="126" y="136" width="28" height="20" rx="4" fill="#222A35" stroke="${a}" stroke-width="1.5"/>`
        : `
      <rect x="98" y="42" width="84" height="106" rx="8" fill="#141922" stroke="#435061" stroke-width="2"/>
      <circle cx="140" cy="95" r="32" fill="#222A35" stroke="${a}" stroke-width="1.5"/>
      <circle cx="140" cy="95" r="10" fill="#101318" stroke="#435061"/>
      <line x1="140" y1="65" x2="140" y2="85" stroke="${a}" stroke-width="1.5"/>
      <line x1="140" y1="105" x2="140" y2="125" stroke="${a}" stroke-width="1.5"/>
      <line x1="110" y1="95" x2="130" y2="95" stroke="${a}" stroke-width="1.5"/>
      <line x1="150" y1="95" x2="170" y2="95" stroke="${a}" stroke-width="1.5"/>
      <rect x="114" y="148" width="52" height="10" rx="2" fill="#303946"/>`,
  },
  ram: {
    count: 6,
    accent: "#8B9CF7",
    label: "RAM",
    draw: (a) => `
      <rect x="52" y="66" width="176" height="30" rx="4" fill="#141922" stroke="#435061" stroke-width="2"/>
      <rect x="62" y="72" width="156" height="10" rx="2" fill="#222A35" stroke="${a}" stroke-width="1.2"/>
      <rect x="62" y="96" width="70" height="4" rx="1" fill="#E8B96B" opacity="0.7"/>
      <rect x="140" y="96" width="78" height="4" rx="1" fill="#E8B96B" opacity="0.7"/>
      <rect x="52" y="110" width="176" height="30" rx="4" fill="#141922" stroke="#435061" stroke-width="2"/>
      <rect x="62" y="116" width="156" height="10" rx="2" fill="#222A35" stroke="${a}" stroke-width="1.2"/>
      <rect x="62" y="140" width="70" height="4" rx="1" fill="#E8B96B" opacity="0.7"/>
      <rect x="140" y="140" width="78" height="4" rx="1" fill="#E8B96B" opacity="0.7"/>`,
  },
  gpu: {
    count: 6,
    accent: "#56D6B0",
    label: "GPU",
    draw: (a, i) => `
      <rect x="40" y="64" width="200" height="72" rx="8" fill="#141922" stroke="#435061" stroke-width="2"/>
      <rect x="50" y="74" width="180" height="52" rx="5" fill="#1B222C" stroke="#303946"/>
      ${
        i >= 4
          ? `<circle cx="84" cy="100" r="20" fill="#222A35" stroke="${a}" stroke-width="1.5"/>
             <circle cx="140" cy="100" r="20" fill="#222A35" stroke="${a}" stroke-width="1.5"/>
             <circle cx="196" cy="100" r="20" fill="#222A35" stroke="${a}" stroke-width="1.5"/>`
          : `<circle cx="102" cy="100" r="22" fill="#222A35" stroke="${a}" stroke-width="1.5"/>
             <circle cx="178" cy="100" r="22" fill="#222A35" stroke="${a}" stroke-width="1.5"/>`
      }
      <rect x="62" y="136" width="96" height="6" rx="2" fill="#E8B96B" opacity="0.65"/>`,
  },
  storage: {
    count: 6,
    accent: "#8B9CF7",
    label: "STORAGE",
    draw: (a, i) =>
      i === 5
        ? `
      <rect x="86" y="42" width="108" height="118" rx="10" fill="#141922" stroke="#435061" stroke-width="2"/>
      <rect x="102" y="58" width="76" height="86" rx="6" fill="#222A35" stroke="${a}" stroke-width="1.5"/>
      <circle cx="140" cy="96" r="24" fill="#141922" stroke="#435061"/>
      <circle cx="140" cy="96" r="6" fill="${a}"/>`
        : i === 6
          ? `
      <rect x="92" y="48" width="96" height="106" rx="12" fill="#141922" stroke="${a}" stroke-width="2"/>
      <line x1="112" y1="74" x2="168" y2="74" stroke="#435061" stroke-width="2"/>
      <line x1="112" y1="90" x2="168" y2="90" stroke="#435061" stroke-width="2"/>
      <line x1="112" y1="106" x2="168" y2="106" stroke="#435061" stroke-width="2"/>
      <rect x="128" y="154" width="24" height="8" rx="2" fill="${a}" opacity="0.8"/>`
          : `
      <rect x="48" y="76" width="184" height="48" rx="5" fill="#141922" stroke="#435061" stroke-width="2"/>
      <rect x="64" y="86" width="42" height="28" rx="3" fill="#222A35" stroke="${a}" stroke-width="1.5"/>
      <rect x="116" y="86" width="42" height="28" rx="3" fill="#222A35" stroke="#435061"/>
      <rect x="168" y="86" width="42" height="28" rx="3" fill="#222A35" stroke="#435061"/>
      <rect x="48" y="92" width="6" height="16" rx="1" fill="#E8B96B" opacity="0.7"/>`,
  },
  psu: {
    count: 6,
    accent: "#E8B96B",
    label: "PSU",
    draw: (a) => `
      <rect x="68" y="48" width="144" height="104" rx="8" fill="#141922" stroke="#435061" stroke-width="2"/>
      <circle cx="122" cy="100" r="34" fill="#222A35" stroke="${a}" stroke-width="1.5"/>
      <circle cx="122" cy="100" r="10" fill="#101318" stroke="#435061"/>
      <rect x="170" y="68" width="24" height="16" rx="2" fill="#222A35" stroke="#435061"/>
      <rect x="170" y="92" width="24" height="16" rx="2" fill="#222A35" stroke="${a}" stroke-opacity="0.8"/>
      <rect x="170" y="116" width="24" height="16" rx="2" fill="#222A35" stroke="#435061"/>`,
  },
  case: {
    count: 5,
    accent: "#56D6B0",
    label: "CASE",
    draw: (a, i) => `
      <rect x="${i === 5 ? 98 : 84}" y="${i === 5 ? 56 : 32}" width="${i === 5 ? 84 : 112}" height="${i === 5 ? 96 : 136}" rx="10" fill="#141922" stroke="#435061" stroke-width="2"/>
      <rect x="${i === 5 ? 108 : 96}" y="${i === 5 ? 66 : 44}" width="${i === 5 ? 64 : 62}" height="${i === 5 ? 76 : 112}" rx="4" fill="#1B222C" stroke="#303946"/>
      ${
        i === 5
          ? `<circle cx="140" cy="104" r="20" fill="#222A35" stroke="${a}" stroke-width="1.5"/>`
          : `<circle cx="176" cy="70" r="10" fill="#222A35" stroke="${a}" stroke-width="1.2"/>
             <circle cx="176" cy="100" r="10" fill="#222A35" stroke="${a}" stroke-width="1.2"/>
             <circle cx="176" cy="130" r="10" fill="#222A35" stroke="${a}" stroke-width="1.2"/>`
      }`,
  },
  monitor: {
    count: 5,
    accent: "#8B9CF7",
    label: "DISPLAY",
    draw: (a) => `
      <rect x="46" y="42" width="188" height="106" rx="8" fill="#141922" stroke="#435061" stroke-width="2"/>
      <rect x="54" y="50" width="172" height="90" rx="4" fill="#1B222C" stroke="${a}" stroke-width="1" stroke-opacity="0.6"/>
      <line x1="140" y1="148" x2="140" y2="164" stroke="#435061" stroke-width="6"/>
      <line x1="106" y1="166" x2="174" y2="166" stroke="${a}" stroke-width="3" stroke-linecap="round"/>`,
  },
  peripheral: {
    count: 5,
    accent: "#56D6B0",
    label: "GEAR",
    draw: (a, i) =>
      i === 2 || i === 3
        ? `
      <rect x="110" y="44" width="60" height="112" rx="30" fill="#141922" stroke="#435061" stroke-width="2"/>
      <line x1="140" y1="44" x2="140" y2="86" stroke="${a}" stroke-width="2"/>
      <rect x="136" y="64" width="8" height="18" rx="4" fill="${a}"/>`
        : i === 4
          ? `
      <path d="M88 118 A52 52 0 0 1 192 118" fill="none" stroke="#435061" stroke-width="8" stroke-linecap="round"/>
      <rect x="76" y="102" width="22" height="42" rx="10" fill="#222A35" stroke="${a}" stroke-width="1.5"/>
      <rect x="182" y="102" width="22" height="42" rx="10" fill="#222A35" stroke="${a}" stroke-width="1.5"/>`
          : `
      <rect x="44" y="72" width="192" height="60" rx="8" fill="#141922" stroke="#435061" stroke-width="2"/>
      <rect x="54" y="82" width="172" height="10" rx="2" fill="#222A35" stroke="${a}" stroke-width="1"/>
      <rect x="54" y="98" width="172" height="10" rx="2" fill="#222A35"/>
      <rect x="82" y="114" width="116" height="8" rx="2" fill="#222A35"/>`,
  },
};

for (const [cat, cfg] of Object.entries(configs)) {
  for (let i = 1; i <= cfg.count; i++) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 200" width="280" height="200" fill="none">
  <rect width="280" height="200" fill="#171C24"/>
  <rect x="0.5" y="0.5" width="279" height="199" fill="none" stroke="#28313E"/>
  ${cfg.draw(cfg.accent, i)}
  <text x="16" y="184" font-family="ui-monospace, SFMono-Regular, monospace" font-size="10" fill="#7C8A9C" letter-spacing="1.2">${cfg.label} // SAMPLE</text>
</svg>`;
    fs.writeFileSync(path.join(outDir, `${cat}-${i}.svg`), svg, "utf8");
  }
}

console.log("Generated hardware schematic SVGs in public/images/");
