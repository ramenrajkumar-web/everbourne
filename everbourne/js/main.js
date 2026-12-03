/* Everbourne — shared layout and page behaviour. */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const NAV = [
  ["Collection", "shop.html"],
  ["Our name", "index.html#name"],
  ["Size guide", "index.html#guide"],
  ["Questions", "index.html#faq"],
];

/* ---------- Header + footer ---------- */
function renderLayout() {
  const dark = document.body.hasAttribute("data-hero");
  const links = NAV.map(([t, h]) => `<a href="${h}">${t}</a>`).join("");

  document.body.insertAdjacentHTML(
    "afterbegin",
    `<header class="site-header ${dark ? "on-dark" : "solid"}">
      <nav aria-label="Main">${links}</nav>
      <a class="brand" href="index.html" aria-label="Everbourne home"><b>EVERBOURNE</b><span>MEMORIAL URNS</span></a>
      <div class="header-right">
        <a href="${AMAZON_STORE_URL}" data-amazon>Shop on Amazon</a>
        <button class="menu-btn" aria-expanded="false" aria-controls="mobile-menu">Menu</button>
      </div>
    </header>
    <div class="mobile-menu" id="mobile-menu">
      <div class="top">
        <a class="brand" href="index.html"><b>EVERBOURNE</b></a>
        <button class="menu-btn" style="display:block" data-close>Close</button>
      </div>
      <div class="links">${links}<a href="${AMAZON_STORE_URL}" data-amazon>Shop on Amazon</a></div>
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
          <span class="label">Buy</span>
          <a href="${AMAZON_STORE_URL}" data-amazon>Everbourne on Amazon</a>
          <a href="shop.html?cat=adult">Adult urns</a>
          <a href="shop.html?cat=keepsake">Keepsake urns</a>
          <a href="shop.html?cat=pet">Pet urns</a>
        </div>
      </div>
      <div class="foot-word" aria-hidden="true">Everbourne</div>
      <div class="foot-bar">
        <span>© ${new Date().getFullYear()} Everbourne. All rights reserved.</span>
        <span>Sold and shipped through Amazon in the USA</span>
      </div>
    </footer>`
  );

  const menu = $("#mobile-menu");
  const openBtn = $(".site-header .menu-btn");
  const setOpen = (open) => {
    menu.classList.toggle("open", open);
    openBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  };
  openBtn.addEventListener("click", () => setOpen(true));
  $("[data-close]", menu).addEventListener("click", () => setOpen(false));
  $$(".links a", menu).forEach((a) => a.addEventListener("click", () => setOpen(false)));
}

/* ---------- Product card ---------- */
function cardHTML(p) {
  return `<a class="card reveal" href="product.html?id=${p.id}">
    <div class="tile" style="background:${p.tint}">
      <span class="tag">${categoryName(p.category).replace(" urns", "")}</span>
      ${urnSVG(p.shape, p.finish)}
      <span class="view">View</span>
    </div>
    <div class="meta"><h3>${p.name}</h3><span>${money(p.price)}</span></div>
    <p class="sub">${p.finishName} · ${p.capacity} cu in</p>
  </a>`;
}

/* ---------- Home ---------- */
function initHome() {
  const heroUrn = $("#hero-urn");
  if (!heroUrn) return;
  const feature = PRODUCTS[0];
  heroUrn.innerHTML = urnSVG(feature.shape, feature.finish);

  $("#hero-card").innerHTML = `
    <div class="thumb">${urnSVG("classic", "midnight")}</div>
    <div class="text">
      <span class="label">Adult urn</span>
      <h3>Marlowe</h3>
      <p>Midnight blue with a silver band. 210 cubic inches.</p>
    </div>`;

  const tiles = [["classic", "pearl"], ["cylinder", "midnight"], ["round", "sage"], ["classic", "rose"]];
  $$(".float-tile").forEach((el, i) => (el.innerHTML = urnSVG(...tiles[i])));

  $("#featured").innerHTML = PRODUCTS.filter((p) => p.category === "adult").slice(0, 4).map(cardHTML).join("");

  $("#cat-rows").innerHTML = CATEGORIES.map((c, i) => {
    const sample = PRODUCTS.find((p) => p.category === c.id);
    return `<a class="row" href="shop.html?cat=${c.id}">
      <span class="num">0${i + 1}</span>
      <h3>${c.name}</h3>
      <span class="note">${c.note}</span>
      <span class="peek">${sample ? urnSVG(sample.shape, sample.finish) : ""}</span>
    </a>`;
  }).join("");

  initCalculator();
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
    let cat, text;
    if (w <= 200) {
      cat = "adult";
      text = "A standard adult urn (200 cubic inches) will be the right size.";
    } else if (w <= 400) {
      cat = "companion";
      text = "Choose an extra-large or companion urn, which holds up to 400 cubic inches.";
    } else {
      cat = "companion";
      text = "You may need more than one urn. A funeral director can confirm the exact volume.";
    }
    out.innerHTML = `<b>At least ${need} cubic inches</b><p>${text}</p>
      <a class="link" href="shop.html?cat=${cat}">See ${categoryName(cat).toLowerCase()}</a>`;
  };
  input.addEventListener("input", update);
  update();
}

/* ---------- Shop ---------- */
function initShop() {
  const grid = $("#shop-grid");
  if (!grid) return;
  const filters = $("#filters");
  let active = new URLSearchParams(location.search).get("cat") || "all";
  if (active !== "all" && !CATEGORIES.some((c) => c.id === active)) active = "all";

  const draw = () => {
    filters.innerHTML = [{ id: "all", name: "All" }, ...CATEGORIES]
      .map((c) => `<button class="chip" data-cat="${c.id}" aria-pressed="${c.id === active}">${c.name}</button>`)
      .join("");
    const list = PRODUCTS.filter((p) => active === "all" || p.category === active);
    grid.innerHTML = list.length ? list.map(cardHTML).join("") : `<p class="empty">Nothing here yet.</p>`;
    $("#count").textContent = `${list.length} ${list.length === 1 ? "urn" : "urns"}`;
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
  document.title = `${p.name} ${categoryName(p.category).replace(" urns", "").toLowerCase()} urn — Everbourne`;
  $("#crumb").textContent = p.name;

  root.innerHTML = `
    <div class="stage" style="background:${p.tint}">
      ${urnSVG(p.shape, p.finish)}
      <span class="label note">Illustration — product photo to come</span>
    </div>
    <div>
      <span class="label">${categoryName(p.category)}</span>
      <h1>${p.name}</h1>
      <p class="price">${money(p.price)}</p>
      <p class="blurb">${p.blurb}</p>
      <div class="buy">
        <a class="btn" href="${p.amazon}" data-amazon>Buy on Amazon</a>
        <a class="btn ghost" href="index.html#guide">Check the size</a>
      </div>
      <p class="fine">Checkout, delivery and returns are handled by Amazon.</p>
      <dl class="specs">
        <div><dt>Capacity</dt><dd>${p.capacity} cubic inches</dd></div>
        <div><dt>Suitable for</dt><dd>${suitability(p)}</dd></div>
        <div><dt>Height</dt><dd>${p.height} in</dd></div>
        <div><dt>Width</dt><dd>${p.width} in</dd></div>
        <div><dt>Finish</dt><dd>${p.finishName}</dd></div>
        <div><dt>Material</dt><dd>${p.material}</dd></div>
      </dl>
    </div>`;

  const others = PRODUCTS.filter((x) => x.id !== p.id);
  const related = [...others.filter((x) => x.category === p.category), ...others.filter((x) => x.category !== p.category)];
  $("#related").innerHTML = related.slice(0, 4).map(cardHTML).join("");
}

function suitability(p) {
  if (p.category === "keepsake") return "A small portion of ashes";
  if (p.category === "pet") return `Pets up to about ${p.capacity} lb`;
  if (p.category === "companion") return `Two people, up to ${p.capacity} lb combined`;
  return `Body weight up to about ${p.capacity} lb`;
}

/* ---------- Reveal on scroll ---------- */
let observer;
function observeReveals() {
  const items = $$(".reveal:not(.in)");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
    return;
  }
  observer ||= new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          observer.unobserve(e.target);
        }
      }),
    { rootMargin: "0px 0px -8% 0px" }
  );
  items.forEach((el) => observer.observe(el));
}

renderLayout();
initHome();
initShop();
initProduct();
observeReveals();
