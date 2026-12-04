// "Back to portfolio" pill shared by sites 01–08.
// Include with: <script src="/portfolio/hub/back.js" defer data-pos="bl"></script>
// Options (data- attributes on the script tag):
//   pos    bl | br | tl | tr       corner (default bl)
//   x, y   offsets from that corner in px (default 16)
//   theme  dark | light            (default dark)
//   phone  same keys for phones (up to 760px wide, or landscape up to 500px
//          tall), as "pos:tr;y:12"; "compact:1" shows only the arrow there
//   spacer 0 turns off the strip added under the footer on phones
//   avoid  selector of fixed bars the pill should sit above (a tab bar, a player)
//   hide   extra selector of overlays that hide the pill while visible
// Open dialogs, drawers and menus hide it on their own, and it fades out while
// a button or link scrolls underneath it. The hub stores its language, so
// visitors return to the version they came from.
(() => {
  const s = document.currentScript;
  if (!s) return;
  const d = s.dataset;
  const base = new URL('../', s.src); // /portfolio/
  let uk = false;
  try {
    uk = localStorage.getItem('mm-hub-lang') === 'uk';
  } catch {}

  const parse = (str) =>
    Object.fromEntries(
      (str || '')
        .split(';')
        .filter(Boolean)
        .map((kv) => kv.split(':').map((v) => v.trim())),
    );
  const place = (o) => {
    const pos = o.pos || 'bl';
    const x = (o.x ?? 16) + 'px';
    const y = (o.y ?? 16) + 'px';
    const v = pos[0] === 't' ? 'top' : 'bottom';
    const h = pos[1] === 'r' ? 'right' : 'left';
    const inset = v === 'top' ? 'env(safe-area-inset-top)' : 'env(safe-area-inset-bottom)';
    return `${v}:calc(${y} + ${inset});${h}:${x};${v === 'top' ? 'bottom' : 'top'}:auto;${h === 'left' ? 'right' : 'left'}:auto;`;
  };
  const desk = { pos: d.pos, x: d.x, y: d.y };
  const phone = { ...desk, ...parse(d.phone) };
  const light = d.theme === 'light';
  const ease = 'cubic-bezier(.2,.8,.2,1)';

  const css = `
#mm-back{position:fixed;${place(desk)}z-index:2147483000;display:inline-flex;align-items:center;gap:6px;
height:40px;padding:0 14px 0 11px;border-radius:999px;text-decoration:none;
font:600 13px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:0;text-transform:none;
background:${light ? 'rgba(255,255,255,.9)' : 'rgba(18,18,18,.82)'};color:${light ? '#141414' : '#fff'};
box-shadow:0 0 0 1px ${light ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.16)'},0 10px 24px -12px rgba(0,0,0,.55);
-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);
translate:0 calc(-1 * var(--mm-lift, 0px));
transition:transform .2s ${ease},translate .3s ${ease},opacity .2s,visibility 0s;-webkit-tap-highlight-color:transparent}
#mm-back.mm-off{opacity:0;visibility:hidden;pointer-events:none;transition:opacity .15s,visibility 0s .15s}
#mm-back svg{width:16px;height:16px;flex:none;transition:transform .2s ${ease}}
#mm-back:hover{transform:translateY(-2px)}
#mm-back:hover svg{transform:translateX(-2px)}
#mm-back:active{transform:scale(.96)}
#mm-back:focus-visible{outline:3px solid #2f43ff;outline-offset:2px}
#mm-back::after{content:"";position:absolute;inset:-4px}
#mm-spacer{display:none;height:72px}
@media (max-width:760px),(orientation:landscape) and (max-height:500px){#mm-back{${place(phone)}}
${phone.compact ? '#mm-back{width:44px;height:44px;padding:0;justify-content:center}#mm-back span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}#mm-back svg{width:20px;height:20px}' : ''}
#mm-spacer{display:block}}
@media (prefers-reduced-motion:reduce){#mm-back,#mm-back svg{transition:none}}
@media print{#mm-back{display:none}}`;

  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);

  const a = document.createElement('a');
  a.id = 'mm-back';
  a.href = new URL(uk ? 'uk/' : './', base).href;
  a.setAttribute('aria-label', uk ? 'Назад до портфоліо' : 'Back to portfolio');
  a.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>' +
    `<span>${uk ? 'Портфоліо' : 'Portfolio'}</span>`;
  document.body.append(a);

  // On phones the pill would sit on the last lines of the footer, so the page
  // gets a strip in the footer's own colour to scroll that text clear of it.
  if (d.spacer !== '0') {
    const sp = document.createElement('div');
    sp.id = 'mm-spacer';
    sp.setAttribute('aria-hidden', 'true');
    const solid = (n) => {
      const c = getComputedStyle(n).backgroundColor;
      return c && c !== 'transparent' && !/,\s*0\)$/.test(c) ? c : null;
    };
    // The colour behind the page's last visible block: its own, else the
    // nearest ancestor's (a footer often draws no background of its own).
    // Pages that render late (React, Vue) get it again once they have drawn.
    const paint = () => {
      let el = [...document.querySelectorAll('footer')].filter((f) => f.getClientRects().length).pop();
      if (!el) {
        el = document.body.lastElementChild;
        while (el && (el === a || el === sp || ['SCRIPT', 'NOSCRIPT', 'STYLE'].includes(el.tagName) || !el.getClientRects().length)) {
          el = el.previousElementSibling;
        }
      }
      let bg = null;
      for (let n = el; n && !bg; n = n.parentElement) bg = solid(n);
      sp.style.background = bg || 'transparent';
    };
    paint();
    addEventListener('load', paint);
    setTimeout(paint, 1500);
    a.before(sp);
  }

  const hideSel = ['[aria-modal="true"]', 'dialog[open]', '.menu-btn[aria-expanded="true"]', d.hide]
    .filter(Boolean)
    .join(',');
  const avoidSel = d.avoid || '';
  const shown = (el) => {
    if (!el.getClientRects().length) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && +cs.opacity > 0.05;
  };

  let lift = 0;
  let queued = false;
  // A form field or a small button or link under the pill (a hero CTA, a form
  // button) wins: the pill steps aside until it has scrolled past. Whole-card
  // buttons don't count.
  const underControl = (r) => {
    const pts = [
      [r.left + 4, r.top + 4],
      [r.right - 4, r.top + 4],
      [r.left + 4, r.bottom - 4],
      [r.right - 4, r.bottom - 4],
      [(r.left + r.right) / 2, (r.top + r.bottom) / 2],
    ];
    for (const [x, y] of pts) {
      for (const el of document.elementsFromPoint(x, y)) {
        if (el === a || a.contains(el) || el.id === 'mm-spacer') continue;
        const c = el.closest('a[href],button,input,select,textarea,[role="button"],summary,label');
        if (c && /^(INPUT|SELECT|TEXTAREA)$/.test(c.tagName)) return true; // form fields of any width
        if (c) {
          const q = c.getBoundingClientRect();
          if (q.height < 90 || (q.width < innerWidth * 0.6 && q.height < 120)) return true; // any button-sized control, or a small card
        }
        break;
      }
    }
    return false;
  };

  const update = () => {
    queued = false;
    // Where the pill sits without its lift
    const r = a.getBoundingClientRect();
    const top0 = r.top + lift;
    let next = 0;
    if (avoidSel) {
      // Raise it above any bar it would cover (repeat for stacked bars:
      // a cart bar over a tab bar)
      const bars = [...document.querySelectorAll(avoidSel)].filter(shown).map((el) => el.getBoundingClientRect());
      for (let pass = 0; pass < 4; pass++) {
        const t = top0 - next;
        const b = t + r.height;
        let moved = false;
        for (const q of bars) {
          if (q.left < r.right && q.right > r.left && q.top < b + 6 && q.bottom > t - 6 && q.top < innerHeight) {
            next = Math.max(next, top0 + r.height - q.top + 10);
            moved = true;
          }
        }
        if (!moved) break;
      }
      if (next !== lift) {
        lift = next;
        a.style.setProperty('--mm-lift', lift + 'px');
      }
    }
    const at = { left: r.left, right: r.right, top: top0 - lift, bottom: top0 - lift + r.height };
    const off = [...document.querySelectorAll(hideSel)].some(shown) || underControl(at);
    a.classList.toggle('mm-off', off);
  };
  const queue = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  addEventListener('scroll', queue, { passive: true, capture: true });
  addEventListener('resize', queue);
  addEventListener('transitionend', queue, true);
  addEventListener('animationend', queue, true);
  addEventListener('click', () => setTimeout(queue, 60), true);
  new MutationObserver(queue).observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['class', 'hidden', 'open', 'aria-expanded', 'aria-modal'],
  });
  update();
})();
