(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  if (!reduce && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.15, wheelMultiplier: 1.1, smoothWheel: true });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const loop = t => { lenis.raf(t); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  }
  const goTo = el => {
    lenis ? lenis.scrollTo(el, { offset: 0 }) : el.scrollIntoView();
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  };

  /* ---------- nav: solid background, mobile menu ---------- */
  const nav = $('#nav'), menuBtn = $('#menuBtn');
  const setNav = () => nav.classList.toggle('solid', (window.scrollY || 0) > 40);
  addEventListener('scroll', setNav, { passive: true });
  addEventListener('load', setNav); addEventListener('pageshow', setNav);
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

  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    setMenu(false);
    goTo(el);
  }));

  /* ---------- frame sequence on canvas ----------
     Phones get portrait crops (a third of the bytes, nothing to scale). Every frame is decoded
     into a bitmap before use, so scrubbing only blits ready images, and the shown frame eases
     toward the scroll position on each animation frame instead of jumping. */
  const phoneMQ = matchMedia('(max-width: 767px) and (orientation: portrait)');
  class Sequence {
    constructor(canvas, dir, count, { deferred = false } = {}) {
      this.c = canvas; this.ctx = canvas.getContext('2d');
      this.count = count; this.base = dir; this.dir = phoneMQ.matches ? dir + '-m' : dir; this.gen = 0;
      this.bmp = new Array(count); this.state = new Uint8Array(count); // 0 idle, 1 loading, 2 ready
      this.target = 0; this.pos = 0; this.shown = -1; this.w = 0; this.h = 0;
      this.active = 0; this.started = false; this.onIdle = null;
      this.queue = [0];
      for (const stepN of [8, 4, 2, 1]) for (let i = 0; i < count; i += stepN) this.queue.push(i);
      this.resize(); addEventListener('resize', () => this.resize());
      if ('ResizeObserver' in window) new ResizeObserver(() => this.resize()).observe(canvas);
      // rotating the phone swaps between the portrait and the wide frame sets
      phoneMQ.addEventListener('change', () => this.switchSet());
      this.tick = this.tick.bind(this); requestAnimationFrame(this.tick);
      if (!deferred) this.start();
    }
    switchSet() {
      const dir = phoneMQ.matches ? this.base + '-m' : this.base;
      if (dir === this.dir) return;
      this.dir = dir; this.gen++;
      this.bmp = new Array(this.count); this.state = new Uint8Array(this.count); this.shown = -1; this.active = 0;
      this.queue = [0]; for (const n of [8, 4, 2, 1]) for (let i = 0; i < this.count; i += n) this.queue.push(i);
      if (this.started) this.prioritize(Math.round(this.target));
    }
    src(i) { return `${this.dir}/f${String(i + 1).padStart(3, '0')}.webp`; }
    start() { if (this.started) return; this.started = true; this.pump(); }
    pump() {
      if (!this.started) return;
      while (this.active < 6 && this.queue.length) { const i = this.queue.shift(); if (!this.state[i]) this.fetch(i, false); }
      if (!this.active && !this.queue.length && this.onIdle) { const f = this.onIdle; this.onIdle = null; f(); }
    }
    prioritize(i) {
      const near = [];
      for (let d = 0; d < 14; d++) { if (i + d < this.count) near.push(i + d); if (d && i - d >= 0) near.push(i - d); }
      this.queue = near.filter(k => !this.state[k]).concat(this.queue);
      this.start(); this.pump();
    }
    fetch(i, retry) {
      this.state[i] = 1; this.active++;
      const gen = this.gen, img = new Image();
      img.src = this.src(i) + (retry ? '?r=1' : '');
      img.decode()
        .then(() => (window.createImageBitmap ? createImageBitmap(img) : img))
        .then(b => { if (gen !== this.gen) return; this.bmp[i] = b; this.state[i] = 2; if (Math.abs(i - this.pos) < 16) this.shown = -1; })
        .catch(() => { if (gen !== this.gen) return; this.state[i] = 0; if (!retry) setTimeout(() => { if (gen === this.gen && !this.state[i]) this.fetch(i, true); }, 700); })
        .finally(() => { if (gen !== this.gen) return; this.active--; this.pump(); });
    }
    nearest(i) {
      for (let d = 0; d < this.count; d++) {
        if (this.state[i - d] === 2) return i - d;
        if (this.state[i + d] === 2) return i + d;
      }
      return -1;
    }
    resize() {
      const dpr = Math.min(devicePixelRatio || 1, phoneMQ.matches ? 1.5 : 2);
      const r = this.c.getBoundingClientRect();
      const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
      if (!w || !h || (w === this.w && Math.abs(h - this.h) < 2)) return; // phone toolbar show/hide: keep the canvas
      this.w = this.c.width = w; this.h = this.c.height = h; this.shown = -1;
    }
    progress(p) {
      const t = Math.min(this.count - 1, Math.max(0, p * (this.count - 1)));
      if (Math.abs(t - this.target) > 18 || (!this.started && t > 0)) this.prioritize(Math.round(t));
      this.target = t;
      if (reduce) this.pos = t;
    }
    tick() {
      requestAnimationFrame(this.tick);
      const d = this.target - this.pos;
      this.pos = Math.abs(d) < 0.4 ? this.target : this.pos + d * 0.32;
      const n = this.nearest(Math.round(this.pos));
      if (n < 0 || n === this.shown) return;
      const b = this.bmp[n], cw = this.w, ch = this.h;
      const s = Math.max(cw / b.width, ch / b.height), dw = b.width * s, dh = b.height * s;
      this.ctx.drawImage(b, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
      this.shown = n;
    }
  }

  const heroSeq = new Sequence($('#heroCanvas'), 'media/hero', 150);
  const pourSeq = new Sequence($('#pourCanvas'), 'media/pour', 180, { deferred: true });
  heroSeq.onIdle = () => pourSeq.start(); // the brewing frames load after the hero, unless the visitor gets there first
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { pourSeq.start(); io.disconnect(); } }, { rootMargin: '150% 0px' });
    io.observe($('#pour'));
  } else pourSeq.start();

  /* ---------- roast profile: one data set for the hero readout and the chart ---------- */
  const PROFILE = [[0, 24], [60, 80], [150, 118], [270, 150], [400, 178], [520, 196], [630, 211]]; // [seconds, °C]
  const END = 630;
  const tempAt = s => { for (let i = 1; i < PROFILE.length; i++) { const [t0, v0] = PROFILE[i - 1], [t1, v1] = PROFILE[i]; if (s <= t1) return v0 + (v1 - v0) * (s - t0) / (t1 - t0); } return 211; };
  const phaseAt = s => s < 10 ? 'Charge' : s < 270 ? 'Drying' : s < 520 ? 'Maillard' : s < 625 ? 'Development' : 'Drop';
  // chart coordinates: x 60→620 for 0→630 s, y 340→20 for 0→240 °C
  const X = s => 60 + s * (560 / END), Y = t => 340 - t * (320 / 240);
  (function buildCurve() {
    const P = PROFILE.map(([s, t]) => [X(s), Y(t)]);
    let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1.map(v => v.toFixed(1)).join(' ')}, ${c2.map(v => v.toFixed(1)).join(' ')}, ${p2.map(v => v.toFixed(1)).join(' ')}`;
    }
    $('#btPath').setAttribute('d', d);
  })();

  const tempOut = $('#tempOut'), timeOut = $('#timeOut'), phaseOut = $('#phaseOut');
  function heroUpdate(p) {
    heroSeq.progress(p);
    const s = Math.round(p * END);
    tempOut.textContent = Math.round(tempAt(s)) + '°C';
    timeOut.textContent = Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    phaseOut.textContent = phaseAt(s);
  }

  const chapters = [...document.querySelectorAll('.chapter')];
  const bar = $('#pourBar');
  function pourUpdate(p) {
    pourSeq.progress(p);
    bar.style.width = (p * 100).toFixed(2) + '%';
    const idx = p < 0.3 ? 0 : p < 0.6 ? 1 : 2;
    chapters.forEach((c, i) => c.classList.toggle('is-on', i === idx));
  }

  if (hasGsap) {
    ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: st => heroUpdate(st.progress), onRefresh: st => heroUpdate(st.progress) });
    ScrollTrigger.create({ trigger: '#pour', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: st => pourUpdate(st.progress), onRefresh: st => pourUpdate(st.progress) });
    if (!reduce) {
      gsap.from('.hero-title .line>span', { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.09, delay: 0.15 });
      gsap.from('.hero-sub, .hero-cta, .readout div, .hero-copy .eyebrow', { opacity: 0, y: 18, duration: 0.9, ease: 'power3.out', stagger: 0.06, delay: 0.55 });
      gsap.to('.hero-copy', { yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { trigger: '#hero', start: '62% bottom', end: 'bottom bottom', scrub: true } });
      // the small label goes first, so it never slides under the readout
      gsap.to('.hero-copy .eyebrow', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: '22% top', scrub: true } });
    }

    /* chart draws itself on scroll */
    const bt = $('#btPath'), ror = $('#rorPath');
    const L = bt.getTotalLength();
    gsap.set(bt, { strokeDasharray: L, strokeDashoffset: L });
    gsap.set(ror, { opacity: 0 });
    gsap.set('#crackMark, #dropMark', { opacity: 0 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: '#curve', start: 'top 70%', end: 'center 55%', scrub: reduce ? false : 0.6 } });
    tl.to(bt, { strokeDashoffset: 0, ease: 'none', duration: 1 })
      .to(ror, { opacity: 0.9, duration: 0.3 }, 0.2)
      .to('#crackMark', { opacity: 1, duration: 0.15 }, 0.78)
      .to('#dropMark', { opacity: 1, duration: 0.15 }, 0.95);
  } else {
    const onScroll = () => {
      const r = $('#hero').getBoundingClientRect();
      heroUpdate(Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))));
      const pr = $('#pour').getBoundingClientRect();
      pourUpdate(Math.min(1, Math.max(0, -pr.top / (pr.height - innerHeight))));
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- lots ---------- */
  const lots = [
    { name: 'Guji', country: 'Ethiopia', process: 'natural', alt: '1950–2200 m', variety: 'Heirloom', notes: ['strawberry', 'jasmine', 'cocoa'], roast: 18, price: 12, img: 'media/img/beans.webp', tag: '#e7c9a6' },
    { name: 'Huila', country: 'Colombia', process: 'washed', alt: '1700 m', variety: 'Castillo', notes: ['red apple', 'caramel', 'walnut'], roast: 38, price: 11, img: 'media/img/grounds.webp', tag: '#c9d39d' },
    { name: 'Nyeri', country: 'Kenya', process: 'washed', alt: '1800 m', variety: 'SL28 / SL34', notes: ['blackcurrant', 'grapefruit'], roast: 26, price: 14, img: 'media/img/latte-close.webp', tag: '#e9b7a0' },
    { name: 'Cerrado', country: 'Brazil', process: 'pulped natural', alt: '1100 m', variety: 'Yellow Catuaí', notes: ['milk chocolate', 'hazelnut'], roast: 64, price: 10, img: 'media/img/grinder.webp', tag: '#d8c3a3' },
  ];
  const eur = n => '€' + n.toLocaleString('en-IE');
  const sizeLabel = w => w === 250 ? '250 g' : '1 kg';
  $('#lotGrid').innerHTML = lots.map((l, i) => `
    <article class="lot" data-i="${i}">
      <div class="lot-pic"><img src="${l.img}" alt="${l.name} coffee from ${l.country}" loading="lazy" width="800" height="1000">
        <div class="lot-tag" style="--tag:${l.tag}"><small>${l.country} · ${l.process}</small><b>${l.name}</b></div></div>
      <div class="lot-body">
        <div class="notes">${l.notes.map(n => `<span>${n}</span>`).join('')}</div>
        <dl class="specs"><dt>Altitude</dt><dd>${l.alt}</dd><dt>Variety</dt><dd>${l.variety}</dd></dl>
        <div><div class="roastbar"><i style="left:${l.roast}%"></i></div></div>
        <div class="roast-l"><span>light</span><span>dark</span></div>
        <div class="lot-foot">
          <div class="sizes" role="group" aria-label="Bag size">
            <button type="button" aria-pressed="true" data-w="250">250 g</button>
            <button type="button" aria-pressed="false" data-w="1000">1 kg</button>
          </div>
          <div class="buy"><span class="price">€<span class="pv">${l.price}</span></span>
            <button class="add" type="button">Add to cart</button></div>
        </div>
      </div>
    </article>`).join('');

  const priceOf = (l, w) => w === 250 ? l.price : Math.round(l.price * 3.4);
  const cartCount = $('#cartCount'), cartBtn = $('#cartBtn'), toast = $('#toast');
  let toastT;
  const say = msg => { toast.textContent = msg; toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 2400); };

  /* ---------- cart: state, storage, drawer ---------- */
  const FREE = 40, SHIP = 5, MAXQ = 20, KEY = 'obzharka-cart-en';
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY) || '[]').filter(x => lots[x.i] && (x.w === 250 || x.w === 1000) && x.q > 0).map(x => ({ ...x, q: Math.min(x.q, MAXQ) })); } catch (e) { cart = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} };
  const totalQty = () => cart.reduce((s, x) => s + x.q, 0);
  const subtotal = () => cart.reduce((s, x) => s + priceOf(lots[x.i], x.w) * x.q, 0);
  const shipping = sub => sub >= FREE || sub === 0 ? 0 : SHIP;
  const drawer = $('#drawer'), panel = $('#drawerPanel'), list = $('#cartList');
  let step = 'cart', lastFocus = null;

  function badge(bump) {
    const n = totalQty();
    cartCount.textContent = n; cartCount.classList.toggle('has', n > 0);
    if (bump && n > 0) { cartCount.classList.remove('bump'); void cartCount.offsetWidth; cartCount.classList.add('bump'); }
    cartBtn.setAttribute('aria-label', `Cart, ${n} ${n === 1 ? 'item' : 'items'}`);
  }
  function addItem(i, w) {
    const it = cart.find(x => x.i === i && x.w === w);
    if (it && it.q >= MAXQ) return false;
    it ? it.q++ : cart.push({ i, w, q: 1 });
    save(); renderCart();
    return true;
  }
  function renderCart() {
    const sub = subtotal(), n = totalQty(), ship = shipping(sub);
    $('#cartTitle').textContent = step === 'cart' ? `Cart${n ? ' · ' + n : ''}` : step === 'ship' ? 'Delivery' : 'Order placed';
    $('#stepCart').hidden = step !== 'cart'; $('#stepShip').hidden = step !== 'ship'; $('#stepDone').hidden = step !== 'done';
    $('#cartEmpty').hidden = n > 0; $('#cartFoot').hidden = n === 0; $('#freeBox').hidden = n === 0;
    list.innerHTML = cart.map((x, k) => {
      const l = lots[x.i], p = priceOf(l, x.w);
      return `<li class="ci" data-k="${k}">
        <img src="${l.img}" alt="" width="72" height="90">
        <div class="ci-main"><b>${l.name}</b><span>${l.country} · ${sizeLabel(x.w)} · ${eur(p)} each</span>
          <div class="qty" role="group" aria-label="${l.name} quantity">
            <button type="button" data-act="dec" aria-label="One less">−</button><output>${x.q}</output><button type="button" data-act="inc" aria-label="One more" ${x.q >= MAXQ ? 'disabled' : ''}>+</button>
          </div>${x.q >= MAXQ ? '<small class="cap">Max 20 per order</small>' : ''}</div>
        <div class="ci-side"><b>${eur(p * x.q)}</b><button type="button" class="rm" data-act="rm">Remove</button></div>
      </li>`;
    }).join('');
    const left = Math.max(0, FREE - sub);
    $('#freeBar').style.width = Math.min(100, sub / FREE * 100) + '%';
    $('#freeText').textContent = left > 0 ? `${eur(left)} more for free shipping` : 'Shipping is free';
    $('#sumSub').textContent = eur(sub);
    $('#sumShip').textContent = ship ? eur(SHIP) : 'free';
    $('#sumTotal').textContent = eur(sub + ship);
    $('#shipTotal').textContent = eur(sub + ship);
    badge(false);
  }
  list.addEventListener('click', e => {
    const b = e.target.closest('button[data-act]'); if (!b || b.disabled) return;
    const k = +b.closest('.ci').dataset.k, it = cart[k];
    if (b.dataset.act === 'inc') it.q = Math.min(it.q + 1, MAXQ);
    if (b.dataset.act === 'dec') it.q--;
    if (b.dataset.act === 'rm' || it.q <= 0) { cart.splice(k, 1); say(`${lots[it.i].name} removed from cart`); }
    save(); renderCart(); badge(true);
    const again = list.querySelector(`.ci[data-k="${k}"] button[data-act="${b.dataset.act}"]:not([disabled])`);
    (again || list.querySelector('.ci [data-act="dec"]') || $('#cartEmptyGo')).focus();
  });
  function openCart() {
    lastFocus = document.activeElement; step = 'cart'; renderCart(); setMenu(false);
    drawer.hidden = false; requestAnimationFrame(() => drawer.classList.add('open'));
    document.documentElement.classList.add('lock'); lenis && lenis.stop();
    setTimeout(() => $('#drawerClose').focus(), 50);
  }
  function closeCart() {
    drawer.classList.remove('open'); document.documentElement.classList.remove('lock'); lenis && lenis.start();
    setTimeout(() => { drawer.hidden = true; }, reduce ? 0 : 350);
    lastFocus && lastFocus.focus && lastFocus.focus();
  }
  cartBtn.addEventListener('click', openCart);
  $('#drawerClose').addEventListener('click', closeCart);
  $('#drawerScrim').addEventListener('click', closeCart);
  $('#cartEmptyGo').addEventListener('click', () => { closeCart(); setTimeout(() => goTo($('#lots')), 60); });
  document.addEventListener('keydown', e => {
    if (drawer.hidden) return;
    if (e.key === 'Escape') closeCart();
    if (e.key === 'Tab') {
      const f = [...panel.querySelectorAll('button,input,select,a[href]')].filter(x => !x.closest('[hidden]') && !x.disabled);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  $('#toShip').addEventListener('click', () => { step = 'ship'; renderCart(); $('#shName').focus(); });
  $('#backCart').addEventListener('click', () => { step = 'cart'; renderCart(); $('#toShip').focus(); });

  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const shipRules = [
    ['shName', v => v.trim().split(/\s+/).length >= 2 && v.trim().length >= 4, 'Enter your first and last name'],
    ['shEmail', v => EMAIL.test(v.trim()), 'Enter an email like name@domain.com'],
    ['shCity', v => v.trim().length >= 2, 'Enter your city'],
    ['shZip', v => /^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/.test(v.trim()), 'Enter a postcode'],
    ['shAddr', v => v.trim().length >= 4 && /\d/.test(v), 'Enter the street and house number'],
  ];
  const checkField = ([id, ok, msg]) => {
    const el = $('#' + id), er = $('#' + id + 'Err'), v = el.value, good = ok(v);
    er.textContent = good ? '' : (v.trim() ? msg : 'Required'); er.hidden = good;
    el.setAttribute('aria-invalid', !good);
    return good;
  };
  // re-check a field once it has been flagged, so the error clears as the user fixes it
  shipRules.forEach(r => $('#' + r[0]).addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') checkField(r); }));
  $('#stepShip').addEventListener('submit', e => {
    e.preventDefault();
    let first = null;
    shipRules.forEach(r => { if (!checkField(r) && !first) first = $('#' + r[0]); });
    if (first) { first.focus(); return; }
    const sub = subtotal(), total = sub + shipping(sub);
    const v = id => $('#' + id).value.trim();
    $('#doneText').textContent = `${v('shName').split(/\s+/)[0]}, we'll roast your coffee on the next Tuesday or Friday and ship it to ${v('shAddr')}, ${v('shCity')}. Total ${eur(total)}, paid on delivery. Confirmation goes to ${v('shEmail')}.`;
    $('#orderNo').textContent = 'Order #' + (1000 + Math.floor(Math.random() * 9000));
    cart = []; save(); step = 'done'; renderCart(); badge(false);
    $('#stepShip').reset(); shipRules.forEach(([id]) => { $('#' + id).removeAttribute('aria-invalid'); $('#' + id + 'Err').hidden = true; });
    $('#doneClose').focus();
  });
  $('#doneClose').addEventListener('click', closeCart);
  renderCart();

  document.querySelectorAll('.lot').forEach(card => {
    const l = lots[+card.dataset.i];
    let w = 250;
    card.querySelectorAll('.sizes button').forEach(b => b.addEventListener('click', () => {
      w = +b.dataset.w;
      card.querySelectorAll('.sizes button').forEach(x => x.setAttribute('aria-pressed', x === b));
      const price = priceOf(l, w);
      const pv = card.querySelector('.pv');
      if (hasGsap && !reduce) {
        const o = { v: parseInt(pv.textContent.replace(/\D/g, '')) };
        gsap.to(o, { v: price, duration: 0.5, ease: 'power2.out', onUpdate: () => pv.textContent = Math.round(o.v) });
      } else pv.textContent = price;
    }));
    const add = card.querySelector('.add');
    let addT;
    add.addEventListener('click', () => {
      if (!addItem(+card.dataset.i, w)) { say(`${l.name}, ${sizeLabel(w)}: max 20 per order`); return; }
      const done = () => badge(true);
      if (hasGsap && !reduce) {
        const a = add.getBoundingClientRect(), c = cartBtn.getBoundingClientRect();
        const f = document.createElement('div'); f.className = 'flyer'; document.body.appendChild(f);
        const x0 = a.left + a.width / 2 - 8, y0 = a.top + a.height / 2 - 8, x1 = c.left + c.width / 2 - 8, y1 = c.top + c.height / 2 - 8;
        gsap.set(f, { x: x0, y: y0 });
        gsap.timeline({ onComplete: () => { f.remove(); done(); } })
          .to(f, { x: x1, duration: 0.7, ease: 'power1.inOut' }, 0)
          .to(f, { y: Math.min(y0, y1) - 120, duration: 0.32, ease: 'power2.out' }, 0)
          .to(f, { y: y1, duration: 0.38, ease: 'power2.in' }, 0.32)
          .to(f, { scale: 0.4, duration: 0.2 }, 0.5);
      } else done();
      add.textContent = 'Added'; add.classList.add('is-added');
      clearTimeout(addT);
      addT = setTimeout(() => { add.textContent = 'Add to cart'; add.classList.remove('is-added'); }, 1600);
      say(`${l.name}, ${sizeLabel(w)} added to cart`);
    });
  });

  /* ---------- brew calculator ---------- */
  const methods = [
    { id: 'v60', name: 'Pour-over', ml: 250, ratio: 16.7, temp: 93, grind: 'medium', time: 180, icon: '<path d="M6 6h20l-7 12h-6z"/><path d="M9 26h14"/><path d="M13 18v4h6v-4"/>' },
    { id: 'aero', name: 'AeroPress', ml: 220, ratio: 15, temp: 85, grind: 'medium-fine', time: 120, icon: '<rect x="10" y="4" width="12" height="18" rx="2"/><path d="M8 22h16v3H8z"/><path d="M16 4V1"/>' },
    { id: 'esp', name: 'Espresso', ml: 36, ratio: 2, temp: 93, grind: 'fine', time: 28, icon: '<path d="M7 12h16v6a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z"/><path d="M23 14h2a3 3 0 0 1 0 6h-2"/><path d="M12 4v4M18 4v4"/>' },
    { id: 'french', name: 'French press', ml: 300, ratio: 15, temp: 94, grind: 'coarse', time: 240, icon: '<rect x="8" y="8" width="16" height="18" rx="2"/><path d="M16 8V3M12 3h8"/><path d="M8 14h16"/>' },
  ];
  const mf = $('#methods');
  mf.insertAdjacentHTML('beforeend', methods.map((m, i) => `<label class="method"><input type="radio" name="method" value="${m.id}" ${i === 0 ? 'checked' : ''}><span><svg viewBox="0 0 32 28" aria-hidden="true">${m.icon}</svg>${m.name}</span></label>`).join(''));
  const cupsIn = $('#cupsIn'), out = { coffee: $('#rCoffee'), water: $('#rWater'), temp: $('#rTemp'), grind: $('#rGrind'), time: $('#rTime'), ratio: $('#rRatio') };
  const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const shown = { coffee: 30, water: 500 };
  function calc() {
    const m = methods.find(x => x.id === mf.querySelector('input:checked').value);
    const cups = +cupsIn.value; $('#cupsVal').textContent = cups;
    const esp = m.id === 'esp';
    $('#cupsK').textContent = esp ? 'Shots' : 'Cups';
    const water = m.ml * cups, coffee = esp ? 18 * cups : Math.round(water / m.ratio);
    const time = esp ? m.time : m.time + (cups - 1) * 15;
    const tw = (k, v, unit) => {
      if (hasGsap && !reduce) { const o = { v: shown[k] }; gsap.to(o, { v, duration: 0.45, ease: 'power2.out', onUpdate: () => out[k].textContent = Math.round(o.v) + unit }); }
      else out[k].textContent = v + unit;
      shown[k] = v;
    };
    $('#rWaterK').textContent = esp ? 'Yield' : 'Water';
    tw('coffee', coffee, ' g'); tw('water', esp ? 36 * cups : water, esp ? ' g' : ' ml');
    out.temp.textContent = m.temp + '°C'; out.grind.textContent = m.grind; out.time.textContent = mmss(time);
    out.ratio.textContent = '1:' + m.ratio;
    // Phones: the full result grid is below the fold, so repeat the key numbers under the slider.
    $('#calcLive').innerHTML = `<b>${coffee} g</b> coffee · <b>${esp ? 36 * cups + ' g' : water + ' ml'}</b> ${esp ? 'out' : 'water'} · <b>${mmss(time)}</b>`;
  }
  mf.addEventListener('change', calc); cupsIn.addEventListener('input', calc); calc();

  /* ---------- subscription ---------- */
  const vid = $('.sub-video'), pb = $('#pauseVid');
  if (reduce) { vid.pause(); pb.textContent = 'Play video'; }
  pb.addEventListener('click', () => {
    if (vid.paused) { vid.play(); pb.textContent = 'Pause video'; }
    else { vid.pause(); pb.textContent = 'Play video'; }
  });
  const em = $('#email');
  em.addEventListener('input', () => { if (em.getAttribute('aria-invalid') === 'true' && EMAIL.test(em.value.trim())) { em.setAttribute('aria-invalid', 'false'); $('#emailErr').hidden = true; } });
  $('#subForm').addEventListener('submit', e => {
    e.preventDefault();
    const ok = EMAIL.test(em.value.trim());
    $('#emailErr').hidden = ok; em.setAttribute('aria-invalid', !ok);
    const note = $('#subNote');
    if (!ok) { note.hidden = true; em.focus(); return; }
    const plan = $('#subForm input[name="plan"]:checked').value === '2w' ? 'every two weeks' : 'once a month';
    note.hidden = false;
    note.innerHTML = `<b>You're subscribed.</b> A fresh lot ${plan}, first bag ships next Wednesday. <span>Portfolio demo: nothing is actually sent.</span>`;
    em.value = '';
  });
  /* ---------- keep scroll triggers in step with late layout changes (web fonts, images) ---------- */
  if (hasGsap) {
    let rT;
    const refresh = () => { clearTimeout(rT); rT = setTimeout(() => ScrollTrigger.refresh(), 120); };
    document.fonts && document.fonts.ready.then(refresh);
    if ('ResizeObserver' in window) { let lastH = 0; new ResizeObserver(() => { const h = document.body.scrollHeight; if (Math.abs(h - lastH) > 2) { lastH = h; refresh(); } }).observe(document.body); }
  }
})();
