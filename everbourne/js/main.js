/* Everbourne — shared layout, motion, bag and page behaviour. */

document.documentElement.classList.add("js");

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const pad2 = (n) => String(n).padStart(2, "0");

const NAV = [
  ["Collection", "shop.html"],
  ["Our name", "index.html#name"],
  ["Size guide", "index.html#guide"],
  ["Questions", "index.html#faq"],
];

/* ---------- Header, footer, bag drawer ---------- */
function renderLayout() {
  const dark = document.body.hasAttribute("data-hero");
  const links = NAV.map(([t, h]) => `<a href="${h}">${t}</a>`).join("");

  document.body.insertAdjacentHTML(
    "afterbegin",
    `<header class="site-header ${dark ? "on-dark" : "solid"}">
      <nav aria-label="Main">${links}</nav>
      <a class="brand" href="index.html" aria-label="Everbourne home"><b>EVERBOURNE</b><span>MEMORIAL URNS</span></a>
      <div class="header-right">
        <button class="bag-btn" data-bag-open aria-haspopup="dialog">Bag (<span data-bag-count>0</span>)</button>
        <button class="menu-btn" aria-expanded="false" aria-controls="menu">Menu</button>
      </div>
    </header>
    <div class="menu" id="menu" aria-hidden="true">
      <div class="menu-top">
        <span class="label">Menu</span>
        <a class="brand" href="index.html"><b>EVERBOURNE</b><span>MEMORIAL URNS</span></a>
        <button class="menu-btn" data-menu-close>Close</button>
      </div>
      <nav class="menu-rows" aria-label="Menu">
        ${NAV.map(([t, h], i) => `<a href="${h}" style="--i:${i}" data-cursor><span>${t}</span></a>`).join("")}
      </nav>
      <div class="menu-foot">
        <span>© ${new Date().getFullYear()} Everbourne</span>
        <span>Delivered across the USA</span>
      </div>
    </div>`
  );

  document.body.insertAdjacentHTML(
    "beforeend",
    `<footer class="site-footer">
      <div class="wrap foot-top">
        <div>
          <p class="big">A resting place for those we carry with us, always.</p>
          <a class="btn light" href="shop.html">View the collection</a>
        </div>
        <div class="foot-col">
          <span class="label">Explore</span>
          ${links}
        </div>
        <div class="foot-col">
          <span class="label">Shop</span>
          ${CATEGORIES.map((c) => `<a href="shop.html?cat=${c.id}">${c.name}</a>`).join("")}
        </div>
      </div>
      <div class="foot-word" aria-hidden="true">Everbourne</div>
      <div class="foot-bar">
        <span>© ${new Date().getFullYear()} Everbourne. All rights reserved.</span>
        <span>Delivered across the USA</span>
      </div>
    </footer>
    <div class="bag-overlay" data-bag-close></div>
    <aside class="bag" role="dialog" aria-label="Your bag" aria-hidden="true">
      <div class="bag-head">
        <span class="label">Your bag (<span data-bag-count>0</span>)</span>
        <button class="menu-btn" style="display:block" data-bag-close>Close</button>
      </div>
      <div class="bag-items" id="bag-items"></div>
      <div class="bag-foot">
        <div class="bag-total"><span class="label">Subtotal</span><b id="bag-total"></b></div>
        <button class="btn" id="checkout" style="width:100%;justify-content:center">Checkout</button>
        <p class="bag-note" id="bag-note" aria-live="polite"></p>
      </div>
    </aside>
    <div class="cursor" aria-hidden="true">
      <svg viewBox="0 0 100 100">
        <defs><path id="cursor-ring" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0"/></defs>
        <text><textPath href="#cursor-ring" textLength="236" lengthAdjust="spacing">VIEW MORE • VIEW MORE • </textPath></text>
      </svg>
    </div>`
  );

  const menu = $("#menu");
  const openBtn = $(".site-header .menu-btn");
  const setOpen = (open) => {
    document.body.classList.toggle("menu-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    openBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
    if (open) $("[data-menu-close]", menu).focus();
  };
  openBtn.addEventListener("click", () => setOpen(true));
  $("[data-menu-close]", menu).addEventListener("click", () => setOpen(false));
  $$(".menu-rows a", menu).forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));
}

/* ---------- Bag ---------- */
const BAG_KEY = "everbourne-bag";
let bag = {};
try {
  bag = JSON.parse(localStorage.getItem(BAG_KEY)) || {};
} catch (e) {
  bag = {};
}

function saveBag() {
  try {
    localStorage.setItem(BAG_KEY, JSON.stringify(bag));
  } catch (e) {
    /* storage unavailable: the bag lasts for this page only */
  }
  renderBag();
}

function renderBag() {
  const lines = Object.entries(bag)
    .map(([id, qty]) => ({ p: PRODUCTS.find((x) => x.id === id), qty }))
    .filter((l) => l.p && l.qty > 0);
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const total = lines.reduce((n, l) => n + l.qty * l.p.price, 0);

  $$("[data-bag-count]").forEach((el) => (el.textContent = count));
  $("#bag-total").textContent = money(total);
  $(".bag-foot").hidden = !lines.length;
  $("#bag-items").innerHTML = lines.length
    ? lines
        .map(
          ({ p, qty }) => `<div class="bag-line">
        <a class="thumb" href="product.html?id=${p.id}" style="background:${p.tint}">${artSVG(p)}</a>
        <div>
          <h3>${p.name}</h3>
          <p>${p.sub}</p>
          <div class="qty">
            <button data-qty="-1" data-id="${p.id}" aria-label="Remove one ${p.name}">−</button>
            <span>${qty}</span>
            <button data-qty="1" data-id="${p.id}" aria-label="Add one ${p.name}">+</button>
          </div>
        </div>
        <span class="line-price">${money(p.price * qty)}</span>
      </div>`
        )
        .join("")
    : `<p class="bag-empty">Your bag is empty.<br><a class="link" href="shop.html">View the collection</a></p>`;
}

function openBag(open) {
  document.body.classList.toggle("bag-open", open);
  $(".bag").setAttribute("aria-hidden", String(!open));
  if (open) $(".bag [data-bag-close]").focus();
}

function initBag() {
  renderBag();
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-bag-open]")) return openBag(true);
    if (e.target.closest("[data-bag-close]")) return openBag(false);
    const add = e.target.closest("[data-add]");
    if (add) {
      bag[add.dataset.add] = (bag[add.dataset.add] || 0) + 1;
      saveBag();
      return openBag(true);
    }
    const q = e.target.closest("[data-qty]");
    if (q) {
      const next = (bag[q.dataset.id] || 0) + Number(q.dataset.qty);
      if (next > 0) bag[q.dataset.id] = next;
      else delete bag[q.dataset.id];
      saveBag();
    }
  });
  document.addEventListener("keydown", (e) => e.key === "Escape" && openBag(false));
  // TODO: connect a payment provider here (for example a Stripe Checkout session).
  $("#checkout").addEventListener("click", () => {
    $("#bag-note").textContent = "Secure checkout is being set up. Please check back soon.";
  });
}

/* ---------- Product card ---------- */
function cardHTML(p, i = 0) {
  return `<a class="card reveal" href="product.html?id=${p.id}">
    <span class="no">${pad2(i + 1)}</span>
    <div class="tile" data-cursor style="background:${p.tint}">
      <span class="tag">${p.formatLabel}</span>
      ${artSVG(p)}
    </div>
    <div class="meta"><h3>${p.name}</h3><span>${money(p.price)}</span></div>
    <p class="sub">${p.sub}</p>
  </a>`;
}

/* ---------- Home ---------- */
function initHome() {
  const heroUrn = $("#hero-urn");
  if (!heroUrn) return;
  const feature = PRODUCTS[0];
  heroUrn.innerHTML = urnSVG(feature.shape, feature.finish);

  const spotlight = productById("teardrop-1-1");
  $("#hero-card").innerHTML = `
    <div class="thumb">${artSVG(spotlight)}</div>
    <div class="text">
      <span class="label">Combo · 1 + 1</span>
      <h3>${spotlight.name}</h3>
      <p>A 10-inch urn with a matching 3-inch keepsake.</p>
    </div>`;

  const tiles = ["classic-urn", "monar-urn", "teardrop-urn", "tasty-keepsake", "monar-keepsake", "tasty-urn"].map(productById);
  $$(".float-tile").forEach((el, i) => {
    const p = tiles[i % tiles.length];
    el.innerHTML = urnSVG(p.shape, p.finish);
  });

  $("#featured").innerHTML = PRODUCTS.filter((p) => p.category === "urn").slice(0, 4).map(cardHTML).join("");

  initCategories();
  initParallax();
  initCalculator();
}

// Category list: the image on the right changes with the hovered (or focused) item.
function initCategories() {
  const root = $("#acts");
  const picks = { urn: "classic-urn", keepsake: "monar-keepsake", combo: "teardrop-1-4" };
  const samples = CATEGORIES.map((c) => productById(picks[c.id]) || PRODUCTS.find((p) => p.category === c.id));
  const edge = (cls, par, skew, p) =>
    `<div class="acts-edge ${cls}" data-par="${par}" data-skew="${skew}" style="background:${p.tint}">${urnSVG(p.shape, p.finish)}</div>`;
  root.innerHTML = `
    ${edge("e1", -70, 4, productById("monar-urn"))}${edge("e2", 90, -5, productById("tasty-urn"))}${edge("e3", -120, -3, productById("teardrop-urn"))}
    <div class="acts-list reveal">
      <span class="label">Shop by type</span>
      <div class="acts-items">
        ${CATEGORIES.map((c, i) => `<a class="act${i ? "" : " on"}" href="shop.html?cat=${c.id}" data-i="${i}" data-cursor>${c.name}</a>`).join("")}
      </div>
      <p class="acts-note" id="acts-note">${CATEGORIES[0].note}</p>
    </div>
    <div class="acts-stage reveal">
      ${samples.map((p, i) => `<div class="act-img${i ? "" : " on"}" style="background:${p.tint}">${artSVG(p)}</div>`).join("")}
    </div>`;

  const items = $$(".act", root);
  const imgs = $$(".act-img", root);
  let active = 0;
  let timer;
  const show = (i) => {
    if (i === active) return;
    items.forEach((el, k) => el.classList.toggle("on", k === i));
    imgs.forEach((el, k) => {
      el.classList.toggle("prev", k === active);
      el.classList.toggle("on", k === i);
    });
    $("#acts-note").textContent = CATEGORIES[i].note;
    active = i;
    clearTimeout(timer);
    timer = setTimeout(() => imgs.forEach((el) => el.classList.remove("prev")), 1000);
  };
  items.forEach((el) => {
    el.addEventListener("mouseenter", () => show(Number(el.dataset.i)));
    el.addEventListener("focus", () => show(Number(el.dataset.i)));
  });
}

// Scroll-driven drift: tiles move at their own speed and lean with scroll velocity,
// easing toward the real scroll position so the motion feels weighted.
function initParallax() {
  const hero = $(".hero");
  const tiles = $$("[data-par]").map((el) => ({
    el,
    section: el.closest("section"),
    par: Number(el.dataset.par),
    skew: Number(el.dataset.skew || 0),
  }));
  const place = (cur) => {
    const lag = scrollY - cur;
    hero.style.setProperty("--sy", Math.min(Math.max(cur, 0), hero.offsetHeight));
    const lean = Math.max(-7, Math.min(7, lag * 0.05));
    tiles.forEach((t) => {
      const r = t.section.getBoundingClientRect();
      if (r.bottom < -300 || r.top > innerHeight + 300) return;
      const progress = (r.top + lag + r.height / 2 - innerHeight / 2) / innerHeight;
      t.el.style.transform = `translate3d(0, ${(progress * t.par).toFixed(1)}px, 0) skewY(${(t.skew + lean).toFixed(2)}deg)`;
    });
  };
  if (reducedMotion) {
    tiles.forEach((t) => (t.el.style.transform = `skewY(${t.skew}deg)`));
    return;
  }
  let cur = scrollY;
  let running = false;
  const tick = () => {
    cur += (scrollY - cur) * 0.1;
    if (Math.abs(scrollY - cur) < 0.2) cur = scrollY;
    place(cur);
    if (cur !== scrollY) requestAnimationFrame(tick);
    else running = false;
  };
  const start = () => {
    if (running) return;
    running = true;
    requestAnimationFrame(tick);
  };
  addEventListener("scroll", start, { passive: true });
  addEventListener("resize", () => place(cur));
  place(cur);
}

function initCalculator() {
  const input = $("#weight");
  const out = $("#calc-result");
  const update = () => {
    const w = Number(input.value);
    if (!w || w <= 0) {
      out.innerHTML = `<p>Enter a weight to see the size you need.</p>`;
      return;
    }
    const need = Math.ceil(w);
    const text =
      w <= URN_CAPACITY
        ? `Our ${URN_HEIGHT}-inch urns hold about ${URN_CAPACITY} cubic inches, so any of them will be the right size.`
        : `That is more than one ${URN_HEIGHT}-inch urn holds (about ${URN_CAPACITY} cubic inches). You may need two urns; a funeral director can confirm the exact volume.`;
    out.innerHTML = `<b>At least ${need} cubic inches</b><p>${text}</p>
      <a class="link" href="shop.html?cat=urn">See the urns</a>`;
  };
  input.addEventListener("input", update);
  update();
}

/* ---------- Listing page ---------- */
function initShop() {
  const grid = $("#shop-grid");
  if (!grid) return;
  const filters = $("#filters");
  let active = new URLSearchParams(location.search).get("cat") || "all";
  if (active !== "all" && !CATEGORIES.some((c) => c.id === active)) active = "all";

  // The strip shows the four designs, full-size and keepsake.
  $("#strip").innerHTML = PRODUCTS.filter((p) => p.category !== "combo").map(
    (p, i) => `<a href="product.html?id=${p.id}" style="--i:${i}" data-cursor>
      <span class="n">${pad2(i + 1)}</span>
      <span class="t" style="background:${p.tint}">${artSVG(p)}</span>
      <span class="cap">${p.name} — ${money(p.price)}</span>
    </a>`
  ).join("");

  const draw = () => {
    filters.innerHTML = [{ id: "all", name: "All" }, ...CATEGORIES]
      .map((c) => `<button class="chip" data-cat="${c.id}" aria-pressed="${c.id === active}">${c.name}</button>`)
      .join("");
    const list = PRODUCTS.filter((p) => active === "all" || p.category === active);
    grid.innerHTML = list.length ? list.map(cardHTML).join("") : `<p class="empty">Nothing here yet.</p>`;
    const noun = { all: "pieces", combo: "combos", keepsake: "keepsakes" }[active] || "urns";
    $("#count").textContent = `${pad2(list.length)} ${noun}`;
    observeReveals();
  };
  filters.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    active = btn.dataset.cat;
    history.replaceState(null, "", active === "all" ? "shop.html" : `shop.html?cat=${active}`);
    draw();
  });
  draw();
}

/* ---------- Product ---------- */
function initProduct() {
  const root = $("#pdp");
  if (!root) return;
  const id = new URLSearchParams(location.search).get("id");
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) {
    root.innerHTML = `<div style="padding:80px 0"><h1 class="serif" style="font-size:56px">We couldn't find that urn.</h1>
      <p style="margin-top:20px"><a class="link" href="shop.html">Back to the collection</a></p></div>`;
    $("#related-section").hidden = true;
    return;
  }
  document.title = `${p.name} — Everbourne`;
  $("#crumb").textContent = p.name;

  // The same design, sold the other four ways.
  const options = PRODUCTS.filter((x) => x.design === p.design)
    .map(
      (x) => `<a class="option" href="product.html?id=${x.id}"${x.id === p.id ? ' aria-current="true"' : ""}>
        <b>${x.formatLabel}</b><span>${x.sub}</span><i>${money(x.price)}</i>
      </a>`
    )
    .join("");

  root.innerHTML = `
    <div class="stage reveal" style="background:${p.tint}">
      ${artSVG(p)}
      <span class="label note">Illustration — product photo to come</span>
    </div>
    <div class="reveal">
      <span class="label">${categoryName(p.category)}</span>
      <h1 data-split>${p.name}</h1>
      <p class="price">${money(p.price)}</p>
      <p class="blurb">${p.blurb}</p>
      <div class="options" aria-label="Ways to buy this design">
        <span class="label">Choose</span>
        ${options}
      </div>
      <div class="buy">
        <button class="btn" data-add="${p.id}">Add to bag</button>
        <a class="btn ghost" href="index.html#guide">Check the size</a>
      </div>
      <dl class="specs">
        ${p.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}
      </dl>
    </div>`;

  // Below: the other three designs, sold the same way.
  $("#related").innerHTML = PRODUCTS.filter((x) => x.format === p.format && x.id !== p.id).slice(0, 3).map(cardHTML).join("");
}

/* ---------- Motion ---------- */

// Headings rise word by word from behind a mask.
function splitWords() {
  $$("[data-split]:not(.split)").forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    words.forEach((w, i) => {
      const outer = document.createElement("span");
      const inner = document.createElement("span");
      outer.className = "w";
      inner.style.setProperty("--i", i);
      inner.textContent = w;
      outer.append(inner);
      el.append(outer, " ");
    });
    el.classList.add("split");
  });
}

let observer;
function observeReveals() {
  splitWords();
  $$(".grid, .lp-grid").forEach((g) =>
    $$(".card:not(.in)", g).forEach((c, i) => c.style.setProperty("--d", `${(i % 4) * 0.09}s`))
  );
  const items = $$(".reveal:not(.in), .split:not(.in), .strip:not(.in), .meaning:not(.in)");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
    return;
  }
  observer ||= new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        observer.unobserve(e.target);
        // Drop the stagger delay once revealed so hover feels immediate.
        setTimeout(() => e.target.style.removeProperty("--d"), 1800);
      }),
    { rootMargin: "0px 0px -8% 0px" }
  );
  items.forEach((el) => observer.observe(el));
}

// First visit of a session: monogram on a blank page, then the page is unveiled.
function initIntro() {
  let seen = false;
  try {
    seen = sessionStorage.getItem("everbourne-intro") === "1";
    sessionStorage.setItem("everbourne-intro", "1");
  } catch (e) {
    seen = true;
  }
  const ready = () => document.body.classList.add("ready");
  if (seen || reducedMotion) {
    setTimeout(ready, 60);
    return;
  }
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div class="intro" aria-hidden="true"><div><div class="mono">E<i>b</i></div><span>Everbourne</span></div></div>`
  );
  setTimeout(ready, 1500);
  setTimeout(() => $(".intro")?.remove(), 2700);
}

// Soft fade between pages.
function initTransitions() {
  if (reducedMotion) return;
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    document.body.classList.add("leaving");
    setTimeout(() => (location.href = a.href), 320);
  });
  addEventListener("pageshow", () => document.body.classList.remove("leaving"));
}

// A round "View" label follows the pointer over product images.
function initCursor() {
  const el = $(".cursor");
  if (reducedMotion || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  document.documentElement.classList.add("has-cursor");
  let x = 0, y = 0, tx = 0, ty = 0, running = false;
  const tick = () => {
    x += (tx - x) * 0.2;
    y += (ty - y) * 0.2;
    el.style.translate = `${x}px ${y}px`;
    if (Math.abs(tx - x) + Math.abs(ty - y) > 0.3) requestAnimationFrame(tick);
    else running = false;
  };
  addEventListener("mousemove", (e) => {
    tx = e.clientX;
    ty = e.clientY;
    el.classList.toggle("on", !!e.target.closest?.("[data-cursor]"));
    if (!running) {
      running = true;
      requestAnimationFrame(tick);
    }
  });
  addEventListener("scroll", () => el.classList.remove("on"), { passive: true });
}

// The header turns to frosted glass once the page has scrolled a little.
function initHeader() {
  let ticking = false;
  const update = () => {
    ticking = false;
    document.body.classList.toggle("scrolled", scrollY > 30);
  };
  addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }, { passive: true });
  update();
}

renderLayout();
initHeader();
initHome();
initShop();
initProduct();
initBag();
initIntro();
initTransitions();
initCursor();
observeReveals();
