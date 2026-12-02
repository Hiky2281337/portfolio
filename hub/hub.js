// Small extras for the portfolio hub: header line on scroll, the phone contact
// dock, copy-to-clipboard for the email, and keys 1–8 to open a project.
const top = document.querySelector('.top');
const dock = document.querySelector('.dock');
const contact = document.querySelector('#contact');

// Remember the language so the "Portfolio" pill on each site returns here.
try {
  localStorage.setItem('mm-hub-lang', document.documentElement.lang === 'uk' ? 'uk' : 'en');
} catch {}

addEventListener(
  'scroll',
  () => top.classList.toggle('scrolled', scrollY > 8),
  { passive: true },
);

// On phones the dock shows from the third project card on, so a client who is
// convinced early can write straight away, and hides again over the contact
// block, where the same buttons are already on screen.
const services = document.querySelector('.tiles > li:nth-child(3)') || document.querySelector('#services');
if (dock && 'IntersectionObserver' in window) {
  let past = false, atContact = false;
  const sync = () => {
    const on = past && !atContact;
    dock.classList.toggle('on', on);
    dock.inert = !on;
  };
  const check = () => {
    const p = services.getBoundingClientRect().top < innerHeight * 0.6;
    if (p !== past) {
      past = p;
      sync();
    }
  };
  addEventListener('scroll', check, { passive: true });
  check();
  new IntersectionObserver(([e]) => {
    atContact = e.isIntersecting;
    sync();
  }, { rootMargin: '0px 0px -20% 0px' }).observe(contact);
  sync();
}

const toast = document.querySelector('.toast');
function say(text) {
  toast.textContent = text;
  toast.classList.add('on');
  clearTimeout(say.t);
  say.t = setTimeout(() => toast.classList.remove('on'), 2200);
}

for (const b of document.querySelectorAll('[data-copy]')) {
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      say(b.dataset.done);
    } catch {
      location.href = 'mailto:' + b.dataset.copy;
    }
  });
}

// Keys 1–8 open the matching project (only when not typing, no modifiers).
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.repeat) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
  const tile = document.querySelector(`.tile[data-key="${e.key}"]`);
  if (tile) location.href = tile.href;
});

// Card previews: each card plays a short scroll-through of its site while it
// is on screen. The clip loads only when its card first comes into view, and
// only visible cards play; phones get a lighter 480px version. Reduced motion,
// data saver or a 2G connection keep the still.
const net = navigator.connection;
const calm =
  matchMedia('(prefers-reduced-motion: reduce)').matches ||
  net?.saveData ||
  /2g/.test(net?.effectiveType || '');
const small = matchMedia('(max-width: 760px)').matches;
if (!calm && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const { target: v, isIntersecting } of entries) {
        if (isIntersecting) {
          if (!v.src) {
            v.src = small ? v.dataset.srcS : v.dataset.src;
            v.addEventListener('playing', () => v.classList.add('on'), { once: true });
          }
          v.play().catch(() => {});
        } else if (v.src) {
          v.pause();
        }
      }
    },
    { threshold: 0.4 },
  );
  for (const v of document.querySelectorAll('.t-shot video')) io.observe(v);
}

// Language switch: remember which card or section is at the top of the screen,
// so the other language opens at the same place (restored inline in the page).
for (const a of document.querySelectorAll('[data-lang-go]')) {
  a.addEventListener('click', () => {
    if (scrollY < 40) return;
    const save = (v) => {
      try {
        sessionStorage.setItem('mm-lang-pos', JSON.stringify(v));
      } catch {}
    };
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) return save({ end: 1 });
    const line = 120;
    let pick = null;
    let above = null;
    for (const el of document.querySelectorAll('.hero, main > section[id], .tile[data-key]')) {
      const r = el.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) pick = el; // later = deeper (a card inside #work)
      if (r.top <= line) above = el;
    }
    pick = pick || above; // the line can fall in a gap between sections
    if (!pick) return;
    const sel = pick.dataset.key
      ? `.tile[data-key="${pick.dataset.key}"]`
      : pick.id
        ? '#' + pick.id
        : '.hero';
    // Inside a block, keep the same share of it: the other language's cards
    // are a little taller or shorter.
    const r = pick.getBoundingClientRect();
    save(r.top < 0 ? { s: sel, f: -r.top / r.height } : { s: sel, o: r.top });
  });
}
