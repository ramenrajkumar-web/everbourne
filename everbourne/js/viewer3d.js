/* The 3D view on a product page: the piece turns when dragged, and "Take apart" lifts
   the lid off. It is loaded only for products listed in MODELS (js/products.js), and
   only when its picture comes into view. It needs three.js, which the page fetches
   from the address in the "importmap" at the top of product.html. */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// The views: how far above level the camera stands, and how far the piece is turned (degrees)
const VIEWS = { front: { elev: 4, turn: 0 }, three: { elev: 14, turn: 35 }, above: { elev: 58, turn: 20 }, apart: { elev: 18, turn: 25 } };
const D = Math.PI / 180;

export function mountViewer(host, cfg) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  host.innerHTML = `
    <canvas aria-label="${cfg.label || "The piece in 3D"}. Drag sideways to turn it."></canvas>
    <p class="v3-hint">Drag to turn</p>
    <div class="v3-bar">
      <button type="button" data-view="front" class="on">Front</button>
      <button type="button" data-view="three">Angle</button>
      <button type="button" data-view="above">Above</button>
      <button type="button" data-view="apart" class="box">Take apart</button>
    </div>`;
  const canvas = host.querySelector("canvas");
  const small = innerWidth < 760;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;
  const camera = new THREE.PerspectiveCamera(24, 1, 0.05, 20);

  // Light from high front right, with a soft shadow on the floor
  const key = new THREE.DirectionalLight(0xfff1e0, 2.5);
  key.position.set(1.15, 1.9, 1.05);
  key.castShadow = true;
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  key.shadow.radius = 9;
  key.shadow.blurSamples = 25;
  key.shadow.bias = -0.0001;
  Object.assign(key.shadow.camera, { left: -1, right: 1, top: 1, bottom: -1, near: 0.3, far: 6 });
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xfff6ec, 1.1);
  fill.position.set(-0.9, 0.9, 1.4);
  scene.add(fill);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(0.72, 96), new THREE.ShadowMaterial({ opacity: 0.22, color: 0x2e261c }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(-0.12, 0, -0.1);
  floor.receiveShadow = true;
  scene.add(floor);

  // A small dark pool under the foot, so the piece does not seem to float
  const pc = document.createElement("canvas");
  pc.width = pc.height = 256;
  const px = pc.getContext("2d");
  const pg = px.createRadialGradient(128, 128, 0, 128, 128, 128);
  [[0, 0.8], [0.31, 0.72], [0.42, 0.5], [0.56, 0.26], [0.72, 0.1], [0.88, 0.03], [1, 0]].forEach(([at, a]) => pg.addColorStop(at, `rgba(30,24,18,${a})`));
  px.fillStyle = pg;
  px.fillRect(0, 0, 256, 256);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pc), transparent: true, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(-0.005, 0.0006, -0.004);
  pool.renderOrder = 1;
  scene.add(pool);

  const group = new THREE.Group();
  scene.add(group);
  const SC = cfg.scale || 1; // a keepsake's file is true to size: it is enlarged to fill the frame
  const parts = [];
  let dead = false;
  let loaded = false;
  new GLTFLoader().load(
    cfg.file,
    (gltf) => {
      if (dead) return;
      gltf.scene.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = true;
        // The plain painted areas take the colour of the piece
        if (cfg.paint && /paint|lacquer/i.test(o.material.name)) o.material.color.set(cfg.paint);
      });
      gltf.scene.scale.setScalar(SC);
      group.add(gltf.scene);
      for (const [name, move] of cfg.parts) {
        const obj = gltf.scene.getObjectByName(name);
        if (obj) parts.push({ obj, move, base: obj.position.clone() });
      }
      loaded = true;
      host.classList.add("ready");
    },
    undefined,
    () => host.classList.add("failed")
  );

  // What the viewer is asked to show (t...) and what it shows now: each frame the second follows the first
  let tTurn = VIEWS.three.turn, turn = tTurn, tElev = 8, elev = tElev, tOpen = 0, open = 0;
  let auto = !still, dragging = false;
  const buttons = [...host.querySelectorAll("[data-view]")];
  const mark = (name) => buttons.forEach((b) => b.dataset.view !== "apart" && b.classList.toggle("on", b.dataset.view === name));
  mark(null);
  const show = (name) => {
    const v = VIEWS[name];
    tElev = v.elev;
    tTurn = Math.round(turn / 360) * 360 + v.turn; // the nearest way round to that view
    tOpen = name === "apart" ? (tOpen ? 0 : 1) : 0;
    mark(name);
    const a = buttons.find((b) => b.dataset.view === "apart");
    a.classList.toggle("on", !!tOpen);
    a.textContent = tOpen ? "Put back" : "Take apart";
    auto = false;
    host.classList.add("used");
  };
  buttons.forEach((b) => b.addEventListener("click", () => show(b.dataset.view)));

  // Hold and drag: sideways turns the piece. With a mouse, up and down tilts the view
  // (a finger's up and down scrolls the page).
  let lx = 0, ly = 0;
  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    auto = false;
    lx = e.clientX;
    ly = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add("drag");
    host.classList.add("used");
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    tTurn += (e.clientX - lx) * 0.45;
    if (e.pointerType === "mouse") tElev = Math.max(-4, Math.min(72, tElev + (e.clientY - ly) * 0.25));
    lx = e.clientX;
    ly = e.clientY;
    mark(null);
  });
  const up = () => {
    dragging = false;
    canvas.classList.remove("drag");
  };
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  let sw = 0, sh = 0, last = 0, raf = 0, seen = true;
  const step = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    const W = canvas.clientWidth, H = canvas.clientHeight;
    if (!W || !H) return;
    if (W !== sw || H !== sh) {
      sw = W;
      sh = H;
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
    }
    if (auto && !dragging && loaded) tTurn += dt * 14; // the slow turn: 14 degrees a second
    const k = 1 - Math.pow(0.0015, dt); // the same easing whatever the frame rate
    turn += (tTurn - turn) * k;
    elev += (tElev - elev) * k;
    open += (tOpen - open) * k;
    group.rotation.y = turn * D;
    group.position.set(0, open * cfg.lift, 0);
    for (const p of parts) p.obj.position.set(p.base.x, p.base.y + (p.move * open) / SC, p.base.z);
    const cs = cfg.shadow * (1 + 0.22 * open);
    pool.scale.set(cs, cs, 1);
    pool.material.opacity = 1 - 0.45 * open;
    const hh = cfg.height + open * cfg.spread;
    const dist = (camera.aspect < 0.8 ? 1.9 : 1.38) * (hh / 0.27) * 0.6 * (1 + 0.1 * open); // a little further back when apart, so the lifted lid stays in the frame
    const mid = hh * 0.5 + open * cfg.lift * 0.5;
    const e = elev * D;
    camera.position.set(0, mid + dist * Math.sin(e), dist * Math.cos(e));
    camera.lookAt(0, mid, 0);
    renderer.render(scene, camera);
  };
  const loop = (now) => {
    step(now);
    raf = seen && !dead ? requestAnimationFrame(loop) : 0;
  };
  // It draws only while it is on screen
  const io = new IntersectionObserver((es) => {
    seen = es.some((x) => x.isIntersecting);
    if (seen && !raf && !dead) raf = requestAnimationFrame(loop);
  });
  io.observe(host);
  raf = requestAnimationFrame(loop);

  return {
    step, // draws one frame (used when checking the page)
    show,
    state: () => ({ turn: Math.round(turn), elev: Math.round(elev), open: +open.toFixed(2) }),
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
