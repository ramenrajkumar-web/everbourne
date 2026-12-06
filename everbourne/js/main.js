/* Everbourne — shared layout, motion, bag and page behaviour. */

document.documentElement.classList.add("js");

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const pad2 = (n) => String(n).padStart(2, "0");

/* Main menu. `cols` opens a wide panel of columns (the lists are MENUS in products.js);
   `sub` opens a small dropdown. */
const NAV = [
  { t: "Home", h: "index.html" },
  ...MENUS.map((m) => ({ t: m.name, h: m.name === "By Category" ? "shop.html" : collectionLink(m.name), cols: m.cols })),
  {
    t: "Combos", h: "shop.html?cat=combo",
    sub: [
      ["Urn + Keepsake (1 + 1)", "shop.html?cat=combo&type=1-1"],
      ["Urn + 4 Keepsakes (1 + 4)", "shop.html?cat=combo&type=1-4"],
      ["Set of 4 Keepsakes", "shop.html?cat=combo&type=4"],
      ["All combos", "shop.html?cat=combo"],
    ],
  },
  { t: "Contact us", h: "policies.html#contact" },
];
const FOOT_NAV = [
  ["Home", "index.html"], ["Size guide", "index.html#guide"], ["Our name", "index.html#name"],
  ["Questions", "index.html#faq"], ["Contact us", "policies.html#contact"],
];

const ICON = {
  search: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.7a4.300 4.300 0 0 1 7.500 2.600c0 5.600-7.500 10.200-7.500 10.200z"/></svg>`,
  account: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.200" r="3.700"/><path d="M4.500 20.500c.8-4 3.800-6 7.500-6s6.700 2 7.500 6"/></svg>`,
  burger: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.500 6.500h17M3.500 12h17M3.500 17.500h17"/></svg>`,
  bag: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8.500h14l-1 12H6z"/><path d="M9 8.500V7a3 3 0 0 1 6 0v1.500"/></svg>`,
  chevron: `<svg class="chev" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4"/></svg>`,
  arrow: `<svg viewBox="0 0 20 10" aria-hidden="true"><path d="M0 5h18M14 1l4 4-4 4"/></svg>`,
};

/* ---------- Header, footer, bag drawer ---------- */
function renderLayout() {
  const dark = document.body.hasAttribute("data-hero");
  const links = FOOT_NAV.map(([t, h]) => `<a href="${h}">${t}</a>`).join("");
  const colsHTML = (cols) =>
    cols.map((c) => `<div class="mega-col"><b>${c.h}</b>${c.items.map((t) => `<a href="${collectionLink(t)}">${t}</a>`).join("")}</div>`).join("");
  const subHTML = (sub) =>
    sub.map(([t, h], i) => `<a href="${h}"${i === sub.length - 1 ? ' class="all"' : ""}>${t}</a>`).join("");

  // Desktop: the row of links under the logo.
  const mainNav = NAV.map((n) => {
    if (n.cols)
      return `<div class="nav-item has-sub${n.cols.length > 1 ? " has-mega" : ""}">
          <a href="${n.h}" aria-haspopup="true">${n.t}${ICON.chevron}</a>
          <div class="nav-drop mega" style="--cols:${n.cols.length}">${colsHTML(n.cols)}</div>
        </div>`;
    if (n.sub)
      return `<div class="nav-item has-sub">
          <a href="${n.h}" aria-haspopup="true">${n.t}${ICON.chevron}</a>
          <div class="nav-drop">${subHTML(n.sub)}</div>
        </div>`;
    return `<div class="nav-item"><a href="${n.h}">${n.t}</a></div>`;
  }).join("");

  // Phone and tablet: the full-screen menu. Rows with more inside open in place.
  const OFFSET = ["0%", "30%", "10%", "42%", "4%", "34%", "16%"];
  const menuRows = NAV.map((n, i) => {
    const st = `style="--i:${i};--x:${OFFSET[i % OFFSET.length]}"`;
    if (!n.cols && !n.sub) return `<a class="row" href="${n.h}" ${st} data-cursor><span>${n.t}</span></a>`;
    return `<div class="menu-group">
        <button class="row" type="button" ${st} aria-expanded="false"><span>${n.t}</span>${ICON.chevron}</button>
        <div class="menu-sub"><div class="menu-sub-clip">
          <div class="menu-sub-in${n.cols ? "" : " plain"}">${n.cols ? colsHTML(n.cols) : subHTML(n.sub)}</div>
        </div></div>
      </div>`;
  }).join("");

  document.body.insertAdjacentHTML(
    "afterbegin",
    `<header class="site-header ${dark ? "on-dark" : "solid"}">
      <div class="header-top">
        <div class="header-left">
          <button class="icon-btn burger" aria-label="Menu" aria-expanded="false" aria-controls="menu">${ICON.burger}</button>
          <span class="header-note">Delivered across the USA</span>
        </div>
        <a class="brand" href="index.html" aria-label="Everbourne home">${logoSVG("horizontal")}${logoSVG("icon", "logo-mark")}</a>
        <div class="header-right">
          <button class="icon-btn" data-search-open aria-label="Search" aria-haspopup="dialog">${ICON.search}</button>
          <a class="icon-btn" href="account.html" aria-label="Account">${ICON.account}</a>
          <a class="icon-btn" href="shop.html?cat=saved" aria-label="Saved items">${ICON.heart}<span class="badge" data-saved-count hidden></span></a>
          <button class="icon-btn" data-bag-open aria-label="Bag" aria-haspopup="dialog">${ICON.bag}<span class="badge" data-bag-count data-hide-zero>0</span></button>
        </div>
      </div>
      <nav class="main-nav" aria-label="Main">${mainNav}</nav>
    </header>
    <div class="search" id="search" role="dialog" aria-label="Search" aria-hidden="true">
      <div class="search-bar">
        ${ICON.search}
        <input type="search" id="search-input" placeholder="Search urns, keepsakes and combos" autocomplete="off" aria-label="Search the collection">
        <button class="menu-btn" style="display:block" data-search-close>Close</button>
      </div>
      <div class="search-results" id="search-results"></div>
    </div>
    <div class="search-overlay" data-search-close></div>
    <div class="menu" id="menu" aria-hidden="true">
      <div class="menu-top">
        <span class="label">Menu</span>
        <a class="brand" href="index.html" aria-label="Everbourne home">${logoSVG("horizontal")}</a>
        <button class="menu-btn" data-menu-close>Close</button>
      </div>
      <nav class="menu-rows" aria-label="Menu">
        ${menuRows}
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
        <span>© ${new Date().getFullYear()} Everbourne</span>
        <nav class="foot-links" aria-label="Policies">
          <a href="policies.html#refunds">Refund policy</a>
          <a href="policies.html#privacy">Privacy policy</a>
          <a href="policies.html#terms">Terms of service</a>
          <a href="policies.html#shipping">Shipping policy</a>
          <a href="policies.html#contact">Contact information</a>
        </nav>
        <div class="pay" aria-label="Cards we plan to accept">
          <span>Visa</span><span>Mastercard</span><span>Amex</span><span>Discover</span>
        </div>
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
  const openBtn = $(".site-header .burger");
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
  $$(".menu-group > .row", menu).forEach((btn) =>
    btn.addEventListener("click", () => {
      const group = btn.parentElement;
      const open = !group.classList.contains("open");
      $$(".menu-group.open", menu).forEach((g) => {
        g.classList.remove("open");
        $(".row", g).setAttribute("aria-expanded", "false");
      });
      group.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
      if (open) setTimeout(() => group.scrollIntoView({ block: "nearest", behavior: "smooth" }), 480);
    })
  );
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

// Text typed by a customer is always escaped before it is shown.
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* The bag is a list of "what" and "how many". "What" is the product id, followed by
   "::" and the personalization words when the customer typed any, so the same urn
   with two different names stays as two lines. */
const NOTE_MAX = 60; // longest personalization, in characters. PLACEHOLDER: confirm with the engraver.
const bagKey = (id, note) => (note ? `${id}::${note}` : id);
const bagLines = () =>
  Object.entries(bag)
    .map(([key, qty]) => {
      const i = key.indexOf("::");
      const id = i < 0 ? key : key.slice(0, i);
      return { key, qty, note: i < 0 ? "" : key.slice(i + 2), p: PRODUCTS.find((x) => x.id === id) };
    })
    .filter((l) => l.p && l.qty > 0);

function saveBag() {
  try {
    localStorage.setItem(BAG_KEY, JSON.stringify(bag));
  } catch (e) {
    /* storage unavailable: the bag lasts for this page only */
  }
  renderBag();
}

function renderBag() {
  const lines = bagLines();
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const total = lines.reduce((n, l) => n + l.qty * l.p.price, 0);

  $$("[data-bag-count]").forEach((el) => {
    el.textContent = count;
    if (el.hasAttribute("data-hide-zero")) el.hidden = !count;
  });
  $("#bag-total").textContent = money(total);
  $(".bag-foot").hidden = !lines.length;
  $("#bag-items").innerHTML = lines.length
    ? lines
        .map(
          ({ p, qty, note, key }) => `<div class="bag-line">
        <a class="thumb" href="product.html?id=${p.id}" style="background:${p.tint}">${artSVG(p)}</a>
        <div>
          <h3>${p.name}</h3>
          <p>${p.sub}</p>
          ${note ? `<p class="bag-words">Personalized: <q>${esc(note)}</q></p>` : ""}
          <div class="qty">
            <button data-qty="-1" data-id="${esc(key)}" aria-label="Remove one ${p.name}">−</button>
            <span>${qty}</span>
            <button data-qty="1" data-id="${esc(key)}" aria-label="Add one ${p.name}">+</button>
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
      // On a product page the words in the personalization box go with the piece.
      const box = add.closest("#pdp, #pp-sticky") ? $("#pp-words") : null;
      const key = bagKey(add.dataset.add, box ? box.value.trim().replace(/\s+/g, " ").slice(0, NOTE_MAX) : "");
      bag[key] = (bag[key] || 0) + 1;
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

/* ---------- Saved items (kept on this device) ---------- */
const SAVED_KEY = "everbourne-saved";
let saved = [];
try {
  saved = (JSON.parse(localStorage.getItem(SAVED_KEY)) || []).filter((id) => productById(id));
} catch (e) {
  saved = [];
}

function renderSaved() {
  $$("[data-saved-count]").forEach((el) => {
    el.textContent = saved.length;
    el.hidden = !saved.length;
  });
  $$("[data-save]").forEach((btn) => {
    const on = saved.includes(btn.dataset.save);
    btn.setAttribute("aria-pressed", String(on));
    btn.querySelector("span").textContent = on ? "Saved" : "Save";
  });
}

function initSaved() {
  renderSaved();
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-save]");
    if (!btn) return;
    const id = btn.dataset.save;
    saved = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
    } catch (err) {
      /* storage unavailable: saved for this page only */
    }
    renderSaved();
  });
}

/* ---------- Search ---------- */
function initSearch() {
  const panel = $("#search");
  const input = $("#search-input");
  const out = $("#search-results");
  const row = (p) => `<a class="search-row" href="product.html?id=${p.id}">
      <span class="thumb" style="background:${p.tint}">${artSVG(p)}</span>
      <span class="name">${p.name}<small>${p.sub}</small></span>
      <span class="price">${money(p.price)}</span>
    </a>`;
  const draw = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) {
      out.innerHTML = `<span class="label">Popular</span>${PRODUCTS.filter((p) => p.category === "urn").map(row).join("")}`;
      return;
    }
    const hits = PRODUCTS.filter((p) => {
      const hay = `${p.name} ${p.sub} ${p.formatLabel} ${categoryName(p.category)}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
    // Menu collections ("Deer", "Urns For Mom", ...) can be found by name too.
    const cols = COLLECTIONS.filter((c) => words.every((w) => `${c.title} ${c.group}`.toLowerCase().includes(w))).slice(0, 6);
    const colHTML = cols.length
      ? `<span class="label">Collections</span><div class="search-cols">${cols.map((c) => `<a href="shop.html?c=${c.slug}">${c.title}</a>`).join("")}</div>`
      : "";
    out.innerHTML = hits.length
      ? `${colHTML}<span class="label">${hits.length} ${hits.length === 1 ? "result" : "results"}</span>${hits.slice(0, 8).map(row).join("")}`
      : colHTML || `<p class="search-empty">Nothing matches "${input.value.replace(/[<>&"]/g, "")}". Try "urn", "keepsake" or a design name.</p>`;
  };
  const setOpen = (open) => {
    document.body.classList.toggle("search-open", open);
    panel.setAttribute("aria-hidden", String(!open));
    if (open) {
      draw();
      setTimeout(() => input.focus(), 60);
    }
  };
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-search-open]")) setOpen(true);
    else if (e.target.closest("[data-search-close]")) setOpen(false);
  });
  document.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));
  input.addEventListener("input", draw);
}

/* ---------- Promises ----------
   On desktop the promises sit under the hero. On a phone they move to the
   bottom of the page, just above the footer. */
function initPromises() {
  const trust = $(".trust");
  if (!trust) return;
  const main = trust.parentElement;
  const next = trust.nextElementSibling;
  const phone = matchMedia("(max-width: 760px)");
  const place = () => (phone.matches ? main.appendChild(trust) : main.insertBefore(trust, next));
  place();
  phone.addEventListener("change", place);
}

/* ---------- Product card ---------- */
function cardHTML(p, i = 0) {
  const link = `product.html?id=${p.id}`;
  return `<div class="card reveal">
    <a class="tile" href="${link}" data-cursor style="--tint:${p.tint}" tabindex="-1" aria-hidden="true">
      <span class="tag">${p.formatLabel}</span>
      ${artSVG(p)}
    </a>
    <button class="card-heart" data-save="${p.id}" aria-pressed="false" aria-label="Save ${p.name}">${ICON.heart}<span class="vh">Save</span></button>
    <a class="meta" href="${link}"><h3>${p.name}</h3><span>${money(p.price)}</span><small class="sub">${p.sub}</small></a>
  </div>`;
}

/* ---------- The opening film ----------
   One full window at the top of the homepage. Until there is a real film it plays
   four slow scenes, one for each design.

   To show a film: put the file in the assets folder with the name film.mp4.
   It then plays here by itself. More films: film-2.mp4 and film-3.mp4; each gets
   a small picture on the right of the window to switch to it.
   A phone held upright plays film-phone.mp4 (a tall film) in place of film.mp4,
   if that file is there. */
const FILM_FILES = ["assets/film.mp4", "assets/film-2.mp4", "assets/film-3.mp4"];
const FILM_PHONE = "assets/film-phone.mp4";
const SCENE_SECONDS = 7;
const FILM_ICON = {
  pause: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>`,
  play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 5.500v13l10-6.500z"/></svg>`,
  soundOff: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500h3.500L12 6v12l-4.500-3.500H4z"/><path d="M16 9.500l4.500 5M20.500 9.500l-4.500 5"/></svg>`,
  soundOn: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500h3.500L12 6v12l-4.500-3.500H4z"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.700 7.700 0 0 1 0 11"/></svg>`,
};

function initFilm() {
  const hero = $("#film");
  const stage = $("#film-stage");
  const thumbs = $("#film-thumbs");
  const pauseBtn = $("#film-pause");
  const soundBtn = $("#film-sound");

  let videos = []; // stays empty while the drawn scenes are playing
  let index = 0;
  let userPaused = reducedMotion;
  let visible = true;
  let elapsed = 0; // seconds into the current scene
  let last = 0;
  let frame = 0;

  stage.innerHTML = DESIGNS.map((d) => `<div class="film-scene" style="--tint:${d.tint}">${urnSVG(d.shape, d.finish)}</div>`).join("");
  const scenes = $$(".film-scene", stage);

  const count = () => videos.length || scenes.length;
  const running = () => !userPaused && visible;
  const setProgress = (p) => hero.style.setProperty("--p", p.toFixed(4));

  const play = (v) => {
    const started = v.play();
    // Some phones refuse to start a film by themselves: show the play button instead.
    if (started) started.catch(() => { if (!userPaused) { userPaused = true; sync(); } });
  };

  const drawThumbs = () => {
    thumbs.hidden = videos.length === 1;
    thumbs.setAttribute("aria-label", videos.length ? "Choose a film" : "Choose a scene");
    thumbs.innerHTML = videos.length
      ? videos.map((v, i) => `<button type="button" aria-pressed="false" aria-label="Film ${i + 1}"><video src="${v.dataset.src}#t=1" muted playsinline preload="metadata" tabindex="-1"></video></button>`).join("")
      : DESIGNS.map((d) => `<button type="button" aria-pressed="false" aria-label="${d.name}" style="--tint:${d.tint}">${urnSVG(d.shape, d.finish)}</button>`).join("");
  };

  const show = (i) => {
    index = (i + count()) % count();
    elapsed = 0;
    setProgress(0);
    if (videos.length) {
      videos.forEach((v, n) => {
        v.classList.toggle("on", n === index);
        if (n !== index) return v.pause();
        v.currentTime = 0;
        if (running()) play(v);
      });
    } else {
      scenes[index].style.setProperty("--z", 0);
      scenes.forEach((s, n) => s.classList.toggle("on", n === index));
    }
    $$("button", thumbs).forEach((b, n) => b.setAttribute("aria-pressed", String(n === index)));
  };

  const tick = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (videos.length) {
      const v = videos[index];
      if (v.duration) setProgress(v.currentTime / v.duration);
    } else {
      elapsed += dt;
      const p = Math.min(1, elapsed / SCENE_SECONDS);
      setProgress(p);
      scenes[index].style.setProperty("--z", p.toFixed(4));
      if (p >= 1) show(index + 1);
    }
    frame = running() ? requestAnimationFrame(tick) : 0;
  };

  // Brings the buttons, the film and the clock in line with "paused or not".
  function sync() {
    hero.classList.toggle("is-paused", userPaused);
    pauseBtn.innerHTML = userPaused ? FILM_ICON.play : FILM_ICON.pause;
    pauseBtn.setAttribute("aria-label", userPaused ? "Play" : "Pause");
    const v = videos[index];
    if (v) running() ? play(v) : v.pause();
    cancelAnimationFrame(frame);
    last = performance.now();
    frame = running() ? requestAnimationFrame(tick) : 0;
  }

  pauseBtn.addEventListener("click", () => { userPaused = !userPaused; sync(); });
  soundBtn.addEventListener("click", () => {
    const muted = !videos[index].muted;
    videos.forEach((v) => (v.muted = muted));
    soundBtn.innerHTML = muted ? FILM_ICON.soundOff : FILM_ICON.soundOn;
    soundBtn.setAttribute("aria-label", muted ? "Turn sound on" : "Turn sound off");
  });
  thumbs.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) show($$("button", thumbs).indexOf(b));
  });
  // Rest while the window is scrolled out of view.
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: 0.12 }).observe(hero);

  soundBtn.innerHTML = FILM_ICON.soundOff;
  drawThumbs();
  show(0);
  sync();

  // Look for real films by name. If the first one is there, it takes over from the scenes.
  const load = (src, first) => new Promise((done) => {
    const v = document.createElement("video");
    v.className = "film-video";
    v.muted = true;
    v.playsInline = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.preload = first ? "auto" : "metadata";
    v.dataset.src = src;
    v.addEventListener("loadedmetadata", () => done(v), { once: true });
    v.addEventListener("error", () => done(null), { once: true });
    v.src = src;
  });
  (async () => {
    const found = [];
    const upright = matchMedia("(max-width: 760px) and (orientation: portrait)").matches;
    for (const src of FILM_FILES) {
      let v = !found.length && upright ? await load(FILM_PHONE, true) : null; // the tall film, on a phone
      if (!v) v = await load(src, !found.length);
      if (!v) break;
      found.push(v);
    }
    if (!found.length) return;
    found.forEach((v) => {
      v.loop = found.length === 1;
      v.addEventListener("ended", () => show(index + 1));
      stage.appendChild(v);
    });
    videos = found;
    hero.classList.add("has-film");
    soundBtn.hidden = false;
    drawThumbs();
    setTimeout(() => { show(0); sync(); }, 40);
    setTimeout(() => scenes.forEach((s) => s.remove()), 1800);
  })();
}

/* ---------- Home ---------- */
/* New arrivals. On a computer: a row of pieces, each opening its page.
   On a phone (after the Christian Louboutin block): one large picture, and under it a
   strip of small pictures that slides sideways over a short line that stays in the
   middle. The piece standing over the line is the one shown large, so the large picture
   changes as the strip is dragged. Touching another small picture slides it to the line;
   touching the large picture, or the small picture already over the line, opens its page. */
function initNew() {
  const row = $("#na-row");
  const view = $("#na-view");
  if (!row || !view || typeof NEW_ARRIVALS === "undefined") return;
  const items = NEW_ARRIVALS.map(productById).filter(Boolean);
  if (!items.length) {
    $("#new").hidden = true;
    return;
  }
  const href = (p) => `product.html?id=${p.id}`;
  row.style.setProperty("--n", items.length);
  row.innerHTML = items.map((p) => `<li><a href="${href(p)}" aria-label="${esc(p.name)}" data-cursor>${artSVG(p)}<span>${esc(p.name)}</span></a></li>`).join("");
  view.innerHTML = items.map((p) => `<a href="${href(p)}" aria-label="${esc(p.name)}">${artSVG(p)}</a>`).join("");

  const phone = matchMedia("(max-width: 760px)");
  const thumbs = $$("li", row);
  const slides = $$("a", view);
  const step = () => thumbs[0].offsetWidth || 1; // the width of one small picture
  const over = () => Math.max(0, Math.min(items.length - 1, Math.round(row.scrollLeft / step()))); // the one over the line
  let shown = -1;
  const show = (i) => {
    if (i === shown) return;
    shown = i;
    slides.forEach((s, k) => s.classList.toggle("on", k === i));
    thumbs.forEach((t, k) => t.classList.toggle("on", k === i));
  };
  row.addEventListener("scroll", () => phone.matches && show(over()), { passive: true });
  let settle = 0;
  row.addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (!li || !phone.matches) return;
    const i = thumbs.indexOf(li);
    if (i === over()) return; // already over the line: the link opens its page
    e.preventDefault();
    const left = i * step();
    row.scrollTo({ left, behavior: reducedMotion ? "auto" : "smooth" });
    // If the browser did not glide there, go there anyway
    clearTimeout(settle);
    settle = setTimeout(() => {
      if (over() !== i) row.scrollLeft = left;
      show(over());
    }, 900);
  });
  const reset = () => show(phone.matches ? over() : 0);
  phone.addEventListener ? phone.addEventListener("change", reset) : phone.addListener(reset);
  addEventListener("resize", reset);
  reset();
}

/* In their words (after the reviews block on firstchair.app): one customer's words in
   large letters, an arrow on each side, and a row of cards under it. Choosing a card,
   pressing an arrow or (on a phone) sliding the cards shows another customer's words.
   The words come from REVIEWS in js/products.js. While that list is empty, the made-up
   SAMPLE_REVIEWS are shown, with a line under them that says plainly that they are samples
   (switch: SHOW_SAMPLE_REVIEWS). With neither, the section stays hidden. */
function initReviews() {
  const sec = $("#words");
  if (!sec) return;
  const ok = (r) => r && r.words && r.name;
  const real = (typeof REVIEWS === "undefined" ? [] : REVIEWS).filter(ok);
  // The made-up samples: only while there are no real ones and the switch in products.js is on
  const samples = typeof SAMPLE_REVIEWS !== "undefined" && typeof SHOW_SAMPLE_REVIEWS !== "undefined" && SHOW_SAMPLE_REVIEWS ? SAMPLE_REVIEWS.filter(ok) : [];
  const list = real.length ? real : samples;
  if (!list.length) return; // nothing to show: the section stays hidden
  sec.hidden = false;
  sec.classList.toggle("single", list.length < 2);
  if (!real.length) $("#rv-sample").hidden = false;

  const quotes = $("#rv-quotes");
  const cards = $("#rv-cards");
  $("#rv-back").innerHTML = logoSVG("icon", "rv-logo");
  $$("#rv-back svg").forEach((g) => { g.removeAttribute("role"); g.removeAttribute("aria-label"); });

  const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const said = (words) => `“${words.trim().replace(/^["“”]+|["“”]+$/g, "")}”`;
  quotes.innerHTML = list
    .map((r) => `<blockquote class="rv-quote">${said(r.words).split(/\s+/).map((w, k) => `<span class="w" style="--w:${k}">${esc(w)}</span>`).join(" ")}</blockquote>`)
    .join("");
  cards.innerHTML = list
    .map((r, i) => {
      const p = r.bought ? productById(r.bought) : null;
      return `<li class="rv-card${p ? "" : " no-line"}">
        <span class="rv-face" aria-hidden="true">${esc(initials(r.name))}</span>
        <button class="rv-pick" type="button" aria-pressed="false" aria-label="Show the words of ${esc(r.name)}" data-i="${i}"><b>${esc(r.name)}</b>${r.place ? `<small>${esc(r.place)}</small>` : ""}</button>
        ${p ? `<a class="rv-bought" href="product.html?id=${p.id}">${esc(p.name)}</a>` : ""}
      </li>`;
    })
    .join("");

  const qs = $$(".rv-quote", quotes);
  const cs = $$(".rv-card", cards);
  const phone = matchMedia("(max-width: 760px)");
  const WAIT = 7000; // how long each customer's words stay before the next, in milliseconds
  let now = -1;
  let seen = false; // the section has come into view
  let timer = 0;
  let held = false; // the pointer or the keyboard is on the section
  let gliding = 0; // the row of cards is being moved by us, not by a finger

  const centre = (i, smooth) => {
    const c = cs[i];
    const left = c.offsetLeft - (cards.clientWidth - c.offsetWidth) / 2;
    const max = cards.scrollWidth - cards.clientWidth;
    if (max <= 0) return;
    const to = Math.max(0, Math.min(max, left));
    clearTimeout(gliding);
    cards.scrollTo({ left: to, behavior: smooth && !reducedMotion ? "smooth" : "auto" });
    // If the browser did not glide there, go there anyway, and look once more to be sure.
    // While `gliding` is set, the sliding is ours and does not choose a card.
    let tries = 0;
    const check = () => {
      if (Math.abs(cards.scrollLeft - to) > 4 && tries++ < 3) {
        cards.scrollTo({ left: to, behavior: "instant" });
        gliding = setTimeout(check, 180);
      } else gliding = setTimeout(() => { gliding = 0; }, 160);
    };
    gliding = setTimeout(check, 700);
  };
  const show = (i, move = true) => {
    i = (i + list.length) % list.length;
    if (i !== now) {
      now = i;
      qs.forEach((q, k) => {
        q.classList.toggle("on", k === i && seen);
        q.setAttribute("aria-hidden", k === i ? "false" : "true");
      });
      cs.forEach((c, k) => {
        c.classList.toggle("on", k === i);
        $(".rv-pick", c).setAttribute("aria-pressed", k === i ? "true" : "false");
      });
    }
    if (move) centre(i, true);
    wait();
  };
  // Move on by itself, unless someone is reading, choosing, or motion is switched off
  const wait = () => {
    clearTimeout(timer);
    if (!seen || held || reducedMotion || list.length < 2 || document.hidden) return;
    timer = setTimeout(() => show(now + 1), WAIT);
  };

  $("#rv-prev").addEventListener("click", () => show(now - 1));
  $("#rv-next").addEventListener("click", () => show(now + 1));
  cards.addEventListener("click", (e) => {
    const b = e.target.closest(".rv-pick");
    if (b) show(+b.dataset.i);
  });
  const hold = (on) => () => { held = on; wait(); };
  sec.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && hold(true)());
  sec.addEventListener("pointerleave", hold(false));
  sec.addEventListener("focusin", hold(true));
  sec.addEventListener("focusout", hold(false));
  document.addEventListener("visibilitychange", wait);

  // On a phone: after the cards are slid by hand, show the words of the card in the middle
  let settle = 0;
  cards.addEventListener("touchstart", () => { clearTimeout(gliding); gliding = 0; }, { passive: true }); // a finger takes over
  cards.addEventListener("scroll", () => {
    if (!phone.matches || gliding) return;
    clearTimeout(settle);
    settle = setTimeout(() => {
      const mid = cards.scrollLeft + cards.clientWidth / 2;
      let best = 0;
      cs.forEach((c, k) => {
        if (Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) < Math.abs(cs[best].offsetLeft + cs[best].offsetWidth / 2 - mid)) best = k;
      });
      show(best, false);
    }, 140);
  }, { passive: true });

  // A sideways stroke of the finger over the words: the next or the one before
  let x0 = null, y0 = 0;
  quotes.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  quotes.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    const dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) show(now + (dx < 0 ? 1 : -1));
  }, { passive: true });

  // Begin when the section comes into view, so the first words are seen arriving
  const begin = () => {
    if (seen) return;
    seen = true;
    qs[now].classList.add("on");
    wait();
  };
  show(0, false);
  centre(0, false);
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((en) => {
      if (en.some((e) => e.isIntersecting)) { begin(); io.disconnect(); }
    }, { threshold: 0.3 });
    io.observe(sec);
    setTimeout(() => { // a tab kept in the background never reports: do not leave the words hidden
      const r = sec.getBoundingClientRect();
      if (!seen && r.top < innerHeight && r.bottom > 0) begin();
    }, 1500);
  } else begin();
}

/* "Who are you remembering?" on the home page: four tall picture cards, light ones,
   each opening one part of the shop. A photograph named who-<name>.jpg in the assets
   folder covers the drawing by itself. A second picture named who-<name>-memory.jpg
   is a memory: it fills the card first, then slowly dissolves into the photograph. */
function initMore() {
  const grid = $("#who-grid");
  if (!grid) return;
  // Words drawn on an urn, to show personalization. The name is only an example.
  const engraved = (svg) => `<span class="engr-art">${svg}<span class="engr" aria-hidden="true"><i>In loving memory</i><b>Eleanor Hayes</b><small>1941 &ndash; 2024</small></span></span>`;
  const paw = `<span class="who-paw" aria-hidden="true"><svg viewBox="0 0 24 24"><ellipse cx="5.600" cy="10.400" rx="2" ry="2.600"/><ellipse cx="9.800" cy="6.400" rx="2" ry="2.700"/><ellipse cx="14.400" cy="6.400" rx="2" ry="2.700"/><ellipse cx="18.500" cy="10.400" rx="2" ry="2.600"/><path d="M12.100 11.600c-3 0-5.200 3-5.200 5.200 0 1.600 1.200 2.300 2.600 2.300 1 0 1.700-.500 2.600-.500s1.600.500 2.600.500c1.400 0 2.600-.700 2.600-2.300 0-2.200-2.200-5.200-5.200-5.200z"/></svg></span>`;
  const art = (id) => artSVG(productById(id));
  const cards = [
    { id: "loved", name: "For someone dear", line: "A full-size urn, for all of the ashes", href: "shop.html?cat=urn", tint: "#E3DFD2", art: art("classic-urn") },
    { id: "pet", name: "For a pet", line: "Dogs, cats and every faithful friend", href: collectionLink("Pet Urns"), tint: "#E2D8C8", art: art("tasty-urn") + paw },
    { id: "share", name: "Keepsakes and sets", line: "When a family shares the ashes", href: "shop.html?cat=keepsake", tint: "#D9DCE0", art: art("monar-1-4") },
    { id: "name", name: "Made personal", line: "Their name, a date or a few words", href: "#personal", tint: "#DCE0D5", art: engraved(urnSVG("classic", "pearl")) },
  ];
  grid.innerHTML = cards.map((c) => `<a class="pcard light" href="${c.href}" style="--tint:${c.tint}" data-cursor>
      ${c.art}
      <img class="pc-photo" src="assets/who-${c.id}.jpg" alt="" loading="lazy" onload="this.classList.add('on');this.parentNode.classList.add('has-photo')" onerror="this.remove()">
      <img class="pc-memory" src="assets/who-${c.id}-memory.jpg" alt="" loading="lazy" onload="this.classList.add('on')" onerror="this.remove()">
      <span class="pc-cap"><b>${c.name}</b><small>${c.line}</small>${GO_ICON}</span>
    </a>`).join("");
}

// The small arrow on the picture cards.
const GO_ICON = `<span class="go" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M2.500 9.500 9.500 2.500M4 2.500h5.500V8"/></svg></span>`;

/* The event that is running now, or null on a normal day. Set in js/products.js (EVENT).
   index.html?event=preview shows the event page without switching it on. */
function eventNow() {
  if (typeof EVENT === "undefined" || !EVENT) return null;
  if (new URLSearchParams(location.search).get("event") === "preview") return EVENT;
  if (!EVENT.on) return null;
  if (EVENT.until && new Date() > new Date(`${EVENT.until}T23:59:59`)) return null;
  return EVENT;
}

function initHome() {
  if (!$("#film")) return;
  initFilm();

  // The large panels. Each shows a drawing until there are photographs or films.
  const art = (id) => artSVG(productById(id));
  $("#tile-urn").insertAdjacentHTML("afterbegin", art("classic-urn"));
  $("#tile-keepsake").insertAdjacentHTML("afterbegin", art("tasty-4"));
  $("#pane-combo").innerHTML = art("monar-1-4");
  $("#pane-name").insertAdjacentHTML("afterbegin", art("teardrop-1-1"));

  $("#featured").innerHTML = BEST_SELLERS.map(productById).filter(Boolean).map(railCard).join("");
  $("#pair-combo").innerHTML = ["classic-1-1", "teardrop-1-4"].map(productById).map(railCard).join("");

  // The four designs, numbered. Each is shown as a silhouette: only its outline, in a deeper
  // tone of its own background colour. The outlines are pictures of the real 3D models, all at
  // the same scale: assets/shapes/classic.png, monar.png, tasty.png, teardrop.png.
  $("#designs").innerHTML = DESIGNS.map((d, i) => {
    const p = productById(`${d.id}-urn`);
    return `<a href="product.html?id=${p.id}" style="--i:${i}" data-cursor>
      <span class="n">${pad2(i + 1)}</span>
      <span class="t" style="background:${d.tint}"><img class="urn sil" src="assets/shapes/${d.id}.png" alt="${d.name} urn, in outline" loading="lazy"></span>
      <span class="cap">${d.name}</span>
    </a>`;
  }).join("");

  // Tall picture cards: the five ways each design is sold, each drawn in a different design.
  // A photograph named card-<way>.jpg in the assets folder covers the drawing by itself.
  const ev = eventNow();
  const tag = ev && ev.tag ? ` <i>| ${esc(ev.tag)}</i>` : "";
  document.body.classList.toggle("event-on", !!ev);
  const ways = $("#ways");
  if (ways) {
    ways.innerHTML = FORMATS.map((f, i) => {
      const d = DESIGNS[i % DESIGNS.length];
      const p = productById(`${d.id}-${f.id}`);
      const picture = f.id === "keepsake" ? urnSVG(d.shape, d.finish) : artSVG(p);
      const name = f.category === "combo" ? f.sub : f.label;
      return `<a class="pcard${f.id === "keepsake" ? " small" : ""}" href="shop.html?cat=${f.category}" style="--tint:${d.tint}" data-cursor>
        ${picture}
        <img class="pc-photo" src="assets/card-${f.id}.jpg" alt="" loading="lazy" onload="this.classList.add('on')" onerror="this.remove()">
        <span class="pc-cap"><b>${name}${tag}</b><small>${f.category === "combo" ? "A set" : f.sub}</small>${GO_ICON}</span>
      </a>`;
    }).join("");
  }

  // The moving band: the event when one is running, the normal words otherwise.
  const band = $("#event");
  if (band) {
    if (ev) {
      $("#event-name").textContent = ev.name || "";
      $("#event-offer").textContent = ev.offer || "";
      const note = $("#event-note");
      note.textContent = ev.note || "";
      note.hidden = !ev.note;
      band.setAttribute("aria-label", ev.name || "Event");
    }
    const links = [
      ["Urns", "shop.html?cat=urn", "classic-urn"],
      ["Keepsakes", "shop.html?cat=keepsake", "tasty-keepsake"],
      ["Combos", "shop.html?cat=combo", "monar-1-4"],
      ["All pieces", "shop.html", "teardrop-urn"],
    ];
    $("#event-cards").innerHTML = links.map(([name, href, id]) => {
      const p = productById(id);
      return `<a class="ev-card" href="${href}" style="--tint:${p ? p.tint || "#DDD9CC" : "#DDD9CC"}">
        <span class="ev-art">${p ? (p.format === "keepsake" ? urnSVG(p.shape, p.finish) : artSVG(p)) : ""}</span>
        <span class="ev-cap"><b>${name}${tag}</b>${GO_ICON}</span>
      </a>`;
    }).join("");
  }

  // Personalization band: the small pictures change the large one.
  const inset = $("#inset-art");
  const thumbs = $("#inset-thumbs");
  thumbs.innerHTML = DESIGNS.map((d) => `<button type="button" data-design="${d.id}" aria-pressed="false" aria-label="${d.name}">${art(`${d.id}-urn`)}</button>`).join("");
  let insetFilm = false; // true once the film of a personalized urn has taken the place of the pictures
  const showDesign = (id) => {
    if (insetFilm) return;
    inset.innerHTML = art(`${id}-urn`);
    inset.href = `product.html?id=${id}-urn`;
    inset.parentElement.style.setProperty("--tint", (DESIGNS.find((d) => d.id === id) || {}).tint || "#e3dfd2"); // the light behind it
    $$("button", thumbs).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.design === id)));
  };
  thumbs.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) showDesign(b.dataset.design);
  });
  showDesign(DESIGNS[0].id);

  // A short film of a personalized urn. If assets/personal.mp4 is there it takes the place of
  // the pictures and the small design buttons; without the file the pictures stay.
  // It has no sound, plays in a loop, and rests while it is off the screen.
  {
    const v = document.createElement("video");
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.preload = "metadata";
    v.setAttribute("aria-label", "A personalized urn, turning");
    v.addEventListener("loadedmetadata", () => {
      insetFilm = true;
      inset.innerHTML = "";
      inset.appendChild(v);
      inset.href = "shop.html";
      inset.parentElement.classList.add("has-film");
      inset.parentElement.style.setProperty("--tint", "#e3dfd2");
      if (reducedMotion) { v.controls = true; return; }
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { const started = v.play(); if (started) started.catch(() => { v.controls = true; }); }
        else v.pause();
      }, { threshold: 0.2 }).observe(v);
    }, { once: true });
    v.src = "assets/personal.mp4";
  }

  initNew();
  initReviews();
  initMore();
  initCalculator();
}

/* A fine line under a sideways row shows how far along it you are.
   It hides itself when the whole row already fits. */
function initRails() {
  $$(".rail-bar").forEach((bar) => {
    const rail = bar.closest("section").querySelector(".rail");
    const thumb = bar.firstElementChild;
    const update = () => {
      const fits = rail.scrollWidth <= rail.clientWidth + 2;
      bar.hidden = fits;
      if (fits) return;
      thumb.style.width = `${(rail.clientWidth / rail.scrollWidth) * 100}%`;
      thumb.style.left = `${(rail.scrollLeft / rail.scrollWidth) * 100}%`;
    };
    rail.addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    new MutationObserver(update).observe(rail, { childList: true });
    update();
  });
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
  const params = new URLSearchParams(location.search);
  const col = collectionBySlug(params.get("c")); // a menu collection, e.g. shop.html?c=deer
  let active = col ? "collection" : params.get("cat") || "all";
  let type = params.get("type"); // one kind of combo, e.g. "1-4"
  if (!["all", "saved", "collection"].includes(active) && !CATEGORIES.some((c) => c.id === active)) active = "all";
  if (active !== "combo" || !FORMATS.some((f) => f.id === type)) type = null;

  const title = $("#lp-title");
  if (col) {
    document.title = `${col.title} — Everbourne`;
    title.textContent = col.title;
    $(".lp-intro").textContent = col.group ? `${col.menu} · ${col.group}` : "";
  }

  const draw = () => {
    if (!col) title.textContent = { all: "The collection", saved: "Saved" }[active] || categoryName(active);
    const tabs = [{ id: "all", name: "All" }, ...CATEGORIES];
    if (active === "saved" || saved.length) tabs.push({ id: "saved", name: "Saved" });
    filters.innerHTML = tabs
      .map((c) => `<button class="chip" data-cat="${c.id}" aria-pressed="${c.id === active}">${c.name}</button>`)
      .join("");
    if (active === "collection") {
      // A collection with nothing in it yet says so, then shows the current range.
      const own = productsIn(col);
      const soon = `<p class="soon">The ${col.title} collection is being prepared and will appear here. Until then, this is our current collection.</p>`;
      if (!own.length && !$(".soon")) grid.insertAdjacentHTML("beforebegin", soon);
      grid.innerHTML = (own.length ? own : PRODUCTS).map(cardHTML).join("");
      $("#count").textContent = own.length ? `${pad2(own.length)} pieces` : "Coming soon";
      renderSaved();
      observeReveals();
      return;
    }
    const list =
      active === "saved"
        ? PRODUCTS.filter((p) => saved.includes(p.id))
        : PRODUCTS.filter((p) => (active === "all" || p.category === active) && (!type || p.format === type));
    grid.innerHTML = list.length
      ? list.map(cardHTML).join("")
      : `<p class="empty">${active === "saved" ? "Nothing saved yet. Open any urn and choose Save to keep it here." : "Nothing here yet."}</p>`;
    const noun = { all: "pieces", combo: "combos", keepsake: "keepsakes", saved: "saved" }[active] || "urns";
    $("#count").textContent = `${pad2(list.length)} ${noun}`;
    renderSaved();
    observeReveals();
  };
  // On the Saved view, taking the heart off a piece removes it from the page.
  grid.addEventListener("click", (e) => {
    if (active === "saved" && e.target.closest("[data-save]")) setTimeout(draw);
  });
  filters.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    if (col) {
      // Leaving a collection page: load the normal listing so its heading comes back.
      location.href = btn.dataset.cat === "all" ? "shop.html" : `shop.html?cat=${btn.dataset.cat}`;
      return;
    }
    active = btn.dataset.cat;
    type = null;
    history.replaceState(null, "", active === "all" ? "shop.html" : `shop.html?cat=${active}`);
    draw();
  });
  draw();
}

/* ---------- Product ----------
   One page for every product. Choosing another design or size redraws the page
   in place. "Complete the set" turns an urn or a keepsake into the matching
   combo, at the combo's lower price. */

/* What the pieces of a combo would cost bought one by one. */
function separatePrice(p) {
  const price = (format) => productById(`${p.design}-${format}`).price;
  if (p.format === "1-1") return price("urn") + price("keepsake");
  if (p.format === "1-4") return price("urn") + 4 * price("keepsake");
  if (p.format === "4") return 4 * price("keepsake");
  return p.price;
}

/* A drawing of the urn and the keepsake at their true sizes, side by side. */
function scaleSVG(p) {
  const mark = (x, top, text, cx) =>
    `<path d="M${x - 3} ${top}h6M${x} ${top}V226M${x - 3} 226h6" fill="none" stroke="#9A7B4F" stroke-width=".7"/>
     <text x="${cx}" y="249" text-anchor="middle" font-family="Jost, sans-serif" font-size="7.500" letter-spacing="1.200" fill="#4a4840">${text}</text>`;
  return `<svg class="urn scale" viewBox="0 0 260 256" role="img" aria-label="The ${URN_HEIGHT}-inch urn and the ${KEEPSAKE_HEIGHT}-inch keepsake at their true sizes">
    ${urnPiece(p.shape, p.finish, 104, 226, 0.92)}
    ${urnPiece(p.shape, p.finish, 212, 226, 0.276)}
    ${mark(20, 48, `${URN_HEIGHT} IN`, 104)}${mark(244, 172, `${KEEPSAKE_HEIGHT} IN`, 212)}
  </svg>`;
}

const PP_ICON = {
  pencil: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/></svg>`,
  truck: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.500 7h11v9h-11zM13.500 10h4l3 3v3h-7z"/><circle cx="7" cy="17.500" r="1.700"/><circle cx="17" cy="17.500" r="1.700"/></svg>`,
  plus: `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1v10M1 6h10"/></svg>`,
  check: `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1.500 6.500l3 3 6-7"/></svg>`,
};

/* A card in the "You may also love" row. */
function railCard(p) {
  return `<div class="rail-card">
    <a class="rail-tile" href="product.html?id=${p.id}" data-cursor tabindex="-1" aria-hidden="true">${artSVG(p)}</a>
    <button class="rail-heart" data-save="${p.id}" aria-pressed="false" aria-label="Save ${p.name}">${ICON.heart}<span class="vh">Save</span></button>
    <a class="rail-meta" href="product.html?id=${p.id}">
      <h3>${p.name}</h3>
      <p><b>${money(p.price)}</b>${separatePrice(p) > p.price ? `<s>${money(separatePrice(p))}</s>` : ""}<span>${p.sub}</span></p>
    </a>
  </div>`;
}

function initProduct() {
  const root = $("#pdp");
  if (!root) return;
  let p = productById(new URLSearchParams(location.search).get("id"));
  if (!p) {
    root.innerHTML = `<div style="padding:80px 0"><h1 class="serif" style="font-size:56px">We couldn't find that urn.</h1>
      <p style="margin-top:20px"><a class="link" href="shop.html">Back to the collection</a></p></div>`;
    $$("#related-section, .useful, .pp-promises").forEach((el) => (el.hidden = true));
    return;
  }

  const sticky = $("#pp-sticky");
  let extra = null; // the piece chosen under "Complete the set"
  let first = true;

  // What goes in the bag: the product itself, or the combo once a matching piece is added.
  const chosen = () => (extra ? productById(`${p.design}-${extra.makes}`) : p);
  const noun = () => (p.format === "urn" ? "urn" : p.format === "keepsake" ? "keepsake" : "set");

  // The pieces that complete an urn or a keepsake, and the combo each one makes.
  const setPieces = () => {
    const piece = (format, makes) => ({ ...productById(`${p.design}-${format}`), makes });
    if (p.format === "urn") return [piece("keepsake", "1-1"), piece("4", "1-4")];
    if (p.format === "keepsake") return [piece("urn", "1-1")];
    return [];
  };

  const TABS = [
    ["description", "Description"],
    ["details", "Details"],
    ["shipping", "Shipping"],
    ["personal", "Personalization"],
    ["reviews", "Reviews"],
  ];
  const CAPS = ["Illustration — product photo to come", "Urn and keepsake, to scale"];
  // The 3D model of the piece on show, if it has one (MODELS in js/products.js)
  const model3d = () => (typeof MODELS !== "undefined" && MODELS[p.id]) || null;
  // The words under each picture, in order. A product with a photograph is not called an illustration.
  const slideCaps = () => [typeof PHOTOS !== "undefined" && PHOTOS[p.id] ? esc(p.name) : CAPS[0], ...(model3d() ? ["In 3D: drag to turn"] : []), CAPS[1]];
  let tab = "description"; // stays open while you change design or size
  let words = ""; // the personalization typed so far; kept while you change design or size

  const drawBuy = () => {
    const c = chosen();
    const btn = $(".pp-add", root);
    btn.dataset.add = c.id;
    btn.innerHTML = `<span>${extra ? "Add the set" : "Add to bag"}</span><span>${money(c.price)}</span>`;
    const saving = extra ? p.price + extra.price - c.price : 0;
    $(".pp-add-note", root).textContent = extra
      ? `Together they are priced as the ${c.formatLabel} set: ${money(c.price)}${saving > 0 ? `, ${money(saving)} less than buying them one by one` : ""}.`
      : "";
    $$(".set-row", root).forEach((row) => {
      const on = !!extra && row.dataset.piece === extra.id;
      row.classList.toggle("on", on);
      const b = $("button", row);
      b.setAttribute("aria-pressed", String(on));
      b.innerHTML = on ? `${PP_ICON.check}<span>Added</span>` : `${PP_ICON.plus}<span>Add</span>`;
    });
    sticky.innerHTML = `<div><b>${c.name}</b><span>${money(c.price)}</span></div><button class="btn" data-add="${c.id}">Add to bag</button>`;
  };

  const drawTab = () => {
    $$(".pp-tabs button", root).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === tab)));
    $$(".pp-panel", root).forEach((el) => (el.hidden = el.dataset.panel !== tab));
  };

  const draw = () => {
    extra = null;
    document.title = `${p.name} — Everbourne`;
    // Search engines read these; they follow the piece on show.
    const about = `${p.name}, ${p.sub}. ${p.blurb}`;
    $$('meta[name="description"], meta[property="og:description"]').forEach((m) => (m.content = about));
    $$('meta[property="og:title"]').forEach((m) => (m.content = document.title));
    $("#crumb").textContent = p.name;
    const rv = first ? " reveal" : "";
    const design = DESIGNS.find((d) => d.id === p.design);
    const format = FORMATS.find((f) => f.id === p.format);
    const was = separatePrice(p);
    const pieces = setPieces();

    // Design: a small picture of each one, in the size you are looking at.
    const designs = DESIGNS.map((d) => {
      const x = productById(`${d.id}-${p.format}`);
      return `<a class="pp-design" href="product.html?id=${x.id}" data-go="${x.id}" title="${d.name}" aria-label="${d.name}"${d.id === p.design ? ' aria-current="true"' : ""}>${artSVG(x)}</a>`;
    }).join("");

    // Size: plain words; the one chosen is underlined.
    const sizes = FORMATS.map((f) => {
      const x = productById(`${p.design}-${f.id}`);
      return `<a class="pp-size" href="product.html?id=${x.id}" data-go="${x.id}" title="${f.sub}"${f.id === p.format ? ' aria-current="true"' : ""}>${f.label}</a>`;
    }).join("");

    const setHTML = pieces.length
      ? `<div class="pp-opt pp-set">
          <div class="pp-opt-head"><span>Complete the set</span><b>Pay the set price</b></div>
          <div class="pp-set-list">
          ${pieces.map((x) => {
            const combo = productById(`${p.design}-${x.makes}`);
            const save = p.price + x.price - combo.price;
            return `<div class="set-row" data-piece="${x.id}">
              <a class="thumb" href="product.html?id=${x.id}" data-go="${x.id}" aria-label="${x.name}">${artSVG(x)}</a>
              <div>
                <h3>${x.name}</h3>
                <p><b>+${money(combo.price - p.price)}</b><s>${money(x.price)}</s>${save > 0 ? `<em>Save ${money(save)}</em>` : ""}</p>
              </div>
              <button type="button" aria-pressed="false"></button>
            </div>`;
          }).join("")}
          </div>
        </div>`
      : "";

    const panels = {
      description: `<p>${p.blurb}</p>`,
      details: `<dl class="specs">${p.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`,
      shipping: `<p>Free tracked shipping on every order, delivered across the USA. Delivery times are shown at checkout before you pay.</p>
        <p>If your order arrives damaged, we replace it free. For more, see our <a href="policies.html#shipping">shipping policy</a> and <a href="policies.html#refunds">refund policy</a>.</p>`,
      personal: `<p>Personalization is included at no extra cost: a name, a date or a few words, so it belongs to one person only.</p>
        <p>Type the words in the Personalization box above before you add the piece to your bag. Leave the box empty if you would like it plain.</p>`,
      reviews: `<p>No reviews yet. Reviews from customers will appear here once orders have been delivered.</p>`,
    };

    root.innerHTML = `
      <div class="pp-gallery${rv}">
        <div class="pp-track" tabindex="0" aria-label="Pictures of the ${p.name}">
          <div class="pp-slide">${artSVG(p)}</div>
          ${model3d() ? `<div class="pp-slide pp-3d"><p class="v3-wait">3D view</p></div>` : ""}
          <div class="pp-slide">${scaleSVG(p)}</div>
        </div>
        <div class="pp-gbar">
          <span class="pp-cap">${slideCaps()[0]}</span>
          <span class="pp-nav">
            <span class="pp-count">01 / ${pad2(slideCaps().length)}</span>
            <button type="button" data-slide="-1" aria-label="Previous picture">Prev</button>
            <button type="button" data-slide="1" aria-label="Next picture">Next</button>
          </span>
        </div>
      </div>

      <div class="pp-head${rv}">
        <h1>${p.name}</h1>
        <p class="pp-price">
          <b>${money(p.price)}</b>
          ${was > p.price ? `<s>${money(was)}</s><em>Save ${money(was - p.price)} as a set</em>` : ""}
        </p>
        <p class="pp-sub">${p.sub}</p>
      </div>

      <div class="pp-body${rv}">
        <div class="pp-opt">
          <div class="pp-opt-head"><span>Design</span><b>${design.name}</b></div>
          <div class="pp-designs">${designs}</div>
        </div>

        <div class="pp-opt">
          <div class="pp-opt-head"><span>Size</span><b>${format.sub}</b><a href="index.html#guide">Size guide</a></div>
          <div class="pp-sizes">${sizes}</div>
        </div>

        ${setHTML}

        <div class="pp-opt pp-words">
          <div class="pp-opt-head"><label for="pp-words">Personalization</label><b>Free</b><span class="pp-words-count" aria-hidden="true">${words.length} / ${NOTE_MAX}</span></div>
          <input type="text" id="pp-words" maxlength="${NOTE_MAX}" value="${esc(words)}" placeholder="A name, a date or a few words" autocomplete="off" spellcheck="false" aria-describedby="pp-words-note">
          <p class="pp-words-note" id="pp-words-note">Optional. Leave it empty for a plain piece.</p>
        </div>

        <div class="pp-buy">
          <button class="pp-save" data-save="${p.id}" aria-pressed="false" aria-label="Save ${p.name}">${ICON.heart}<span class="vh">Save</span></button>
          <button class="btn pp-add" data-add="${p.id}"></button>
        </div>
        <p class="pp-add-note" aria-live="polite"></p>
        <p class="pp-fine"><span>Free tracked shipping across the USA</span><span>Personalized free</span><span>Replaced free if it arrives damaged</span></p>

        <div class="pp-tabs" role="tablist" aria-label="About this piece">
          ${TABS.map(([id, name]) => `<button type="button" role="tab" id="tab-${id}" aria-controls="panel-${id}" aria-selected="false" data-tab="${id}">${name}</button>`).join("")}
        </div>
        ${TABS.map(([id]) => `<div class="pp-panel" role="tabpanel" id="panel-${id}" aria-labelledby="tab-${id}" data-panel="${id}" hidden>${panels[id]}</div>`).join("")}
      </div>`;

    // The other designs in this size, then this design in its other sizes.
    const more = [
      ...PRODUCTS.filter((x) => x.format === p.format && x.design !== p.design),
      ...PRODUCTS.filter((x) => x.design === p.design && x.format !== p.format),
    ];
    $("#related").innerHTML = more.map(railCard).join("");

    const links = [
      ["Keepsake (3 Inch)", collectionLink("Keepsake (3 Inch)")],
      ["Large (10 Inch)", collectionLink("Large (10 Inch)")],
      ["Popular Urns", collectionLink("Popular Urns")],
      ["Combos", "shop.html?cat=combo"],
      ["Size guide", "index.html#guide"],
    ];
    $("#useful").innerHTML = links.map(([t, h]) => `<a href="${h}">${t}</a>`).join("");

    drawBuy();
    drawTab();
    renderSaved();
    if (first) first = false;
    else observeReveals();
    watchGallery();
  };

  // Gallery: the counter and the caption follow the picture in view.
  const watchGallery = () => {
    const track = $(".pp-track", root);
    const caps = slideCaps();
    track.addEventListener("scroll", () => {
      const i = Math.min(caps.length - 1, Math.round(track.scrollLeft / track.clientWidth));
      $(".pp-count", root).textContent = `${pad2(i + 1)} / ${pad2(caps.length)}`;
      $(".pp-cap", root).textContent = caps[i];
    }, { passive: true });
    watch3d(track);
  };

  // The 3D view: its code and its model are fetched only when its picture comes into view.
  let viewer = null;
  let viewerFor = 0;
  const watch3d = (track) => {
    if (viewer) viewer.dispose();
    viewer = null;
    const mine = ++viewerFor;
    const slot = $(".pp-3d", root);
    if (!slot) return;
    const io = new IntersectionObserver((es) => {
      if (!es.some((x) => x.isIntersecting)) return;
      io.disconnect();
      import(new URL("js/viewer3d.js", document.baseURI).href)
        .then((m) => {
          if (mine !== viewerFor) return; // another product was opened meanwhile
          viewer = slot.viewer = m.mountViewer(slot, { ...model3d(), label: p.name });
        })
        .catch(() => slot.classList.add("failed"));
    }, { root: track, threshold: 0.05 });
    io.observe(slot);
  };

  root.addEventListener("input", (e) => {
    if (e.target.id !== "pp-words") return;
    words = e.target.value;
    $(".pp-words-count", root).textContent = `${words.length} / ${NOTE_MAX}`;
  });

  root.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      p = productById(go.dataset.go);
      history.replaceState(null, "", `product.html?id=${p.id}`);
      draw();
      if (go.closest(".set-row")) scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
      return;
    }
    const slide = e.target.closest("[data-slide]");
    if (slide) {
      const track = $(".pp-track", root);
      track.scrollBy({ left: Number(slide.dataset.slide) * track.clientWidth, behavior: reducedMotion ? "auto" : "smooth" });
      return;
    }
    const setBtn = e.target.closest(".set-row button");
    if (setBtn) {
      const id = setBtn.closest(".set-row").dataset.piece;
      extra = extra && extra.id === id ? null : setPieces().find((x) => x.id === id);
      drawBuy();
      return;
    }
    const tabBtn = e.target.closest("[data-tab]");
    if (tabBtn) {
      tab = tabBtn.dataset.tab;
      drawTab();
    }
  });

  // "You may also love": Prev and Next move the row.
  const rail = $("#related");
  $("#related-section").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-rail]");
    if (btn) rail.scrollBy({ left: Number(btn.dataset.rail) * rail.clientWidth * 0.8, behavior: reducedMotion ? "auto" : "smooth" });
  });

  draw();

  // Phone: a slim bar with the price and Add to bag, once the main button is out of view.
  if ("IntersectionObserver" in window) {
    const seen = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target === root ? "pp" : e.target.classList.contains("pp-add") ? "add" : "foot", e.isIntersecting));
      const show = !seen.get("add") && !seen.get("foot") && (seen.get("pp") || scrollY > root.offsetTop);
      sticky.classList.toggle("show", !!show);
      sticky.setAttribute("aria-hidden", String(!show));
    });
    const watch = () => {
      io.disconnect();
      [root, $(".pp-add", root), $(".site-footer")].forEach((el) => el && io.observe(el));
    };
    watch();
    new MutationObserver(watch).observe(root, { childList: true });
  }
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
  // Homepage: the film opens the page. Shown on a first visit and when the page is reloaded.
  const nav = performance.getEntriesByType("navigation")[0];
  if ($("#film") && !reducedMotion && (!seen || (nav && nav.type === "reload"))) {
    filmIntro(ready);
    return;
  }
  if (seen || reducedMotion) {
    setTimeout(ready, 60);
    return;
  }
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div class="intro" aria-hidden="true">
      <p class="intro-cap tl">Carried,<br>always</p>
      <p class="intro-cap tr">Cremation urns<br>and keepsakes</p>
      <div>${logoSVG("icon", "intro-mark")}${logoSVG("wordmark", "intro-word")}</div>
      <p class="intro-cap bc">A lasting place of rest &nbsp;/&nbsp; Everbourne</p>
    </div>`
  );
  setTimeout(ready, 1900);
  setTimeout(() => $(".intro")?.remove(), 3100);
}

/* Homepage opening (after the Casa Momo opening), the same on a phone and a computer:
   1. a dark screen, and the name appears letter by letter in the middle;
   2. its two halves slide a little apart;
   3. the film opens between them through a rounded shape (a capsule) that grows from
      the middle until it fills the screen, while EVER travels to the top left and
      BOURNE to the bottom right;
   4. the header, the line of words and the buttons come in. */
function filmIntro(ready) {
  const hero = $("#film");
  const win = $(".film-window", hero);
  const words = $$(".film-word", hero);
  if (words.length < 2 || !win) {
    setTimeout(ready, 60);
    return;
  }
  const body = document.body;
  const root = document.documentElement;
  const LETTER = 80; // pause between one letter and the next, in milliseconds
  const REST = 350; // the whole name rests in the middle
  const PART = 550; // the two halves slide apart
  const HOLD = 600; // they rest apart
  const TRAVEL = 1150; // the halves travel to their corners
  const OPEN = 1450; // the shape grows from the middle to the full screen

  try { history.scrollRestoration = "manual"; } catch (e) {}
  scrollTo(0, 0);
  root.style.overflow = "hidden";

  // One box for each letter, so they can appear one after another
  const plain = words.map((w) => w.textContent.trim());
  let count = 0;
  words.forEach((w, i) => {
    w.innerHTML = [...plain[i]].map((ch) => `<span style="--i:${count++}">${ch}</span>`).join("");
  });
  body.classList.add("film-intro");

  // Where each half stands while the name is whole, in the middle of the window.
  // On a computer the name stands at its full size; on a phone it is made to fit.
  let apart = 0;
  const place = () => {
    const box = hero.getBoundingClientRect();
    const [a, b] = words.map((w) => w.getBoundingClientRect());
    const whole = a.width + b.width;
    const s = Math.min(1, (box.width * (box.width <= 760 ? 0.8 : 0.82)) / whole);
    const width = whole * s;
    const x = box.left + (box.width - width) / 2;
    const y = box.top + (Math.min(box.height, innerHeight) - a.height * s) / 2;
    apart = Math.max(0, Math.min(box.width * 0.054, (box.width - width) / 2 - 10));
    const put = (w, r, left) => {
      w.style.setProperty("--tx", `${(left - r.left).toFixed(1)}px`);
      w.style.setProperty("--ty", `${(y - r.top).toFixed(1)}px`);
      w.style.setProperty("--sc", s.toFixed(4));
    };
    put(words[0], a, x);
    put(words[1], b, x + a.width * s);
  };

  // The shape the film shows through: closed at 0, the full screen at 1.
  const shape = (p) => {
    const box = hero.getBoundingClientRect();
    const inset = 50 * (1 - p);
    const half = (Math.min(box.width, box.height) * p) / 2; // round ends: a capsule
    const ends = p < 0.85 ? 1 : 1 - Math.pow((p - 0.85) / 0.15, 2.7); // square off at the very end
    win.style.setProperty("--m", `${inset.toFixed(3)}%`);
    win.style.setProperty("--r", `${Math.max(0, half * ends).toFixed(2)}px`);
  };

  let readied = false;
  let finished = false;
  const makeReady = () => {
    if (readied) return;
    readied = true;
    body.classList.add("film-done");
    ready();
  };
  const finish = () => {
    if (finished) return;
    finished = true;
    makeReady();
    body.classList.remove("film-intro", "film-type", "film-part", "film-go");
    words.forEach((w, i) => {
      w.textContent = plain[i];
      ["--tx", "--ty", "--sc", "--px"].forEach((v) => w.style.removeProperty(v));
    });
    ["--m", "--r", "--o"].forEach((v) => win.style.removeProperty(v));
    root.style.overflow = "";
    try { history.scrollRestoration = "auto"; } catch (e) {}
  };
  const open = () => {
    const begin = performance.now();
    const ease = (u) => (u < 0.5 ? 8 * u * u * u * u : 1 - Math.pow(-2 * u + 2, 4) / 2);
    const step = (now) => {
      if (finished) return;
      const u = Math.min(1, (now - begin) / OPEN);
      shape(ease(u));
      win.style.setProperty("--o", (u * u * (3 - 2 * u)).toFixed(3));
      if (u < 1) requestAnimationFrame(step);
      else finish();
    };
    requestAnimationFrame(step);
  };

  let started = false;
  const start = () => {
    if (started || finished) return;
    started = true;
    place();
    shape(0);
    void hero.offsetWidth;
    body.classList.add("film-type");
    const typed = count * LETTER + 620;
    const parted = typed + REST;
    const go = parted + PART + HOLD;
    setTimeout(() => {
      if (finished) return;
      body.classList.add("film-part");
      words[0].style.setProperty("--px", `${-apart.toFixed(1)}px`);
      words[1].style.setProperty("--px", `${apart.toFixed(1)}px`);
    }, parted);
    setTimeout(() => {
      if (finished) return;
      body.classList.add("film-go");
      setTimeout(open, 80);
    }, go);
    setTimeout(makeReady, go + TRAVEL * 0.8);
    // If the tab is in the background the drawing clock stops: never leave the page stuck.
    setTimeout(finish, go + 80 + OPEN + 600);
  };
  // Wait for the display lettering, so the name is measured in its real shape
  const font = getComputedStyle(words[0]).fontFamily.split(",")[0].trim();
  if (document.fonts && document.fonts.load) {
    document.fonts.load(`400 80px ${font}`).then(start, start);
    setTimeout(start, 1400);
  } else {
    start();
  }
  setTimeout(finish, 11000);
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

/* Visitor counting, with Vercel Web Analytics: no cookies, and nothing that identifies a person.
   It only runs on the live site, and only counts once "Analytics" is switched on for the
   project in the Vercel dashboard. Until then this line does nothing. */
function initAnalytics() {
  if (!/^https?:$/.test(location.protocol) || /^(localhost|127\.|\[::1\])/.test(location.hostname)) return;
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  const tag = document.createElement("script");
  tag.defer = true;
  tag.src = "/_vercel/insights/script.js";
  document.head.appendChild(tag);
}

// Contact: shows the address from SITE.email (js/products.js) wherever the page asks for it.
function initContact() {
  if (!SITE.email) return;
  $$('[data-contact="empty"]').forEach((el) => (el.hidden = true));
  $$('[data-contact="ready"]').forEach((el) => (el.hidden = false));
  $$("[data-email]").forEach((a) => {
    a.href = `mailto:${SITE.email}`;
    a.textContent = SITE.email;
  });
}

renderLayout();
initHeader();
initHome();
initShop();
initProduct();
initBag();
initSaved();
initSearch();
initPromises();
initRails();
initIntro();
initTransitions();
initCursor();
observeReveals();
initContact();
initAnalytics();
