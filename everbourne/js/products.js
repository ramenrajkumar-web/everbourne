/* Everbourne — catalogue data and urn illustrations.

   The range: four designs, each sold five ways.
     Urn (10 in) · Keepsake (3 in) · 1 + 1 · 1 + 4 · Set of 4 keepsakes

   STILL TO CONFIRM (marked "PLACEHOLDER" below): prices, the capacity of the
   10-inch urn, and the colours used in the drawings. */

/* Details typed once and used across the site.
   email: the address customers write to. Leave it as "" until you have one;
          the Contact section then says the details are being finalised.
          Example:  email: "hello@your-address.com"  */
const SITE = {
  email: "",
};

/* An event or holiday offer, shown on the home page (the moving band and the cards).
   on:    true while the event runs. false for the normal page.
   name:  the small line, for example "Memorial Day event"
   offer: the large line, for example "15% off sitewide"
   tag:   a few words added to each card, for example "15% off". Use "" for none.
   note:  an optional small line under the offer, for example "Ends May 31". Use "" for none.
   until: optional last day, written as "2027-05-31". After that day the page goes
          back to normal by itself. Use "" to switch it off by hand.
   The words below are only an EXAMPLE and show nothing while `on` is false.
   To look at the event page without switching it on, open  index.html?event=preview
   NOTE: this changes the words on the page only. It does not change any price. */
const EVENT = {
  on: false,
  name: "Holiday event",
  offer: "15% off sitewide",
  tag: "15% off",
  note: "",
  until: "",
};

const CATEGORIES = [
  { id: "urn", name: "Urns", note: "Full-size urns, 10 inches tall" },
  { id: "keepsake", name: "Keepsakes", note: "Small 3-inch urns, for keeping a portion close" },
  { id: "combo", name: "Combos", note: "An urn with matching keepsakes, or four keepsakes together" },
];

const URN_HEIGHT = 10; // inches
const KEEPSAKE_HEIGHT = 3; // inches
const URN_CAPACITY = 200; // cubic inches. PLACEHOLDER: the usual size for a 10-inch adult urn, please confirm.

/* The four designs. `shape`, `finish` and `tint` only control the stand-in drawing. */
const DESIGNS = [
  { id: "classic", name: "Classic", shape: "classic", finish: "pearl", tint: "#E3DFD2" },
  { id: "monar", name: "Monar", shape: "round", finish: "midnight", tint: "#D9DCE0" },
  { id: "tasty", name: "Tasty", shape: "tapered", finish: "bronze", tint: "#E2D8C8" },
  { id: "teardrop", name: "Teardrop", shape: "teardrop", finish: "sage", tint: "#DCE0D5" },
];

/* PLACEHOLDER prices in US dollars: replace with the real ones.
   To price one design differently, add e.g. `prices: { urn: 99 }` to that design above. */
const PRICES = { urn: 89, keepsake: 24, "1-1": 105, "1-4": 165, "4": 85 };

/* The five ways each design is sold. `layout` places the drawings: [centre x, base y, scale]. */
const FORMATS = [
  {
    id: "urn", category: "urn", label: "Urn", sub: `${URN_HEIGHT} in tall`,
    title: (n) => `${n} Urn`,
    blurb: (n) => `The ${n} Urn is a full-size urn, ${URN_HEIGHT} inches tall, made to be kept at home.`,
    specs: () => [
      ["Height", `${URN_HEIGHT} in`],
      ["Capacity", `About ${URN_CAPACITY} cubic inches`],
      ["Suitable for", `Body weight up to about ${URN_CAPACITY} lb`],
    ],
    layout: [[100, 232, 1]],
  },
  {
    id: "keepsake", category: "keepsake", label: "Keepsake", sub: `${KEEPSAKE_HEIGHT} in tall`,
    title: (n) => `${n} Keepsake`,
    blurb: (n) => `A ${KEEPSAKE_HEIGHT}-inch version of the ${n} Urn, for keeping a small portion of ashes close or sharing among family.`,
    specs: () => [
      ["Height", `${KEEPSAKE_HEIGHT} in`],
      ["Holds", "A small portion of ashes"],
    ],
    layout: [[100, 232, 0.5]],
  },
  {
    id: "1-1", category: "combo", label: "1 + 1", sub: "1 urn + 1 keepsake",
    title: (n) => `${n} Urn + Keepsake`,
    blurb: (n) => `One ${n} Urn and one matching ${n} Keepsake: the full-size urn for home, and a small one to keep close.`,
    specs: (n) => [
      ["In the box", `1 ${n} Urn, 1 ${n} Keepsake`],
      ["Urn height", `${URN_HEIGHT} in`],
      ["Keepsake height", `${KEEPSAKE_HEIGHT} in`],
      ["Urn capacity", `About ${URN_CAPACITY} cubic inches`],
    ],
    layout: [[84, 228, 0.84], [166, 236, 0.34]],
  },
  {
    id: "1-4", category: "combo", label: "1 + 4", sub: "1 urn + 4 keepsakes",
    title: (n) => `${n} Urn + 4 Keepsakes`,
    blurb: (n) => `One ${n} Urn with four matching keepsakes, so each member of the family can keep a part close.`,
    specs: (n) => [
      ["In the box", `1 ${n} Urn, 4 ${n} Keepsakes`],
      ["Urn height", `${URN_HEIGHT} in`],
      ["Keepsake height", `${KEEPSAKE_HEIGHT} in each`],
      ["Urn capacity", `About ${URN_CAPACITY} cubic inches`],
    ],
    layout: [[100, 204, 0.8], [31, 238, 0.27], [77, 238, 0.27], [123, 238, 0.27], [169, 238, 0.27]],
  },
  {
    id: "4", category: "combo", label: "Set of 4", sub: "4 keepsakes",
    title: (n) => `${n} Keepsakes, Set of 4`,
    blurb: (n) => `Four ${n} Keepsakes, each ${KEEPSAKE_HEIGHT} inches tall, for sharing among family.`,
    specs: (n) => [
      ["In the box", `4 ${n} Keepsakes`],
      ["Keepsake height", `${KEEPSAKE_HEIGHT} in each`],
      ["Each holds", "A small portion of ashes"],
    ],
    layout: [[32, 222, 0.38], [123, 222, 0.38], [77, 238, 0.38], [168, 238, 0.38]],
  },
];

/* Every product on the site: 4 designs x 5 formats = 20, listed format by format. */
const PRODUCTS = FORMATS.flatMap((f) =>
  DESIGNS.map((d) => ({
    id: `${d.id}-${f.id}`,
    name: f.title(d.name),
    design: d.id,
    format: f.id,
    formatLabel: f.label,
    category: f.category,
    shape: d.shape,
    finish: d.finish,
    tint: d.tint,
    layout: f.layout,
    price: (d.prices && d.prices[f.id]) ?? PRICES[f.id],
    sub: f.sub,
    blurb: f.blurb(d.name),
    specs: f.specs(d.name),
  }))
);

/* The four products shown under "Best sellers" on the home page. PLACEHOLDER picks:
   replace with your real best sellers once you have sales. */
const BEST_SELLERS = ["classic-urn", "teardrop-1-1", "monar-1-4", "tasty-urn"];

/* The five products shown under "New arrivals" on the home page, left to right.
   PLACEHOLDER picks: replace with your newest pieces. Three to six work well. */
const NEW_ARRIVALS = ["teardrop-urn", "monar-urn", "tasty-1-1", "classic-1-4", "monar-4"];

/* Words from customers, shown on the home page under "In their words".
   The list is EMPTY for now, so the section stays hidden. Add to it only words that a
   real customer wrote, and ask them first how they would like to be named.
   (Invented reviews are against the law in the USA, and families can tell.)
   words:  what they wrote. One or two sentences read best in large letters.
   name:   how they wish to be named, for example "Sarah M."
   place:  optional, for example "Ohio". Use "" for none.
   bought: optional, the piece they chose, by its id (a design and a form, for example
           "classic-urn", "monar-keepsake", "tasty-1-1", "teardrop-1-4", "classic-4").
           It shows underlined on their card and opens that piece. Use "" for none.
   Example, one customer per line, between the square brackets:
     { words: "Their words go here.", name: "Sarah M.", place: "Ohio", bought: "classic-urn" },
   Until you have any, the SAMPLE reviews just below are shown in their place.  */
const REVIEWS = [];

/* SAMPLE reviews: made up, only so the section can be seen while the site is being built.
   They show with a small line under them that says they are samples, and they stop
   showing by themselves as soon as REVIEWS above has a real one in it.
   BEFORE THE SITE GOES LIVE: put real ones into REVIEWS, or change true to false on
   the next line (the section then stays hidden until you have real ones). */
const SHOW_SAMPLE_REVIEWS = true;
const SAMPLE_REVIEWS = [
  { words: "It is more beautiful in person than in the pictures. Dad would have liked how simple it is.", name: "Margaret H.", place: "Ohio", bought: "classic-urn" },
  { words: "We each wanted to keep a little of Mom close. The keepsakes let all four of us do that.", name: "Daniel R.", place: "Texas", bought: "classic-4" },
  { words: "So carefully packed, and lovelier than I expected. One less thing to worry about in a hard week.", name: "Priya S.", place: "New Jersey", bought: "teardrop-urn" },
  { words: "Seeing his name on it made it feel like his.", name: "Laura B.", place: "Oregon", bought: "monar-urn" },
  { words: "The urn stays at home with me, and my sister has the small one. It was exactly what we needed.", name: "Anthony M.", place: "Florida", bought: "tasty-1-1" },
];

/* ---------- Menus and collections ----------

   The four big menus in the header. Every entry opens its own collection page
   (shop.html?c=deer, shop.html?c=urns-for-mom, ...).

   A collection page is empty ("coming soon") until products are put in it.
   TO PUT A DESIGN IN A COLLECTION: add its short name to that design above, e.g.
     { id: "teardrop", name: "Teardrop", ..., collections: ["deer", "ocean", "urns-for-mom"] }
   The short name is the menu text in lower case with dashes: "Tree Of Life" -> "tree-of-life",
   "Keepsake (3 Inch)" -> "keepsake-3-inch". */

const MENUS = [
  {
    name: "Wildlife Urns", suffix: " Urns",
    cols: [
      { h: "Animals", items: ["Deer", "Tiger", "Lion", "Dragon", "Elephant", "Horse", "Fish"] },
      { h: "Animals", items: ["Zebra", "Mammoth", "Moose", "Turtle", "Snake", "Bear", "Butterfly"] },
      { h: "Birds", items: ["Cardinal Bird", "Humming Bird", "Puffin Bird", "Dove", "Owl", "Chicken", "Penguin"] },
      { h: "Birds", items: ["Peacock", "Phoenix", "Sparrow", "Parrot", "Eagle", "Toucan"] },
    ],
  },
  {
    name: "By Theme", suffix: " Urns",
    cols: [
      { h: "Nature", items: ["Ocean", "Beach", "Mountain", "Aurora Borealis", "Galaxy", "Sunset", "Moon"] },
      { h: "Sports", items: ["Chess", "Golf", "Basketball", "Baseball", "Football"] },
      { h: "Hobby", items: ["Snowflake", "Guitar", "Gym", "Fishing", "Tarot", "Flower", "Car", "Music"] },
      { h: "Miscellaneous", items: ["Pattern", "Paws", "Tree Of Life", "Maple Leaf", "Lotus", "Cross", "Abstract"] },
    ],
  },
  {
    name: "By Category", suffix: "",
    cols: [
      { h: "Shop By Size", items: ["Keepsake (3 Inch)", "Medium (6 Inch)", "Large (10 Inch)", "XXL (12 Inch)"] },
      { h: "Trending Categories", items: ["Popular Urns", "Cremation Urns", "Unique Urns", "Custom Urns", "Cremation Jewelry"] },
      { h: "Our Recommendations", items: ["Urns For Mom", "Urns For Dad", "Urns On Sale", "Adult Urns", "Companion Urn"] },
      { h: "Shop By Design", items: ["Teardrop Urns", "Heart Urns", "Marble Urns", "Wooden Urns", "Premium Urn"] },
    ],
  },
  {
    name: "Pet Urns", suffix: "",
    cols: [{ h: "Pet Urns", items: ["Dog Urns", "Cat Urns", "Pet Urns for Ashes"] }],
  },
];

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const collectionLink = (name) => `shop.html?c=${slugify(name)}`;

/* Collections that the current range already fills, worked out from what each product is. */
const COLLECTION_RULES = {
  "keepsake-3-inch": (p) => p.format === "keepsake",
  "large-10-inch": (p) => p.format === "urn",
  "popular-urns": (p) => BEST_SELLERS.includes(p.id),
  "cremation-urns": () => true,
  "adult-urns": (p) => p.format === "urn",
  "teardrop-urns": (p) => p.design === "teardrop",
};

/* One entry per menu item, plus one per menu (which gathers everything under it). */
const COLLECTIONS = MENUS.flatMap((m) => {
  const items = m.cols.flatMap((c) =>
    c.items.map((name) => ({ slug: slugify(name), name, title: name + m.suffix, menu: m.name, group: c.h }))
  );
  return [{ slug: slugify(m.name), name: m.name, title: m.name, menu: m.name, group: "", children: items.map((i) => i.slug) }, ...items];
});
const collectionBySlug = (s) => COLLECTIONS.find((c) => c.slug === s);

function productsIn(col) {
  const slugs = col.children || [col.slug];
  return PRODUCTS.filter((p) => {
    const tags = (DESIGNS.find((d) => d.id === p.design) || {}).collections || [];
    return slugs.some((s) => tags.includes(s) || (COLLECTION_RULES[s] && COLLECTION_RULES[s](p)));
  });
}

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
  teardrop: {
    body: "M100 38 C94 84 30 120 30 168 C30 206 60 230 100 230 C140 230 170 206 170 168 C170 120 106 84 100 38 Z",
    lid: "M100 38 C97 62 88 80 76 96 L124 96 C112 80 103 62 100 38 Z", knob: null, band: 158,
  },
};

let urnCount = 0;

/* One urn, standing with the centre of its base at (cx, base), drawn at `scale`. */
function urnPiece(shape, finish, cx = 100, base = 232, scale = 1) {
  const s = SHAPES[shape] || SHAPES.classic;
  const f = FINISHES[finish] || FINISHES.pearl;
  const id = "urn" + urnCount++;
  const knob = s.knob
    ? `<ellipse cx="${s.knob[0]}" cy="${s.knob[1]}" rx="${s.knob[2]}" ry="${s.knob[3]}" fill="url(#${id}g)"/>`
    : "";
  return `<g transform="translate(${cx} ${base}) scale(${scale}) translate(-100 -232)">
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
</g>`;
}

/* A single full-size urn drawing. */
function urnSVG(shape, finish) {
  return `<svg class="urn" viewBox="0 0 200 250" role="img" aria-label="Urn illustration">${urnPiece(shape, finish)}</svg>`;
}

/* Photographs. A product listed here shows its photograph in place of its drawing,
   everywhere on the site. Use a picture with a transparent background (PNG or WebP), so
   the colour of the page shows around the piece.
   src: the file, in the assets folder.
   w, h: the size of the picture in pixels.
   box: where the piece itself is inside the picture, in pixels: left, top, right, bottom
        (without its shadow). It lets the photograph stand exactly where the drawing stood.
   To go back to the drawing, delete the product's line. */
const PHOTOS = {
  "classic-urn": { src: "assets/classic-urn.webp", w: 1498, h: 2000, box: [163, 243, 1365, 1798] },
};

/* A photograph, placed inside the same frame as the drawings so it can stand in for one. */
/* 3D models. A product listed here gets a 3D view as the second picture on its page:
   it turns when dragged, and "Take apart" lifts the lid off.
   file: the model, in the assets/models folder.
   paint: the colour of the plain painted areas of the model (the model carries no picture).
   parts: each part of the model and how far it moves when taken apart (metres, + is up).
   height, lift, spread, shadow: sizes from the notes that came with the models.
   To take the 3D view away, delete the product's line. */
const MODELS = {
  "classic-urn": { file: "assets/models/classic.glb", paint: "#c9d6e8", height: 0.27, lift: 0.035, spread: 0.17, shadow: 0.26, parts: [["Urn_Lid", 0.115], ["Urn_Body", 0], ["Urn_Felt", -0.03]] },
};

function photoSVG(p, ph) {
  const [l, t, r, b] = ph.box;
  const one = p.layout.length === 1;
  const [cx, base, sc] = one ? p.layout[0] : [100, 232, 1];
  // A photograph fills more of the frame than a drawing does (PHOTO_TALL of its 250 units),
  // because a real piece looks small at the size of the drawings. Raise or lower the two
  // numbers together to make every photograph larger or smaller: the frame is 250 tall.
  const PHOTO_TALL = 232; // how tall the piece stands in the frame
  const PHOTO_DROP = 8; // how far below the drawings' floor it stands, to make room
  const k = Math.min((PHOTO_TALL * sc) / (b - t), one ? Infinity : 184 / (r - l)); // picture pixels to frame units
  const x = cx - ((l + r) / 2) * k;
  const y = base + PHOTO_DROP * sc - b * k;
  const n = (v) => +v.toFixed(2);
  const [W, H] = [ph.w * k, ph.h * k];
  // The sides of the picture fade out beside the piece, so a shadow that runs to the
  // edge of the picture ends softly instead of being cut off in a straight line.
  const id = "urn" + urnCount++;
  const fl = n((l * 0.6) / ph.w);
  const fr = n((r + (ph.w - r) * 0.12) / ph.w);
  return `<svg class="urn photo" viewBox="0 0 200 250" role="img" aria-label="${p.name}">
  <defs>
    <linearGradient id="${id}f" gradientUnits="userSpaceOnUse" x1="${n(x)}" x2="${n(x + W)}" y1="0" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="${fl}" stop-color="#fff"/>
      <stop offset="${fr}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <mask id="${id}m" maskUnits="userSpaceOnUse" x="${n(x)}" y="${n(y)}" width="${n(W)}" height="${n(H)}"><rect x="${n(x)}" y="${n(y)}" width="${n(W)}" height="${n(H)}" fill="url(#${id}f)"/></mask>
  </defs>
  <image href="${ph.src}" x="${n(x)}" y="${n(y)}" width="${n(W)}" height="${n(H)}" mask="url(#${id}m)"/>
</svg>`;
}

/* The picture for a product: its photograph if it has one, otherwise its drawing
   (one urn, one keepsake, or the pieces of a combo together). */
function artSVG(p) {
  if (PHOTOS[p.id]) return photoSVG(p, PHOTOS[p.id]);
  const pieces = p.layout.map(([cx, base, scale]) => urnPiece(p.shape, p.finish, cx, base, scale)).join("");
  return `<svg class="urn" viewBox="0 0 200 250" role="img" aria-label="${p.name} illustration">${pieces}</svg>`;
}

const money = (n) => "$" + n.toFixed(2).replace(/\.00$/, "");
const categoryName = (id) => (CATEGORIES.find((c) => c.id === id) || {}).name || "";
const productById = (id) => PRODUCTS.find((p) => p.id === id);
