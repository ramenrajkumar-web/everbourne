/* Everbourne — catalogue data and urn illustrations.
   EVERYTHING in PRODUCTS is placeholder content: replace names, prices,
   sizes, descriptions and Amazon links with your real listings. */

// TODO: replace with your Amazon storefront URL.
const AMAZON_STORE_URL = "#";

const CATEGORIES = [
  { id: "adult", name: "Adult urns", note: "Full-size, around 200 cubic inches" },
  { id: "keepsake", name: "Keepsake urns", note: "Small urns for sharing among family" },
  { id: "companion", name: "Companion urns", note: "Made for two, side by side" },
  { id: "pet", name: "Pet urns", note: "For the ones who were family too" },
];

const PRODUCTS = [
  {
    id: "aurelia", name: "Aurelia", category: "adult", shape: "classic", finish: "pearl",
    finishName: "Pearl white", price: 89, capacity: 200, height: 10.5, width: 6.2,
    material: "Aluminium, hand-finished", tint: "#E3DFD2",
    blurb: "A soft pearl finish with a single brushed-gold band. Quiet, classic, and made to sit comfortably in any room.",
    amazon: "#",
  },
  {
    id: "halden", name: "Halden", category: "adult", shape: "cylinder", finish: "black",
    finishName: "Matte black", price: 79, capacity: 200, height: 9.8, width: 5.9,
    material: "Aluminium, matte coat", tint: "#D5D2C8",
    blurb: "Clean lines and a matte black surface. A modern form for a life that never needed ornament.",
    amazon: "#",
  },
  {
    id: "marlowe", name: "Marlowe", category: "adult", shape: "classic", finish: "midnight",
    finishName: "Midnight blue", price: 95, capacity: 210, height: 10.8, width: 6.4,
    material: "Brass, lacquered", tint: "#D9DCE0",
    blurb: "Deep midnight blue with a silver band, like the last light over water.",
    amazon: "#",
  },
  {
    id: "senna", name: "Senna", category: "adult", shape: "round", finish: "sage",
    finishName: "Sage green", price: 99, capacity: 200, height: 8.6, width: 7.4,
    material: "Ceramic, satin glaze", tint: "#DCE0D5",
    blurb: "A rounded, grounded shape in sage green. Calm to look at, reassuring to hold.",
    amazon: "#",
  },
  {
    id: "wren", name: "Wren", category: "keepsake", shape: "classic", finish: "rose",
    finishName: "Dusty rose", price: 29, capacity: 3, height: 2.9, width: 1.8,
    material: "Brass, lacquered", tint: "#EADDD7",
    blurb: "A small keepsake that fits in the palm, for sharing a portion of ashes among family.",
    amazon: "#",
  },
  {
    id: "tolan", name: "Tolan", category: "keepsake", shape: "cylinder", finish: "bronze",
    finishName: "Aged bronze", price: 32, capacity: 5, height: 3.2, width: 2.1,
    material: "Brass, aged finish", tint: "#E2D8C8",
    blurb: "A compact bronze keepsake with a secure threaded lid.",
    amazon: "#",
  },
  {
    id: "duet", name: "Duet", category: "companion", shape: "round", finish: "pewter",
    finishName: "Brushed pewter", price: 159, capacity: 400, height: 10.9, width: 9.3,
    material: "Aluminium, brushed", tint: "#DCDDDB",
    blurb: "A double-capacity urn for two people who belong together.",
    amazon: "#",
  },
  {
    id: "bramble", name: "Bramble", category: "pet", shape: "tapered", finish: "sand",
    finishName: "Warm sand", price: 49, capacity: 45, height: 5.6, width: 3.9,
    material: "Aluminium, satin coat", tint: "#E8E0CE",
    blurb: "A gentle tapered urn for a much-loved companion, sized for pets up to about 45 lb.",
    amazon: "#",
  },
];

/* ---------- Urn illustrations (stand-ins until product photos are added) ---------- */

const FINISHES = {
  pearl:    { d: "#b3ad9d", m: "#e9e5d9", l: "#fffdf6", a: "#b08d57" },
  black:    { d: "#0d0d0c", m: "#2a2927", l: "#62605a", a: "#b08d57" },
  midnight: { d: "#0e1829", m: "#22365a", l: "#627faf", a: "#cfd3d8" },
  sage:     { d: "#4a5746", m: "#869480", l: "#c6d0bf", a: "#ece8dc" },
  rose:     { d: "#8a6561", m: "#c9a39d", l: "#f2dcd6", a: "#fff7ef" },
  bronze:   { d: "#46321d", m: "#8a6a43", l: "#d6b687", a: "#2a1e12" },
  pewter:   { d: "#515457", m: "#94989b", l: "#e2e5e6", a: "#3a3c3e" },
  sand:     { d: "#948062", m: "#cdbb9b", l: "#f4ead5", a: "#7a6240" },
};

const SHAPES = {
  classic: {
    body: "M72 72 C28 92 24 172 62 228 L138 228 C176 172 172 92 128 72 Z",
    lid: "M64 72 C66 46 134 46 136 72 Z", knob: [100, 43, 10, 8], band: 116,
  },
  round: {
    body: "M100 84 C150 84 176 118 176 158 C176 200 146 230 100 230 C54 230 24 200 24 158 C24 118 50 84 100 84 Z",
    lid: "M64 92 C70 62 130 62 136 92 Z", knob: [100, 62, 9, 7], band: 152,
  },
  cylinder: {
    body: "M52 78 H148 V220 Q148 230 138 230 H62 Q52 230 52 220 Z",
    lid: "M48 54 Q48 48 54 48 H146 Q152 48 152 54 V78 H48 Z", knob: null, band: 98,
  },
  tapered: {
    body: "M60 70 H140 C152 126 142 192 126 230 H74 C58 192 48 126 60 70 Z",
    lid: "M56 54 Q56 50 60 50 H140 Q144 50 144 54 V70 H56 Z", knob: [100, 45, 8, 6], band: 108,
  },
};

let urnCount = 0;

function urnSVG(shape, finish) {
  const s = SHAPES[shape] || SHAPES.classic;
  const f = FINISHES[finish] || FINISHES.pearl;
  const id = "urn" + urnCount++;
  const knob = s.knob
    ? `<ellipse cx="${s.knob[0]}" cy="${s.knob[1]}" rx="${s.knob[2]}" ry="${s.knob[3]}" fill="url(#${id}g)"/>`
    : "";
  return `<svg class="urn" viewBox="0 0 200 250" role="img" aria-label="Urn illustration">
  <defs>
    <linearGradient id="${id}g" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="${f.d}"/><stop offset=".27" stop-color="${f.l}"/>
      <stop offset=".52" stop-color="${f.m}"/><stop offset="1" stop-color="${f.d}"/>
    </linearGradient>
    <radialGradient id="${id}s"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <clipPath id="${id}c"><path d="${s.body}"/></clipPath>
  </defs>
  <ellipse cx="100" cy="232" rx="86" ry="11" fill="url(#${id}s)"/>
  <path d="${s.body}" fill="url(#${id}g)"/>
  <g clip-path="url(#${id}c)">
    <rect x="0" y="${s.band}" width="200" height="5" fill="${f.a}" opacity=".9"/>
    <rect x="0" y="${s.band + 9}" width="200" height="1.4" fill="${f.a}" opacity=".7"/>
  </g>
  <path d="${s.lid}" fill="url(#${id}g)" stroke="rgba(0,0,0,.22)" stroke-width=".8"/>
  ${knob}
</svg>`;
}

const money = (n) => "$" + n.toFixed(2).replace(/\.00$/, "");
const categoryName = (id) => (CATEGORIES.find((c) => c.id === id) || {}).name || "";
