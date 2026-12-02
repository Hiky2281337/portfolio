// Small extras for the portfolio hub: header line on scroll, the phone contact
// dock, copy-to-clipboard for the email, and keys 1–8 to open a project.
const top = document.querySelector('.top');
const dock = document.querySelector('.dock');
const contact = document.querySelector('#contact');

addEventListener(
  'scroll',
  () => top.classList.toggle('scrolled', scrollY > 8),
  { passive: true },
);

// On phones the dock shows from the services block on (while reading the
// project cards it would compete with their own buttons) and hides again over
// the contact block, where the same buttons are already on screen.
const services = document.querySelector('#services');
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
