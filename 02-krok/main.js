import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phoneMQ = matchMedia('(max-width: 767px) and (orientation: portrait)');
const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- smooth scroll ---------- */
let lenis = null;
if (hasGsap) gsap.registerPlugin(ScrollTrigger);
if (!reduce && typeof Lenis !== 'undefined') {
  lenis = new Lenis({ lerp: 0.15, wheelMultiplier: 1.1, smoothWheel: true });
  if (hasGsap) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  else { const loop = t => { lenis.raf(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
}
const goTo = el => {
  lenis ? lenis.scrollTo(el, { offset: 0 }) : el.scrollIntoView();
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
};

/* ---------- nav ---------- */
const nav = $('#nav'), menuBtn = $('#menuBtn');
const setNav = () => nav.classList.toggle('solid', (window.scrollY || 0) > 40);
addEventListener('scroll', setNav, { passive: true }); addEventListener('load', setNav); addEventListener('pageshow', setNav);
lenis && lenis.on('scroll', setNav);
setNav();
const setMenu = open => {
  nav.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('menu-open')));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); } });
document.addEventListener('click', e => { if (nav.classList.contains('menu-open') && !nav.contains(e.target)) setMenu(false); });
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href'); if (id.length < 2) return;
  const el = document.querySelector(id); if (!el) return;
  e.preventDefault(); setMenu(false); goTo(el);
}));

/* ---------- toast ---------- */
const toast = $('#toast'); let toastT;
const say = msg => {
  const live = document.getElementById('bagLive');
  if (live && !document.getElementById('drawer').hidden) { live.textContent = ''; requestAnimationFrame(() => { live.textContent = msg; }); return; }
  toast.textContent = msg; toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 2400); };

/* ---------- colourways ---------- */
const CW = {
  street: { name: 'Podil Night', variant: 'Street', text: 'Black knit with signal-pink stripes. Hides city dust, shows up in headlights.', a: '#16161a', b: '#ff4f7b', soldOut: [38] },
  beach: { name: 'Blossom', variant: 'Beach', text: 'Soft blush knit with darker rose stripes, for long easy Sunday runs.', a: '#e9cfcf', b: '#c98a8f', soldOut: [45, 46] },
  midnight: { name: 'Dnipro Blue', variant: 'Midnight', text: 'River-blue knit with deep navy stripes. The colour of the Dnipro at 6 a.m.', a: '#1d8fd6', b: '#0f4f86', soldOut: [41] },
};
const PRICE = 129, SIZES = [38, 39, 40, 41, 42, 43, 44, 45, 46];
let cw = 'street';

/* ---------- 3D ---------- */
let gltfData = null;
const views = [];
const webglOk = (() => { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } })();

function makeView(canvas, { fov = 28 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, matchMedia('(max-width: 900px)').matches ? 1.6 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.2); key.position.set(2, 4, 3); scene.add(key);
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
  const pivot = new THREE.Group(); scene.add(pivot);       // turned by scroll or drag
  const holder = new THREE.Group(); pivot.add(holder);     // the model, centred
  // soft contact shadow
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const g = sc.getContext('2d'), grd = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grd.addColorStop(0, 'rgba(0,0,0,.42)'); grd.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  const v = { canvas, renderer, scene, camera, pivot, holder, shadow, visible: true, w: 0, h: 0, frame: null };
  v.resize = () => {
    const r = canvas.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
    if (!w || !h || (w === v.w && Math.abs(h - v.h) < 2)) return false;
    v.w = w; v.h = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); v.frame && v.frame(); return true;
  };
  new IntersectionObserver(es => { v.visible = es[0].isIntersecting; }).observe(canvas);
  if ('ResizeObserver' in window) new ResizeObserver(() => v.resize()).observe(canvas);
  views.push(v);
  return v;
}
// place the camera so the 2-unit-long shoe is L px long on screen, centred at (cx, cy) px
function framePx(v, L, cx, cy) {
  const t = Math.tan(THREE.MathUtils.degToRad(v.camera.fov / 2));
  const d = v.h / (t * Math.max(40, L));
  v.camera.position.set(0, d * 0.16, d); v.camera.lookAt(0, 0, 0);
  v.pivot.position.set((cx / v.w - 0.5) * 2 * d * t * v.camera.aspect, (0.5 - cy / v.h) * 2 * d * t, 0);
  v.shadow.position.set(v.pivot.position.x, v.pivot.position.y + (v.shadowOffset ?? -0.5), 0);
}

function applyVariant(root, parser, name) {
  const ext = gltfData.userData.gltfExtensions && gltfData.userData.gltfExtensions.KHR_materials_variants;
  if (!ext) return Promise.resolve();
  const vi = ext.variants.findIndex(x => x.name.toLowerCase() === name.toLowerCase());
  const jobs = [];
  root.traverse(o => {
    if (!o.isMesh || !o.userData.gltfExtensions) return;
    const m = o.userData.gltfExtensions.KHR_materials_variants; if (!m) return;
    if (!o.userData.orig) o.userData.orig = o.material;
    const map = m.mappings.find(mp => mp.variants.includes(vi));
    if (map) jobs.push(parser.getDependency('material', map.material).then(mat => { o.material = mat; parser.assignFinalMaterial(o); }));
    else o.material = o.userData.orig;
  });
  return Promise.all(jobs);
}

const hero = { p: 0, shown: 0, intro: { y: 0, r: 0 }, anchors: [] };
const shop = { rot: 0.5, vel: 0, dragging: false, idleT: 0, flip: { r: 0 } };
let heroView = null, shopView = null;

const HOTS = [
  { key: 'side', title: 'Knit upper', text: 'One piece, zero seams over the toes' },
  { key: 'toe', title: 'Toe rocker', text: 'A curved forefoot rolls you into the next step' },
  { key: 'other', title: 'Foam midsole', text: '32 mm heel, 28 mm forefoot, 4 mm drop' },
  { key: 'heel', title: 'Heel counter', text: 'Firm cup, soft collar, reflective tab' },
];

if (webglOk) {
  heroView = makeView($('#spinCanvas'));
  shopView = makeView($('#shopCanvas'), { fov: 26 });
  // At rest the shoe sits in the space the headline leaves free (beside it on wide screens, above it on
  // narrow ones); once the headline has faded it glides to the centre.
  const H_RATIO = 0.62; // on-screen height of the shoe relative to its length, shadow included
  heroView.frame = () => {
    const v = heroView, w = v.w, h = v.h, c = hero.copy || { top: h * 0.6, right: w * 0.5 };
    const top = (innerHeight < 520 ? 96 : 140);
    const k = clamp((hero.shown - 0.08) / 0.14, 0, 1), e = k * k * (3 - 2 * k);
    let rest;
    if (c.right > w * 0.62) {
      const rh = Math.max(90, c.top - top - 10);
      rest = { L: Math.min(w * 0.88, rh / H_RATIO), cx: w / 2, cy: top + rh / 2 };
    } else {
      const x0 = c.right + 24, rw = Math.max(120, w - x0 - 20), rh = h - top - 40;
      rest = { L: Math.min(rw * 0.94, rh / H_RATIO, w * 0.5), cx: x0 + rw / 2, cy: top + rh / 2 };
    }
    const ch = h - top - 50;
    const mid = { L: Math.min(w * (w < 760 ? 0.88 : 0.52), ch / H_RATIO), cx: w / 2, cy: top + ch / 2 };
    framePx(v, rest.L + (mid.L - rest.L) * e, rest.cx + (mid.cx - rest.cx) * e, rest.cy + (mid.cy - rest.cy) * e);
  };
  shopView.frame = () => framePx(shopView, Math.min(shopView.w * 0.8, shopView.h * 0.8 / H_RATIO), shopView.w / 2, shopView.h / 2);
  // where the headline block sits at rest (measured, so fonts and breakpoints are always right)
  const measureCopy = () => {
    const els = ['.spin-copy .eyebrow', '.spin-title', '.spin-cta'].map(q => $(q));
    let t = Infinity, r = 0;
    els.forEach(el => { const b = el.getBoundingClientRect(); t = Math.min(t, b.top); r = Math.max(r, b.right); });
    const dy = hero.copyDy || 0;
    hero.copy = { top: t - dy, right: r };
    heroView.frame();
  };
  addEventListener('resize', measureCopy); document.fonts && document.fonts.ready.then(measureCopy);
  if ('ResizeObserver' in window) new ResizeObserver(measureCopy).observe($('.spin-title'));
  measureCopy();
  const resizeAll = () => views.forEach(v => v.resize());
  addEventListener('resize', resizeAll); resizeAll();

  const loader = new GLTFLoader();
  loader.load('media/model/krok-one.glb', gltf => {
    gltfData = gltf;
    const model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model), size = box.getSize(new THREE.Vector3()), center = box.getCenter(new THREE.Vector3());
    const s = 2 / size.x;
    model.scale.setScalar(s); model.position.copy(center).multiplyScalar(-s);
    // the heel is where the highest vertex is (the pull tab); point the toe callout the other way
    let topX = 0, topY = -Infinity;
    model.traverse(o => {
      if (!o.isMesh) return; const pos = o.geometry.attributes.position, vtx = new THREE.Vector3();
      for (let i = 0; i < pos.count; i += 7) { vtx.fromBufferAttribute(pos, i); if (vtx.y > topY) { topY = vtx.y; topX = vtx.x; } }
    });
    const heelSign = Math.sign((topX - center.x)) || -1, hy = size.y * s;
    const A = {
      side: { p: new THREE.Vector3(0.05, 0.05 * hy, 0.33), n: new THREE.Vector3(0, 0, 1) },
      other: { p: new THREE.Vector3(-0.2 * heelSign, -0.36 * hy, -0.34), n: new THREE.Vector3(0, 0, -1) },
      heel: { p: new THREE.Vector3(0.97 * heelSign, 0.12 * hy, 0), n: new THREE.Vector3(heelSign, 0, 0) },
      toe: { p: new THREE.Vector3(-0.95 * heelSign, -0.18 * hy, 0), n: new THREE.Vector3(-heelSign, 0, 0) },
    };
    hero.anchors = HOTS.map(h => A[h.key]);
    heroView.holder.add(model);
    shopView.holder.add(model.clone(true));
    heroView.shadowOffset = shopView.shadowOffset = -hy / 2 - 0.02;
    heroView.frame(); shopView.frame();
    // keep the shoe hidden until the chosen colourway's material is in place
    heroView.holder.visible = shopView.holder.visible = false;
    setColourway(cw, false).then(() => { heroView.holder.visible = shopView.holder.visible = true; });
    $('#loader').classList.add('done');
    if (hasGsap && !reduce) {
      hero.intro.y = 1.6; hero.intro.r = -Math.PI * 1.2;
      gsap.to(hero.intro, { y: 0, r: 0, duration: 1.5, ease: 'expo.out' });
    }
  }, xhr => {
    const total = xhr.total || 1200000, k = clamp(xhr.loaded / total, 0, 1);
    $('#loaderBar').style.width = (k * 100).toFixed(0) + '%';
    $('#loaderText').textContent = k >= 1 ? 'Preparing 3D shoe' : `Loading 3D shoe · ${Math.round(k * 100)}%`;
  }, () => showFallback());
} else showFallback();

function showFallback() {
  $('#loader').classList.add('done');
  $('#spinFallback').hidden = false;
  $('#spinCanvas').hidden = true;
  const st = $('#stage'); st.style.background = `center/cover url(media/img/sneakers-bw.webp)`; $('#shopCanvas').hidden = true; $('.drag-hint').hidden = true;
}

/* hero callouts */
const hotsEl = $('#hots'), spinCopy = $('.spin-copy');
hotsEl.innerHTML = HOTS.map(h => `<div class="hot"><i></i><div><b>${h.title}</b><span>${h.text}</span></div></div>`).join('');
const hotEls = $$('.hot', hotsEl);
const tmpV = new THREE.Vector3(), tmpN = new THREE.Vector3(), camDir = new THREE.Vector3();

function updateHots() {
  if (!heroView || !hero.anchors.length) return;
  const v = heroView, p = hero.shown;
  let best = -1, bestDot = 0.55;
  if (p > 0.1 && p < 0.985) {
    hero.anchors.forEach((a, i) => {
      tmpN.copy(a.n).applyQuaternion(v.pivot.quaternion);
      tmpV.copy(a.p).applyMatrix4(v.holder.matrixWorld);
      camDir.copy(v.camera.position).sub(tmpV).normalize();
      const d = tmpN.dot(camDir); if (d > bestDot) { bestDot = d; best = i; }
    });
  }
  hotEls.forEach((el, i) => {
    const on = i === best; el.classList.toggle('on', on);
    if (!on) return;
    tmpV.copy(hero.anchors[i].p).applyMatrix4(v.holder.matrixWorld).project(v.camera);
    const x = (tmpV.x * 0.5 + 0.5) * v.w, y = (-tmpV.y * 0.5 + 0.5) * v.h;
    const box = el.lastElementChild.offsetWidth + 34;
    const left = x + box + 12 > v.w && x - box - 12 > 0;
    el.classList.toggle('left', left);
    const tx = left ? x - el.offsetWidth + 7 : x - 7;
    el.style.transform = `translate(${clamp(tx, 8, v.w - el.offsetWidth - 8)}px, ${y - el.offsetHeight / 2}px)`;
  });
}

/* shop drag to rotate: horizontal drags turn the shoe, vertical ones scroll the page */
if (shopView) {
  const c = shopView.canvas; let lastX = 0, lastT = 0, startX = 0, startY = 0, decided = false;
  c.addEventListener('pointerdown', e => { shop.dragging = true; decided = e.pointerType === 'mouse'; startX = lastX = e.clientX; startY = e.clientY; lastT = performance.now(); shop.vel = 0; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => {
    if (!shop.dragging) return;
    if (!decided) { const dx = Math.abs(e.clientX - startX), dy = Math.abs(e.clientY - startY); if (dx + dy < 6) return; if (dy > dx) { shop.dragging = false; return; } decided = true; }
    const now = performance.now(), dx = e.clientX - lastX;
    shop.rot += dx * 0.011; shop.vel = dx * 0.011 / Math.max(1, now - lastT) * 16;
    lastX = e.clientX; lastT = now; shop.idleT = now;
    $('.drag-hint').classList.add('gone');
  });
  const end = () => { shop.dragging = false; shop.idleT = performance.now(); };
  c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
}

/* render loop */
let heroTarget = 0;
const clock = new THREE.Clock();
function loop() {
  requestAnimationFrame(loop);
  const t = clock.getElapsedTime();
  if (heroView && heroView.visible && gltfData) {
    hero.shown += (heroTarget - hero.shown) * (reduce ? 1 : 0.14);
    const v = heroView;
    const fade = clamp(1 - hero.shown / 0.08, 0, 1);
    spinCopy.style.opacity = fade.toFixed(3);
    spinCopy.style.visibility = fade < 0.02 ? 'hidden' : '';
    hero.copyDy = reduce ? 0 : -40 * (1 - fade);
    spinCopy.style.transform = `translateY(${hero.copyDy.toFixed(1)}px)`;
    if (hero.shown < 0.3 || Math.abs(heroTarget - hero.shown) > 0.0005) v.frame();
    v.pivot.rotation.set(0.1, -0.55 + hero.shown * Math.PI * 2 + hero.intro.r, 0);
    v.holder.position.y = hero.intro.y + (reduce ? 0 : Math.sin(t * 1.4) * 0.03);
    v.shadow.position.y = v.pivot.position.y + v.shadowOffset;
    const sc = 1 - Math.max(0, hero.intro.y) * 0.4 + (reduce ? 0 : Math.sin(t * 1.4) * 0.03);
    v.shadow.scale.set(sc, sc, 1);
    v.renderer.render(v.scene, v.camera);
    updateHots();
    $('#degOut').textContent = String(Math.round(clamp(hero.shown, 0, 1) * 360)).padStart(3, '0') + '°';
  }
  if (shopView && shopView.visible && gltfData) {
    const v = shopView, now = performance.now();
    if (!shop.dragging) {
      shop.rot += shop.vel; shop.vel *= 0.94;
      if (!reduce && now - shop.idleT > 2500 && Math.abs(shop.vel) < 0.002) shop.rot += 0.004;
    }
    v.pivot.rotation.set(0.12, shop.rot + shop.flip.r, 0);
    v.renderer.render(v.scene, v.camera);
  }
}
requestAnimationFrame(loop);

/* ---------- hero scroll ---------- */
if (hasGsap) {
  ScrollTrigger.create({ trigger: '#spin', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: st => { heroTarget = st.progress; }, onRefresh: st => { heroTarget = st.progress; } });
  if (!reduce) {
    gsap.from('.spin-title .line>span', { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.2 });
    gsap.from('.spin-copy .eyebrow, .spin-cta, .readout div', { opacity: 0, y: 16, duration: 0.9, ease: 'power3.out', stagger: 0.06, delay: 0.55 });
    gsap.to('.giant span', { xPercent: -14, ease: 'none', scrollTrigger: { trigger: '#spin', start: 'top top', end: 'bottom bottom', scrub: true } });
  }
} else {
  const onScroll = () => { const r = $('#spin').getBoundingClientRect(); heroTarget = clamp(-r.top / (r.height - innerHeight), 0, 1); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
}

/* ---------- shop: colourway, sizes, add ---------- */
const sizeGrid = $('#sizeGrid');
sizeGrid.innerHTML = SIZES.map(s => `<label class="size"><input type="radio" name="size" value="${s}"><span>${s}</span></label>`).join('');
function setColourway(key, animate = true) {
  cw = key; document.documentElement.dataset.cw = key;
  const c = CW[key];
  $('#cwName').textContent = c.name; $('#cwText').textContent = c.text;
  $$('input[name="size"]', sizeGrid).forEach(inp => {
    const out = c.soldOut.includes(+inp.value);
    inp.disabled = out; inp.parentElement.title = out ? 'Sold out in this colourway' : '';
    inp.setAttribute('aria-label', `EU ${inp.value}${out ? ', sold out' : ''}`);
    if (out && inp.checked) {
      inp.checked = false;
      const er = $('#sizeErr'); er.hidden = false; er.textContent = `EU ${inp.value} is sold out in ${c.name}. Pick another size.`;
    }
  });
  if (gltfData) {
    const done = Promise.all([applyVariant(heroView.holder, gltfData.parser, c.variant), applyVariant(shopView.holder, gltfData.parser, c.variant)]);
    if (animate && hasGsap && !reduce) gsap.fromTo(shop.flip, { r: 0 }, { r: Math.PI * 2, duration: 1.1, ease: 'power3.inOut', onComplete: () => { shop.flip.r = 0; } });
    return done;
  }
  return Promise.resolve();
}
$$('input[name="cw"]').forEach(r => r.addEventListener('change', () => setColourway(r.value)));
sizeGrid.addEventListener('change', () => { $('#sizeErr').hidden = true; });

/* ---------- bag ---------- */
const KEY = 'krok-bag', MAXQ = 5;
let bag = [], promo = false;
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
  bag = (saved.items || []).filter(x => CW[x.cw] && SIZES.includes(x.size) && x.q > 0).map(x => ({ ...x, q: Math.min(x.q, MAXQ) }));
  promo = !!saved.promo;
} catch (e) { bag = []; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ items: bag, promo })); } catch (e) {} };
const eur = n => '€' + (Number.isInteger(n) ? n : n.toFixed(2));
const qtyAll = () => bag.reduce((s, x) => s + x.q, 0);
const totals = () => { const sub = bag.reduce((s, x) => s + PRICE * x.q, 0), disc = promo ? Math.round(sub * 10) / 100 : 0; return { sub, disc, total: Math.round((sub - disc) * 100) / 100 }; };
const bagBtn = $('#bagBtn'), bagCount = $('#bagCount'), drawer = $('#drawer'), panel = $('#drawerPanel'), list = $('#bagList');
let pstep = 'bag', lastFocus = null;
const SHOE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 31c0-4 1-9 3-12l5 1c2 3 6 5 10 5l8 1c6 1 12 3 12 7v3H5z" fill="rgba(255,255,255,.92)"/><path d="M5 35h38v3H5z" fill="#fff"/><path d="M16 23l3 3M20 22l3 3M24 22l3 3" stroke="rgba(0,0,0,.35)" stroke-width="1.6" stroke-linecap="round"/></svg>';

function badge(bump) {
  const n = qtyAll();
  bagCount.textContent = n; bagCount.classList.toggle('has', n > 0);
  if (bump && n > 0) { bagCount.classList.remove('bump'); void bagCount.offsetWidth; bagCount.classList.add('bump'); }
  bagBtn.setAttribute('aria-label', `Bag, ${n} ${n === 1 ? 'item' : 'items'}`);
}
function renderBag() {
  const n = qtyAll(), t = totals();
  $('#bagTitle').textContent = pstep === 'bag' ? `Bag${n ? ' · ' + n : ''}` : pstep === 'ship' ? 'Delivery' : 'Order placed';
  $('#stepBag').hidden = pstep !== 'bag'; $('#stepShip').hidden = pstep !== 'ship'; $('#stepDone').hidden = pstep !== 'done';
  $('#bagEmpty').hidden = n > 0; $('#bagFoot').hidden = n === 0;
  list.innerHTML = bag.map((x, k) => {
    const c = CW[x.cw];
    return `<li class="bi" data-k="${k}">
      <div class="bi-sw" style="--a:${c.a};--b:${c.b}">${SHOE}</div>
      <div class="bi-main"><b>KROK One</b><span>${c.name} · EU ${x.size}</span>
        <div class="qty" role="group" aria-label="Quantity, ${c.name} EU ${x.size}">
          <button type="button" data-act="dec" aria-label="One less">−</button><output>${x.q}</output><button type="button" data-act="inc" aria-label="One more" ${x.q >= MAXQ ? 'disabled' : ''}>+</button>
        </div>${x.q >= MAXQ ? `<small class="cap">Max ${MAXQ} pairs per size</small>` : ''}</div>
      <div class="bi-side"><b>${eur(PRICE * x.q)}</b><button type="button" class="rm" data-act="rm">Remove</button></div>
    </li>`;
  }).join('');
  $('#sumSub').textContent = eur(t.sub);
  $('#sumDiscRow').hidden = !promo; $('#sumDisc').textContent = '−' + eur(t.disc);
  $('#sumShip').textContent = 'free';
  $('#sumTotal').textContent = eur(t.total); $('#shipTotal').textContent = eur(t.total);
  badge(false);
}
list.addEventListener('click', e => {
  const b = e.target.closest('button[data-act]'); if (!b || b.disabled) return;
  const k = +b.closest('.bi').dataset.k, it = bag[k];
  if (b.dataset.act === 'inc') it.q = Math.min(it.q + 1, MAXQ);
  if (b.dataset.act === 'dec') it.q--;
  if (b.dataset.act === 'rm' || it.q <= 0) { bag.splice(k, 1); say(`${CW[it.cw].name}, EU ${it.size} removed`); }
  save(); renderBag(); badge(true);
  const again = list.querySelector(`.bi[data-k="${k}"] button[data-act="${b.dataset.act}"]:not([disabled])`);
  (again || list.querySelector('.bi [data-act="dec"]') || $('#bagEmptyGo')).focus();
});
function openBag() {
  lastFocus = document.activeElement; pstep = 'bag'; renderBag(); setMenu(false);
  drawer.hidden = false; requestAnimationFrame(() => drawer.classList.add('open'));
  document.documentElement.classList.add('lock'); lenis && lenis.stop();
  setTimeout(() => $('#drawerClose').focus(), 50);
}
function closeBag() {
  drawer.classList.remove('open'); document.documentElement.classList.remove('lock'); lenis && lenis.start();
  setTimeout(() => { drawer.hidden = true; }, reduce ? 0 : 380);
  lastFocus && lastFocus.focus && lastFocus.focus();
}
bagBtn.addEventListener('click', openBag);
$('#drawerClose').addEventListener('click', closeBag);
$('#drawerScrim').addEventListener('click', closeBag);
$('#bagEmptyGo').addEventListener('click', () => { closeBag(); setTimeout(() => goTo($('#shop')), 60); });
document.addEventListener('keydown', e => {
  if (drawer.hidden) return;
  if (e.key === 'Escape') closeBag();
  if (e.key === 'Tab') {
    const f = $$('button,input,select,a[href]', panel).filter(x => !x.closest('[hidden]') && !x.disabled);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
});

/* promo code */
$('#promoForm').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#promoIn').value.trim().toUpperCase(), msg = $('#promoMsg');
  msg.hidden = false; msg.classList.remove('ok');
  if (!v) { msg.textContent = 'Enter a code'; return; }
  if (v !== 'KROK10') { msg.textContent = `“${v.slice(0, 20)}” isn't a valid code`; $('#promoIn').setAttribute('aria-invalid', 'true'); return; }
  if (promo) { msg.textContent = 'KROK10 is already applied'; msg.classList.add('ok'); return; }
  promo = true; save(); renderBag();
  $('#promoIn').value = ''; $('#promoIn').removeAttribute('aria-invalid');
  msg.textContent = 'KROK10 applied: 10% off'; msg.classList.add('ok');
});
$('#promoIn').addEventListener('input', () => { $('#promoIn').removeAttribute('aria-invalid'); });

/* add to bag */
let addT;
$('#buyForm').addEventListener('submit', e => {
  e.preventDefault();
  const sel = $('input[name="size"]:checked', sizeGrid);
  if (!sel) {
    $('#sizeErr').hidden = false; $('#sizeErr').textContent = 'Pick a size first';
    const f = $('#sizes'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
    const firstFree = $('input[name="size"]:not(:disabled)', sizeGrid); firstFree && firstFree.focus();
    return;
  }
  const size = +sel.value, it = bag.find(x => x.cw === cw && x.size === size);
  if (it && it.q >= MAXQ) { say(`Max ${MAXQ} pairs per size`); return; }
  it ? it.q++ : bag.push({ cw, size, q: 1 });
  save(); renderBag(); badge(true);
  const btn = $('#addBtn'); btn.textContent = 'Added to bag'; btn.classList.add('is-added');
  clearTimeout(addT); addT = setTimeout(() => { btn.textContent = `Add to bag · €${PRICE}`; btn.classList.remove('is-added'); }, 1600);
  say(`${CW[cw].name}, EU ${size} added to bag`);
});

/* checkout */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function validator(rules) {
  const check = ([id, ok, msg]) => {
    const el = $('#' + id), er = $('#' + id + 'Err'), v = el.value, good = ok(v);
    er.textContent = good ? '' : (v.trim() ? msg : 'Required'); er.hidden = good; el.setAttribute('aria-invalid', !good);
    return good;
  };
  rules.forEach(r => $('#' + r[0]).addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') check(r); }));
  return {
    run() { let first = null; rules.forEach(r => { if (!check(r) && !first) first = $('#' + r[0]); }); if (first) first.focus(); return !first; },
    reset() { rules.forEach(([id]) => { $('#' + id).removeAttribute('aria-invalid'); $('#' + id + 'Err').hidden = true; }); },
  };
}
const shipV = validator([
  ['shName', v => v.trim().split(/\s+/).length >= 2 && v.trim().length >= 4, 'Enter your first and last name'],
  ['shEmail', v => EMAIL.test(v.trim()), 'Enter an email like name@domain.com'],
  ['shCity', v => v.trim().length >= 2, 'Enter your city'],
  ['shZip', v => /^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/.test(v.trim()), 'Enter a postcode'],
  ['shAddr', v => v.trim().length >= 4 && /\d/.test(v), 'Enter the street and house number'],
]);
$('#toCheckout').addEventListener('click', () => { pstep = 'ship'; renderBag(); $('#shName').focus(); });
$('#backBag').addEventListener('click', () => { pstep = 'bag'; renderBag(); $('#toCheckout').focus(); });
$('#stepShip').addEventListener('submit', e => {
  e.preventDefault();
  if (!shipV.run()) return;
  const v = id => $('#' + id).value.trim(), t = totals(), n = qtyAll();
  $('#doneText').textContent = `${v('shName').split(/\s+/)[0]}, your ${n === 1 ? 'pair ships' : n + ' pairs ship'} within two working days to ${v('shAddr')}, ${v('shCity')}. Total ${eur(t.total)}, paid on delivery. Confirmation goes to ${v('shEmail')}.`;
  $('#orderNo').textContent = 'Order #K' + (10000 + Math.floor(Math.random() * 90000));
  bag = []; promo = false; save(); pstep = 'done'; renderBag();
  $('#stepShip').reset(); shipV.reset(); $('#promoMsg').hidden = true;
  $('#doneClose').focus();
});
$('#doneClose').addEventListener('click', closeBag);
renderBag();

/* ---------- the step: frame sequence ---------- */
class Sequence {
  constructor(canvas, dir, count) {
    this.c = canvas; this.ctx = canvas.getContext('2d');
    this.count = count; this.base = dir; this.dir = phoneMQ.matches ? dir + '-m' : dir; this.gen = 0;
    this.bmp = new Array(count); this.state = new Uint8Array(count);
    this.target = 0; this.pos = 0; this.shown = -1; this.w = 0; this.h = 0; this.active = 0; this.started = false;
    this.queue = [0]; for (const n of [8, 4, 2, 1]) for (let i = 0; i < count; i += n) this.queue.push(i);
    this.resize(); addEventListener('resize', () => this.resize());
    if ('ResizeObserver' in window) new ResizeObserver(() => this.resize()).observe(canvas);
    phoneMQ.addEventListener('change', () => this.switchSet());
    this.tick = this.tick.bind(this); requestAnimationFrame(this.tick);
  }
  switchSet() {
    const dir = phoneMQ.matches ? this.base + '-m' : this.base; if (dir === this.dir) return;
    this.dir = dir; this.gen++; this.bmp = new Array(this.count); this.state = new Uint8Array(this.count); this.shown = -1; this.active = 0;
    this.queue = [0]; for (const n of [8, 4, 2, 1]) for (let i = 0; i < this.count; i += n) this.queue.push(i);
    if (this.started) this.prioritize(Math.round(this.target));
  }
  src(i) { return `${this.dir}/f${String(i + 1).padStart(3, '0')}.webp`; }
  start() { if (this.started) return; this.started = true; this.pump(); }
  pump() { if (!this.started) return; while (this.active < 6 && this.queue.length) { const i = this.queue.shift(); if (!this.state[i]) this.fetch(i, false); } }
  prioritize(i) {
    const near = []; for (let d = 0; d < 14; d++) { if (i + d < this.count) near.push(i + d); if (d && i - d >= 0) near.push(i - d); }
    this.queue = near.filter(k => !this.state[k]).concat(this.queue); this.start(); this.pump();
  }
  fetch(i, retry) {
    this.state[i] = 1; this.active++;
    const gen = this.gen, img = new Image(); img.src = this.src(i) + (retry ? '?r=1' : '');
    img.decode().then(() => (window.createImageBitmap ? createImageBitmap(img) : img))
      .then(b => { if (gen !== this.gen) return; this.bmp[i] = b; this.state[i] = 2; if (Math.abs(i - this.pos) < 16) this.shown = -1; })
      .catch(() => { if (gen !== this.gen) return; this.state[i] = 0; if (!retry) setTimeout(() => { if (gen === this.gen && !this.state[i]) this.fetch(i, true); }, 700); })
      .finally(() => { if (gen !== this.gen) return; this.active--; this.pump(); });
  }
  nearest(i) { for (let d = 0; d < this.count; d++) { if (this.state[i - d] === 2) return i - d; if (this.state[i + d] === 2) return i + d; } return -1; }
  resize() {
    const dpr = Math.min(devicePixelRatio || 1, phoneMQ.matches ? 1.5 : 2), r = this.c.getBoundingClientRect();
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (!w || !h || (w === this.w && Math.abs(h - this.h) < 2)) return;
    this.w = this.c.width = w; this.h = this.c.height = h; this.shown = -1;
  }
  progress(p) {
    const t = clamp(p * (this.count - 1), 0, this.count - 1);
    if (Math.abs(t - this.target) > 18 || (!this.started && t > 0)) this.prioritize(Math.round(t));
    this.target = t; if (reduce) this.pos = t;
  }
  tick() {
    requestAnimationFrame(this.tick);
    const d = this.target - this.pos; this.pos = Math.abs(d) < 0.4 ? this.target : this.pos + d * 0.32;
    const n = this.nearest(Math.round(this.pos)); if (n < 0 || n === this.shown) return;
    const b = this.bmp[n], s = Math.max(this.w / b.width, this.h / b.height), dw = b.width * s, dh = b.height * s;
    this.ctx.drawImage(b, (this.w - dw) / 2, (this.h - dh) / 2, dw, dh); this.shown = n;
  }
}
const stepSeq = new Sequence($('#stepCanvas'), 'media/step', 150);
new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { stepSeq.start(); io.disconnect(); } }, { rootMargin: '200% 0px' }).observe($('#step'));
const stats = $$('#stats li'), stepBar = $('#stepBar');
const smallMQ = matchMedia('(max-width: 900px)');
function stepUpdate(p) {
  stepSeq.progress(p);
  stepBar.style.width = (p * 100).toFixed(2) + '%';
  stats.forEach((li, k) => {
    // On phones the copy sits over the frames, so the figures fill in almost at once.
    const at = smallMQ.matches ? 0.02 + 0.05 * k : +li.dataset.at;
    const on = p >= at;
    if (!on && li.classList.contains('on') && p < at - 0.04) {
      li.classList.remove('on'); li.querySelectorAll('[data-to]').forEach(sp => { if (hasGsap) gsap.killTweensOf(sp); sp.textContent = '0'; });
      return;
    }
    if (on && !li.classList.contains('on')) {
      li.classList.add('on');
      li.querySelectorAll('[data-to]').forEach(sp => {
        const to = +sp.dataset.to;
        if (hasGsap && !reduce) { const o = { v: 0 }; gsap.to(o, { v: to, duration: 0.9, ease: 'power2.out', onUpdate: () => { sp.textContent = Math.round(o.v); } }); }
        else sp.textContent = to;
      });
    }
  });
}
if (hasGsap) ScrollTrigger.create({ trigger: '#step', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: st => stepUpdate(st.progress), onRefresh: st => stepUpdate(st.progress) });
else { const f = () => { const r = $('#step').getBoundingClientRect(); stepUpdate(clamp(-r.top / (r.height - innerHeight), 0, 1)); }; addEventListener('scroll', f, { passive: true }); f(); }

/* ---------- where it runs: horizontal on desktop, swipe row on phones ---------- */
if (hasGsap) {
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const rail = $('#rail');
    const dist = () => Math.max(0, rail.scrollWidth - innerWidth + 40);
    const tw = gsap.to(rail, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#where', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: reduce ? true : 0.5, invalidateOnRefresh: true } });
    return () => tw.scrollTrigger && tw.scrollTrigger.kill();
  });
}

/* ---------- run club ---------- */
function nextSaturday(now = new Date()) {
  const d = new Date(now); const add = (6 - d.getDay() + 7) % 7;
  d.setDate(d.getDate() + add);
  if (add === 0 && (now.getHours() > 8 || (now.getHours() === 8 && now.getMinutes() > 0))) d.setDate(d.getDate() + 7);
  return d;
}
const sat = nextSaturday();
const satText = sat.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
$('#nextRun').textContent = `Next run: ${satText}, 8:00`;
const clubV = validator([
  ['cName', v => v.trim().length >= 2, 'Enter your name'],
  ['cEmail', v => EMAIL.test(v.trim()), 'Enter an email like name@domain.com'],
]);
$('#clubForm').addEventListener('submit', e => {
  e.preventDefault();
  const note = $('#clubNote');
  if (!clubV.run()) { note.hidden = true; return; }
  const name = $('#cName').value.trim().split(/\s+/)[0], km = $('#clubForm input[name="dist"]:checked').value;
  note.hidden = false; note.textContent = '';
  const b = document.createElement('b'); b.textContent = `See you, ${name}.`;
  const sp = document.createElement('span'); sp.textContent = 'Portfolio demo: nothing is actually sent.';
  note.append(b, ` ${km} km on ${satText} at 8:00, meeting at the Trukhaniv Island footbridge.`, sp);
  $('#clubForm').reset(); clubV.reset();
});
const vid = $('.club-video'), pb = $('#pauseVid');
if (reduce) { vid.pause(); pb.textContent = 'Play video'; }
pb.addEventListener('click', () => { if (vid.paused) { vid.play(); pb.textContent = 'Pause video'; } else { vid.pause(); pb.textContent = 'Play video'; } });

/* refresh triggers once fonts and the pinned section have their real sizes */
if (hasGsap) { addEventListener('load', () => ScrollTrigger.refresh()); document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh()); }
