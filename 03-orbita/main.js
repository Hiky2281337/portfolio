import * as THREE from 'three';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phoneMQ = matchMedia('(max-width: 767px) and (orientation: portrait)');
const hasGsap = typeof gsap !== 'undefined';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeIO = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ---------- smooth scroll ---------- */
let lenis = null;
if (!reduce && typeof Lenis !== 'undefined') {
  lenis = new Lenis({ lerp: 0.14, wheelMultiplier: 1.05, smoothWheel: true });
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
}
const goTo = (el, offset = 0) => {
  if (lenis) lenis.scrollTo(el, { offset });
  else { const y = el.getBoundingClientRect().top + scrollY + offset; scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' }); }
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
};

/* ---------- nav ---------- */
const nav = $('#nav'), menuBtn = $('#menuBtn');
const setNav = () => nav.classList.toggle('solid', (window.scrollY || 0) > 40);
addEventListener('scroll', setNav, { passive: true }); addEventListener('pageshow', setNav); setNav();
const setMenu = open => {
  nav.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('menu-open')));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); } });
document.addEventListener('click', e => { if (nav.classList.contains('menu-open') && !nav.contains(e.target)) setMenu(false); });
nav.addEventListener('focusout', e => { if (nav.classList.contains('menu-open') && e.relatedTarget && !nav.contains(e.relatedTarget)) setMenu(false); });
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href'); if (id.length < 2) return;
  const el = document.querySelector(id); if (!el) return;
  e.preventDefault(); setMenu(false); goTo(el);
}));

const toast = $('#toast'); let toastT;
const say = msg => { toast.textContent = msg; toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 2600); };

/* ---------- data ---------- */
const MU = 398600.4418, RE = 6371;
const ORBITS = {
  sso:   { name: 'Sun-synchronous', short: 'Sun-sync 550 km', alt: 550, inc: 97.6, raan: 0.6, price: 24000, note: 'Crosses the equator at the same local time on every pass, so the light stays the same from image to image. The default for Earth observation.' },
  polar: { name: 'Polar', short: 'Polar 600 km', alt: 600, inc: 90, raan: 2.0, price: 25500, note: 'Passes over both poles and every latitude in between. For ship tracking, IoT relays and science payloads that need the whole globe.' },
  mid:   { name: '51.6° inclined', short: '51.6° 450 km', alt: 450, inc: 51.6, raan: 3.6, price: 21500, note: 'Lower and cheaper, and it decays on its own within five years. Good for technology demonstrations and first missions.' },
  low:   { name: '30° inclined', short: '30° 500 km', alt: 500, inc: 30, raan: 5.1, price: 22500, note: 'Many more passes between 30° north and 30° south. For tropical farming, shipping lanes and equatorial ground stations.' },
};
const orbitCalc = o => { const a = RE + o.alt; return { a, T: 2 * Math.PI * Math.sqrt(a ** 3 / MU), v: Math.sqrt(MU / a) }; };
const MISSIONS = [
  { id: 'ORB-07', name: 'Kestrel', date: '2027-03-14', orbit: 'sso', cap: 24, left: 7 },
  { id: 'ORB-08', name: 'Lark', date: '2027-05-22', orbit: 'mid', cap: 24, left: 15 },
  { id: 'ORB-09', name: 'Swift', date: '2027-07-03', orbit: 'polar', cap: 32, left: 22 },
  { id: 'ORB-10', name: 'Tern', date: '2027-09-18', orbit: 'sso', cap: 32, left: 30 },
  { id: 'ORB-11', name: 'Heron', date: '2027-11-06', orbit: 'low', cap: 24, left: 24 },
  { id: 'ORB-12', name: 'Petrel', date: '2028-01-15', orbit: 'polar', cap: 32, left: 32 },
];
const HELD_KEY = 'orbita-held';
try { const held = JSON.parse(localStorage.getItem(HELD_KEY) || '{}'); MISSIONS.forEach(m => { m.left = Math.max(0, m.left - (held[m.id] || 0)); }); } catch (e) {}
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const fmtDate = (s, long) => { const [y, m, d] = s.split('-').map(Number), mo = MONTHS[m - 1]; return `${d} ${long ? mo : mo.slice(0, 3)} ${y}`; };
const WORDS = ['zero', 'one', 'two', 'three', 'four'];
const eur = n => '€' + Math.round(n).toLocaleString('en-US');
const missionById = id => MISSIONS.find(m => m.id === id);
const firstMission = orbit => MISSIONS.find(m => m.orbit === orbit && m.left > 0) || MISSIONS.find(m => m.orbit === orbit);

/* =========================================================
   GLOBE (one fixed WebGL canvas for the hero and the orbit picker)
   ========================================================= */
const canvas = $('#globe'), glLoader = $('#glLoader');
const heroEl = $('#hero'), heroSpot = $('#heroSpot'), orbitsEl = $('#orbits'), orbitView = $('#orbitView');
const webglOk = (() => { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } })();
const G = { ready: false, mode: 'hero', cx: 0, cy: 0, r: 0, snap: true, yaw: 0, vel: 0, dragging: false, orbit: 'sso', draw: 0, hl: { sso: 1, polar: 0, mid: 0, low: 0 }, cw: 0, ch: 0 };
let renderer, scene, camera, view, spinner, earthMat, atmoMat, stars;
const rings = [];
const SUN = new THREE.Vector3(-0.82, 0.34, 0.46).normalize();
const BLUE = new THREE.Color('#7cc4ff'), ORANGE = new THREE.Color('#ff6a2b');

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,.95)'); gr.addColorStop(0.4, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function initGlobe() {
  const phone = phoneMQ.matches || Math.min(innerWidth, innerHeight) < 500;
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 1.6 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 0.005, 200);

  view = new THREE.Group(); view.rotation.x = 0.36; view.rotation.z = -0.12; scene.add(view);
  spinner = new THREE.Group(); view.add(spinner);

  const load = (url, srgb) => new Promise(res => new THREE.TextureLoader().load(url, t => {
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.wrapS = THREE.RepeatWrapping; res(t);
  }, undefined, () => res(null)));

  earthMat = new THREE.ShaderMaterial({
    uniforms: { dayMap: { value: null }, nightMap: { value: null }, specMap: { value: null }, cloudMap: { value: null }, sunDir: { value: SUN }, cloudShift: { value: 0 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vW;
      void main(){ vUv=uv; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform sampler2D dayMap, nightMap, specMap, cloudMap; uniform vec3 sunDir; uniform float cloudShift;
      varying vec2 vUv; varying vec3 vN; varying vec3 vW;
      void main(){
        vec3 n=normalize(vN); vec3 v=normalize(cameraPosition-vW);
        float ndl=dot(n,sunDir); float dayK=smoothstep(-0.12,0.24,ndl);
        vec3 day=texture2D(dayMap,vUv).rgb; vec3 night=texture2D(nightMap,vUv).rgb;
        float cl=texture2D(cloudMap,vUv+vec2(cloudShift,0.0)).r; float sp=texture2D(specMap,vUv).r;
        vec3 lit=day*(0.05+1.08*max(ndl,0.0));
        vec3 h=normalize(sunDir+v); lit+=vec3(1.0,0.92,0.8)*pow(max(dot(n,h),0.0),52.0)*sp*0.7*dayK;
        lit=mix(lit,vec3(0.03+1.02*max(ndl,0.0)),cl*0.88);
        vec3 dark=night*vec3(1.0,0.8,0.55)*2.2*(1.0-cl*0.8)+day*0.012;
        vec3 col=mix(dark,lit,dayK);
        float rim=pow(1.0-max(dot(n,v),0.0),2.6);
        col+=vec3(0.32,0.6,1.0)*rim*0.6*smoothstep(-0.35,0.45,ndl);
        gl_FragColor=vec4(col,1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const seg = phone ? [96, 64] : [160, 110];
  spinner.add(new THREE.Mesh(new THREE.SphereGeometry(1, seg[0], seg[1]), earthMat));

  atmoMat = new THREE.ShaderMaterial({
    uniforms: { sunDir: { value: SUN } }, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vN; varying vec3 vW; void main(){ vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 sunDir; varying vec3 vN; varying vec3 vW;
      void main(){ vec3 n=normalize(vN); vec3 v=normalize(cameraPosition-vW);
        float s=clamp(-dot(n,v),0.0,1.0); float k=pow(clamp(s/0.3,0.0,1.0),2.2)*(1.0-smoothstep(0.3,0.42,s));
        float sun=smoothstep(-0.45,0.55,dot(n,sunDir));
        gl_FragColor=vec4(vec3(0.33,0.62,1.0)*k*(0.25+1.1*sun),1.0);
        #include <colorspace_fragment>
      }`,
  });
  view.add(new THREE.Mesh(new THREE.SphereGeometry(1.045, 96, 64), atmoMat));

  // orbits: four bookable rings plus two extra planes in the hero
  const glow = glowTexture();
  const addRing = (key, raanOff, extra) => {
    const o = ORBITS[key], r = (RE + o.alt) / RE, N = 256, pts = [];
    for (let i = 0; i <= N; i++) { const t = i / N * Math.PI * 2; pts.push(Math.cos(t) * r, 0, Math.sin(t) * r); }
    const geo = new LineGeometry(); geo.setPositions(pts);
    const mat = new LineMaterial({ color: BLUE.clone(), linewidth: 1.3, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false });
    const line = new Line2(geo, mat);
    const grp = new THREE.Group(); grp.rotation.set(THREE.MathUtils.degToRad(o.inc), o.raan + raanOff, 0, 'YXZ'); grp.add(line);
    const sat = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    sat.scale.setScalar(0.06); grp.add(sat);
    view.add(grp);
    rings.push({ key, extra, grp, line, mat, geo, sat, r, T: orbitCalc(o).T, phase: Math.random() * Math.PI * 2, segs: N });
  };
  addRing('sso', 0, false); addRing('polar', 0, false); addRing('mid', 0, false); addRing('low', 0, false);
  addRing('sso', 2.4, true); addRing('mid', 2.2, true);

  // stars
  const n = phone ? 900 : 1800, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u), R = 60; pos.set([s * Math.cos(th) * R, u * R, s * Math.sin(th) * R], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xcfd8e6, size: phone ? 1.2 : 1.5, sizeAttenuation: false, transparent: true, opacity: 0.75, depthWrite: false }));
  scene.add(stars);

  resizeGlobe();
  if ('ResizeObserver' in window) new ResizeObserver(resizeGlobe).observe(canvas); else addEventListener('resize', resizeGlobe);

  const dayUrl = phone ? 'media/tex/day-m.webp' : 'media/tex/day.webp';
  Promise.all([load(dayUrl, true), load('media/tex/night.webp', true), load('media/tex/clouds.webp', false), load('media/tex/spec.webp', false)]).then(([d, nt, c, s]) => {
    if (!d) { fallback(); return; }
    const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true;
    earthMat.uniforms.dayMap.value = d; earthMat.uniforms.nightMap.value = nt || black;
    earthMat.uniforms.cloudMap.value = c || black; earthMat.uniforms.specMap.value = s || black;
    renderer.compile(scene, camera);
    G.ready = true; G.snap = true; canvas.classList.add('on'); glLoader.classList.add('off');
  });
}

function fallback() {
  document.documentElement.classList.add('no-gl');
  glLoader.classList.add('off'); $('#orbitFallback').hidden = false; canvas.hidden = true;
}

function resizeGlobe() {
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
  if (w === G.cw && Math.abs(h - G.ch) < 1) return;
  G.cw = w; G.ch = h; renderer.setSize(w, h, false); camera.aspect = w / h;
  rings.forEach(r => r.mat.resolution.set(w, h)); G.snap = true;
}

// place the unit sphere so its silhouette is a circle of radius rPx centred on (cx, cy)
function frameGlobe(cx, cy, rPx) {
  const { cw, ch } = G, t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const a = Math.atan(rPx * t / (ch / 2)), d = 1 / Math.sin(Math.min(a, 1.5));
  camera.position.set(0, 0, Math.max(d, 1.01)); camera.lookAt(0, 0, 0);
  camera.setViewOffset(cw, ch, cw / 2 - cx, ch / 2 - cy, cw, ch);
  camera.updateProjectionMatrix();
}

const spotOf = el => { const b = el.getBoundingClientRect(); return { cx: b.left + b.width / 2, cy: b.top + b.height / 2, r: Math.min(b.width, b.height) / 2 / 1.14 }; };

/* drag to turn (orbit picker) */
(() => {
  const pad = $('#orbitDrag'); let lastX = 0, id = null;
  pad.addEventListener('pointerdown', e => { id = e.pointerId; lastX = e.clientX; G.dragging = true; G.vel = 0; pad.classList.add('dragging'); pad.setPointerCapture(id); });
  pad.addEventListener('pointermove', e => { if (!G.dragging || e.pointerId !== id) return; const dx = e.clientX - lastX; lastX = e.clientX; G.yaw += dx * 0.006; G.vel = dx * 0.006; });
  const up = e => { if (e.pointerId !== id) return; G.dragging = false; pad.classList.remove('dragging'); id = null; };
  pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
})();

/* =========================================================
   FLIGHT: scroll-scrubbed launch frames
   ========================================================= */
class Sequence {
  constructor(canvas, dir, count) {
    this.c = canvas; this.ctx = canvas.getContext('2d');
    this.count = count; this.base = dir; this.dir = phoneMQ.matches ? dir + '-m' : dir; this.gen = 0;
    this.bmp = new Array(count); this.state = new Uint8Array(count);
    this.target = 0; this.pos = 0; this.shown = -1; this.w = 0; this.h = 0; this.active = 0; this.started = false;
    this.queue = this.order();
    this.resize(); addEventListener('resize', () => this.resize());
    if ('ResizeObserver' in window) new ResizeObserver(() => this.resize()).observe(canvas);
    phoneMQ.addEventListener('change', () => this.switchSet());
  }
  order() { const q = [0]; for (const n of [8, 4, 2, 1]) for (let i = 0; i < this.count; i += n) q.push(i); return q; }
  switchSet() {
    const dir = phoneMQ.matches ? this.base + '-m' : this.base; if (dir === this.dir) return;
    this.dir = dir; this.gen++; this.bmp = new Array(this.count); this.state = new Uint8Array(this.count); this.shown = -1; this.active = 0;
    this.queue = this.order(); if (this.started) this.prioritize(Math.round(this.target));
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
  draw() {
    const d = this.target - this.pos; this.pos = Math.abs(d) < 0.4 ? this.target : this.pos + d * 0.32;
    const n = this.nearest(Math.round(this.pos)); if (n < 0 || n === this.shown) return;
    const b = this.bmp[n], s = Math.max(this.w / b.width, this.h / b.height), dw = b.width * s, dh = b.height * s;
    this.ctx.drawImage(b, (this.w - dw) / 2, (this.h - dh) / 2, dw, dh); this.shown = n;
  }
}
const flightEl = $('#flight');
const launch = new Sequence($('#launchCanvas'), 'media/launch', 112);
new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { launch.start(); io.disconnect(); } }, { rootMargin: '150% 0px' }).observe(flightEl);
const chapters = $$('#chapters li'), tT = $('#tT'), tAlt = $('#tAlt'), tVel = $('#tVel'), flightBar = $('#flightBar');
const IGN = 0.16, BURN = 14, FLIGHT_T = 58, VMAX = 1150;
let lastTele = '';
function telemetry(p) {
  let t, alt = 0, vel = 0, label;
  if (p < IGN) { t = -3 + 3 * (p / IGN); label = 'T−00:0' + Math.ceil(-t); }
  else {
    t = (p - IGN) / (1 - IGN) * FLIGHT_T;
    if (t <= BURN) { vel = VMAX * Math.pow(t / BURN, 1.15); alt = VMAX * BURN / 2.15 * Math.pow(t / BURN, 2.15); }
    else { const u = t - BURN, k = (VMAX - 120) / (FLIGHT_T - BURN); vel = VMAX - k * u; alt = VMAX * BURN / 2.15 + VMAX * u - k * u * u / 2; }
    label = 'T+00:' + String(Math.floor(t)).padStart(2, '0');
  }
  const key = label + Math.round(alt / 100) + Math.round(vel / 5);
  if (key === lastTele) return; lastTele = key;
  tT.textContent = label; tAlt.textContent = (alt / 1000).toFixed(1) + ' km'; tVel.textContent = Math.round(vel).toLocaleString('en-US') + ' m/s';
}
function flightUpdate(p) {
  launch.progress(p); launch.draw(); telemetry(p);
  flightBar.style.width = (p * 100).toFixed(2) + '%';
  let cur = 0; chapters.forEach((li, i) => { const on = p >= +li.dataset.at - 0.001; li.classList.toggle('on', on); if (on) cur = i; });
  chapters.forEach((li, i) => li.classList.toggle('cur', i === cur));
}

/* =========================================================
   MAIN LOOP
   ========================================================= */
const heroCopy = $('#heroCopy'), heroTwo = $('#heroTwo'), scrollCue = $('#scrollCue');
const sectionP = el => { const b = el.getBoundingClientRect(), H = innerHeight; return { p: clamp(-b.top / Math.max(1, b.height - H)), b }; };
let lastHeroP = -1, clock = null;

function heroCopyUpdate(p) {
  if (Math.abs(p - lastHeroP) < 0.0005) return; lastHeroP = p;
  const a = clamp(p / 0.22);
  heroCopy.style.opacity = (1 - a).toFixed(3);
  heroCopy.style.transform = `translate3d(0,${(-a * 48).toFixed(1)}px,0)`;
  heroCopy.style.visibility = a >= 1 ? 'hidden' : '';
  const b = clamp((p - 0.42) / 0.18);
  heroTwo.style.opacity = b.toFixed(3);
  heroTwo.style.visibility = b > 0 ? 'visible' : 'hidden';
  heroTwo.style.translate = `0 ${((1 - b) * 24).toFixed(1)}px`;
  scrollCue.style.opacity = p > 0.02 ? 0 : 1;
}

function globeFrame(dt, heroP, heroB) {
  const H = innerHeight, ob = orbitsEl.getBoundingClientRect();
  const inHero = heroB.bottom > 0, inOrbits = ob.top < H && ob.bottom > 0;
  const visible = inHero || inOrbits;
  canvas.style.visibility = visible ? '' : 'hidden';
  if (!visible || !G.ready) return;
  const mode = ob.top < H * 0.98 ? 'orbits' : 'hero';
  if (mode !== G.mode) { G.mode = mode; G.snap = true; }

  let tx, ty, tr;
  if (mode === 'hero') {
    const W = G.cw, phone = phoneMQ.matches;
    const r0 = Math.max(W * (phone ? 1.25 : 0.95), H * 0.9);
    const copyBottom = heroCopy.offsetTop + heroCopy.offsetHeight + (phone ? 28 : 36);
    const top0 = clamp(copyBottom, H * 0.55, H * 0.88);
    let s1 = spotOf(heroSpot);
    if (phone) { // fill the gap between the nav and the callouts
      const top = nav.offsetHeight + 8, bottom = heroTwo.offsetTop - 14, w = W - 36;
      s1 = { cx: W / 2, cy: (top + bottom) / 2, r: Math.max(60, Math.min(w, bottom - top) / 2 / 1.14) };
    }
    const k = easeIO(clamp(heroP / 0.6));
    tx = lerp(W * (phone ? 0.5 : 0.56), s1.cx, k); ty = lerp(top0 + r0, s1.cy, k); tr = lerp(r0, s1.r, k);
    G.draw = clamp((heroP - 0.22) / 0.45);
  } else {
    const s = spotOf(orbitView); tx = s.cx; ty = s.cy; tr = s.r; G.draw = 1;
  }
  const f = G.snap ? 1 : 1 - Math.pow(1 - 0.3, dt * 60);
  G.cx = lerp(G.cx, tx, f); G.cy = lerp(G.cy, ty, f); G.r = lerp(G.r, tr, f); G.snap = false;
  frameGlobe(G.cx, G.cy, G.r);

  // spin, drag inertia
  if (!reduce) spinner.rotation.y += dt * 0.035;
  earthMat.uniforms.cloudShift.value = reduce ? 0 : (earthMat.uniforms.cloudShift.value + dt * 0.0016) % 1;
  if (!G.dragging) { G.yaw += G.vel; G.vel *= Math.pow(0.93, dt * 60); if (Math.abs(G.vel) < 1e-5) G.vel = 0; }
  view.rotation.y = G.yaw;

  // rings
  const orbitMode = mode === 'orbits', time = performance.now() / 1000;
  rings.forEach(r => {
    const target = orbitMode ? (r.key === G.orbit && !r.extra ? 1 : 0) : 0;
    r.hl = lerp(r.hl ?? target, target, G.snap ? 1 : clamp(dt * 6));
    const showRing = orbitMode ? !r.extra : true;
    r.grp.visible = showRing && G.draw > 0.001;
    if (!r.grp.visible) return;
    r.geo.instanceCount = Math.max(1, Math.round(r.segs * G.draw));
    r.mat.color.copy(BLUE).lerp(ORANGE, r.hl);
    r.mat.opacity = orbitMode ? 0.16 + 0.84 * r.hl : 0.55;
    r.mat.linewidth = 1.2 + 1.8 * r.hl;
    const th = r.phase + (reduce ? 0 : time * 2 * Math.PI * 90 / r.T);
    r.sat.position.set(Math.cos(th) * r.r, 0, Math.sin(th) * r.r);
    r.sat.material.opacity = clamp((G.draw - 0.85) / 0.15) * (orbitMode ? 0.25 + 0.75 * r.hl : 0.85);
    r.sat.material.color.copy(r.hl > 0.5 ? ORANGE : BLUE).lerp(new THREE.Color(1, 1, 1), 0.45);
    r.sat.scale.setScalar(0.05 + 0.03 * r.hl);
  });
  renderer.render(scene, camera);
}

function tick(now) {
  requestAnimationFrame(tick);
  const dt = clock == null ? 1 / 60 : Math.min(0.05, (now - clock) / 1000); clock = now;
  const hp = sectionP(heroEl);
  heroCopyUpdate(hp.p);
  const fp = sectionP(flightEl);
  if (fp.b.top < innerHeight * 1.5 && fp.b.bottom > -innerHeight * 0.5) flightUpdate(fp.p);
  if (renderer) globeFrame(dt, hp.p, hp.b);
}

if (webglOk) { try { initGlobe(); } catch (e) { console.warn(e); fallback(); } } else fallback();
requestAnimationFrame(tick);

/* =========================================================
   ORBIT PICKER
   ========================================================= */
const tabs = $$('#orbitTabs [role=tab]');
function setOrbit(key, focus) {
  G.orbit = key;
  tabs.forEach(t => { const on = t.dataset.orbit === key; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
  $('#orbitInfo').setAttribute('aria-labelledby', 'tab-' + key);
  const o = ORBITS[key], c = orbitCalc(o), m = firstMission(key);
  $('#orbitNote').textContent = o.note;
  $('#oAlt').textContent = o.alt + ' km';
  $('#oInc').textContent = o.inc + '°';
  $('#oPer').textContent = (c.T / 60).toFixed(1) + ' min';
  $('#oVel').textContent = c.v.toFixed(2) + ' km/s';
  $('#oPrice').textContent = eur(o.price);
  $('#oNext').textContent = m ? fmtDate(m.date) : 'on request';
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => setOrbit(t.dataset.orbit));
  t.addEventListener('keydown', e => {
    let j = null;
    if (e.key === 'ArrowRight') j = (i + 1) % tabs.length; else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = tabs.length - 1;
    if (j != null) { e.preventDefault(); setOrbit(tabs[j].dataset.orbit, true); }
  });
});
setOrbit('sso');
$('#orbitBook').addEventListener('click', () => {
  const m = firstMission(G.orbit); cfg.orbit = G.orbit; if (m) cfg.mission = m.id; renderCfg(); goTo($('#book'));
  say(`${ORBITS[G.orbit].name} selected${m ? ', launch ' + m.id : ''}`);
});

/* =========================================================
   MANIFEST
   ========================================================= */
const missionsEl = $('#missions'); let filter = 'all', seatsShown = false;
function renderMissions() {
  missionsEl.innerHTML = MISSIONS.filter(m => filter === 'all' || m.orbit === filter).map(m => {
    const booked = m.cap - m.left, full = m.left <= 0;
    return `<li class="mission${full ? ' full' : ''}">
      <span class="code">${m.id}</span>
      <span class="name">${m.name}<small>${fmtDate(m.date, true)}</small></span>
      <span class="orb">${ORBITS[m.orbit].short}</span>
      <span class="seats"><span>${booked} of ${m.cap}U booked · <b>${m.left}U left</b></span><i><b style="transform:scaleX(${seatsShown || reduce ? booked / m.cap : 0})" data-k="${booked / m.cap}"></b></i></span>
      <button class="btn btn-ghost" type="button" data-m="${m.id}" ${full ? 'disabled' : ''} aria-label="Reserve a slot on ${m.id} ${m.name}">${full ? 'Full' : 'Reserve'}</button>
    </li>`;
  }).join('');
  $('#missionsEmpty').hidden = !!missionsEl.children.length;
}
missionsEl.addEventListener('click', e => {
  const b = e.target.closest('button[data-m]'); if (!b) return;
  const m = missionById(b.dataset.m); cfg.orbit = m.orbit; cfg.mission = m.id; setOrbit(m.orbit); renderCfg(); goTo($('#book'));
  say(`${m.id} ${m.name} selected`);
});
$$('#chips button').forEach(b => b.addEventListener('click', () => {
  filter = b.dataset.f; $$('#chips button').forEach(x => x.setAttribute('aria-pressed', x === b)); renderMissions();
}));
renderMissions();
new IntersectionObserver((es, io) => {
  if (!es[0].isIntersecting) return; io.disconnect(); seatsShown = true;
  $$('.seats i b', missionsEl).forEach((b, i) => setTimeout(() => { b.style.transform = `scaleX(${b.dataset.k})`; }, 80 * i));
}, { threshold: 0.2 }).observe(missionsEl);

/* =========================================================
   COUNT-UPS + VIDEO
   ========================================================= */
const countUp = el => {
  const to = +el.dataset.to, suf = el.dataset.suffix || '';
  if (reduce || !hasGsap) { el.textContent = to + suf; return; }
  const o = { v: 0 }; gsap.to(o, { v: to, duration: 1.4, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v) + suf; } });
};
$$('[data-to]').forEach(el => new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); countUp(el); } }, { threshold: 0.6 }).observe(el));

const vid = $('#deployVideo'), pb = $('#pauseVid'); let userPaused = reduce, vidLoaded = false;
const setPB = () => { pb.textContent = vid.paused ? 'Play video' : 'Pause video'; };
new IntersectionObserver(es => {
  const on = es[0].isIntersecting;
  if (on && !vidLoaded) { vidLoaded = true; $$('source', vid).forEach(s => { s.src = s.dataset.src; }); vid.load(); }
  if (on && !userPaused) vid.play().catch(() => {}); else if (!on) vid.pause();
}, { rootMargin: '25% 0px' }).observe(vid);
vid.addEventListener('play', setPB); vid.addEventListener('pause', setPB); setPB();
pb.addEventListener('click', () => { if (vid.paused) { userPaused = false; vid.play().catch(() => {}); } else { userPaused = true; vid.pause(); } });

/* =========================================================
   BOOKING
   ========================================================= */
const CFG_KEY = 'orbita-quote', SIZE_MULT = { 1: 1, 3: 2.8, 6: 5.4, 12: 10.4 };
const cfg = { size: 1, qty: 1, orbit: 'sso', mission: 'ORB-07', xInt: false, xIns: false, xCam: false };
try { Object.assign(cfg, JSON.parse(localStorage.getItem(CFG_KEY) || '{}')); } catch (e) {}
if (!ORBITS[cfg.orbit]) cfg.orbit = 'sso';
if (!SIZE_MULT[cfg.size]) cfg.size = 1;
cfg.qty = clamp(Math.round(+cfg.qty || 1), 1, 4);
function normalizeCfg() { // a returning visitor never lands on an error they didn't cause
  const need = cfg.size * cfg.qty, m = missionById(cfg.mission);
  if (m && m.orbit === cfg.orbit && m.left >= need) return;
  const fit = MISSIONS.find(x => x.orbit === cfg.orbit && x.left >= need);
  if (fit) cfg.mission = fit.id; else { cfg.size = 1; cfg.qty = 1; cfg.mission = (firstMission(cfg.orbit) || {}).id; }
}
normalizeCfg();
const saveCfg = () => { try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) {} };
const missionSel = $('#missionSel'), capErr = $('#capErr');

function quote() {
  const o = ORBITS[cfg.orbit], each = o.price * SIZE_MULT[cfg.size], launchCost = each * cfg.qty;
  const lines = [[`${cfg.qty} × ${cfg.size}U to ${o.short}`, launchCost]];
  if (cfg.xInt) lines.push([`Integration support × ${cfg.qty}`, 3500 * cfg.qty]);
  if (cfg.xIns) lines.push(['Launch insurance, 7%', launchCost * 0.07]);
  if (cfg.xCam) lines.push(['Separation video', 900]);
  const total = lines.reduce((s, l) => s + l[1], 0);
  return { lines, total, dep: total * 0.15 };
}
function capacityOk() {
  const m = missionById(cfg.mission), need = cfg.size * cfg.qty;
  if (!m) { capErr.textContent = 'Pick a launch.'; capErr.hidden = false; return false; }
  if (need > m.left) {
    const maxCap = Math.max(...MISSIONS.filter(x => x.orbit === cfg.orbit).map(x => x.cap));
    const alt = MISSIONS.find(x => x.orbit === cfg.orbit && x.id !== m.id && x.left >= need);
    capErr.textContent = need > maxCap
      ? `${need}U is more than one launch carries (${maxCap}U at most). Pick a smaller size or fewer satellites.`
      : `${m.id} has ${m.left}U left and you need ${need}U. ${alt ? `${alt.id} ${alt.name} has ${alt.left}U left, or pick a smaller size.` : 'Pick a smaller size or fewer satellites.'}`;
    capErr.hidden = false; missionSel.setAttribute('aria-invalid', 'true'); return false;
  }
  capErr.hidden = true; missionSel.removeAttribute('aria-invalid'); return true;
}
function renderCfg() {
  $$('input[name=size]').forEach(i => { i.checked = +i.value === cfg.size; });
  $$('input[name=orbit]').forEach(i => { i.checked = i.value === cfg.orbit; });
  $('#qOut').textContent = cfg.qty; $('#qMinus').disabled = cfg.qty <= 1; $('#qPlus').disabled = cfg.qty >= 4;
  const ms = MISSIONS.filter(m => m.orbit === cfg.orbit);
  if (!ms.some(m => m.id === cfg.mission)) cfg.mission = (firstMission(cfg.orbit) || {}).id;
  missionSel.innerHTML = ms.map(m => `<option value="${m.id}" ${m.id === cfg.mission ? 'selected' : ''} ${m.left <= 0 ? 'disabled' : ''}>${m.id} ${m.name} · ${fmtDate(m.date)} · ${m.left}U left</option>`).join('');
  $('#xInt').checked = cfg.xInt; $('#xIns').checked = cfg.xIns; $('#xCam').checked = cfg.xCam;
  const q = quote(), m = missionById(cfg.mission);
  $('#sumLines').innerHTML = q.lines.map(([l, v]) => `<li><span>${l}</span><b>${eur(v)}</b></li>`).join('') +
    (m ? `<li><span>Launch</span><b>${m.id} · ${fmtDate(m.date)}</b></li>` : '');
  const ok = capacityOk();
  $('#sumTotal').textContent = $('#miniTotal').textContent = ok ? eur(q.total) : '—';
  $('#sumDep').textContent = $('#miniDep').textContent = ok ? eur(q.dep) : '—';
  saveCfg();
}
$('#cfgForm').addEventListener('change', e => {
  const t = e.target;
  if (t.name === 'size') cfg.size = +t.value;
  else if (t.name === 'orbit') { cfg.orbit = t.value; cfg.mission = (firstMission(t.value) || {}).id; }
  else if (t.id === 'missionSel') cfg.mission = t.value;
  else if (t.id in cfg) cfg[t.id] = t.checked;
  renderCfg();
});
$('#qMinus').addEventListener('click', () => { cfg.qty = Math.max(1, cfg.qty - 1); renderCfg(); });
$('#qPlus').addEventListener('click', () => { cfg.qty = Math.min(4, cfg.qty + 1); renderCfg(); });

const stepsEl = $$('#steps li');
const setStep = n => stepsEl.forEach((li, i) => { li.classList.toggle('on', i === n); li.classList.toggle('past', i < n); if (i === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function validator(rules) {
  const check = ([id, ok, msg]) => {
    const el = $('#' + id), er = $('#' + id + 'Err'), v = el.value, good = ok(v);
    er.textContent = good ? '' : (v.trim() ? msg : 'Required'); er.hidden = good; el.setAttribute('aria-invalid', !good);
    if (!good) el.setAttribute('aria-describedby', id + 'Err'); else el.removeAttribute('aria-describedby');
    return good;
  };
  rules.forEach(r => $('#' + r[0]).addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') check(r); }));
  return {
    run() { let first = null; rules.forEach(r => { if (!check(r) && !first) first = $('#' + r[0]); }); if (first) first.focus(); return !first; },
    reset() { rules.forEach(([id]) => { $('#' + id).removeAttribute('aria-invalid'); $('#' + id + 'Err').hidden = true; }); },
  };
}
const contactV = validator([
  ['cName', v => v.trim().split(/\s+/).length >= 2 && v.trim().length >= 4, 'Enter your first and last name'],
  ['cEmail', v => EMAIL.test(v.trim()), 'Enter an email like name@company.com'],
  ['cOrg', v => v.trim().length >= 2, 'Enter your company or university'],
  ['cSat', v => v.trim().length >= 2, 'Give the satellite a working name'],
]);
const cfgForm = $('#cfgForm'), contactForm = $('#contactForm'), done = $('#done');
cfgForm.addEventListener('submit', e => {
  e.preventDefault();
  if (!capacityOk()) { missionSel.focus(); return; }
  cfgForm.hidden = true; contactForm.hidden = false; setStep(1); $('#cName').focus({ preventScroll: true }); goTo($('#book'));
});
$('#backCfg').addEventListener('click', () => { contactForm.hidden = true; cfgForm.hidden = false; setStep(0); $('#toContact').focus(); });
contactForm.addEventListener('submit', e => {
  e.preventDefault();
  if (!contactV.run()) return;
  if (!capacityOk()) { contactForm.hidden = true; cfgForm.hidden = false; setStep(0); missionSel.focus(); return; }
  const v = id => $('#' + id).value.trim(), q = quote(), m = missionById(cfg.mission), need = cfg.size * cfg.qty;
  $('#refNo').textContent = 'Reservation ORB-R' + (1000 + Math.floor(Math.random() * 9000));
  $('#doneText').textContent = `${v('cName').split(/\s+/)[0]}, ${WORDS[cfg.qty]} ${cfg.size}U ${cfg.qty === 1 ? 'satellite' : 'satellites'} for ${v('cOrg')} ${cfg.qty === 1 ? 'is' : 'are'} on ${m.id} ${m.name}, launching ${fmtDate(m.date, true)} to ${ORBITS[cfg.orbit].short}. The deposit invoice for ${eur(q.dep)} goes to ${v('cEmail')} within one working day.`;
  m.left = Math.max(0, m.left - need);
  try { const held = JSON.parse(localStorage.getItem(HELD_KEY) || '{}'); held[m.id] = (held[m.id] || 0) + need; localStorage.setItem(HELD_KEY, JSON.stringify(held)); } catch (e2) {}
  renderMissions(); setOrbit(G.orbit);
  contactForm.hidden = true; done.hidden = false; setStep(2);
  done.focus({ preventScroll: true }); goTo($('#book'));
  contactForm.reset(); contactV.reset();
  cfg.size = 1; cfg.qty = 1; cfg.xInt = cfg.xIns = cfg.xCam = false; normalizeCfg(); saveCfg();
});
$('#again').addEventListener('click', () => {
  done.hidden = true; cfgForm.hidden = false; setStep(0); renderCfg(); $('input[name=size]:checked').focus();
});
renderCfg();
