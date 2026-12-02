// App state in one reactive object: the current route, the bag, the live order,
// queue times and the open sheet. Bag and order survive a reload.
import { reactive, computed, watch } from 'vue';
import { STALLS, stallById, dishOf } from './data.js';

// The demo clock runs 20 times faster, so a 7-minute queue takes about 21 seconds.
export const SPEED = 20;

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, v) => {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {}
};

/* ---------- routes: #/  #/stall/smash  #/map  #/bag  #/order ---------- */
function parse(hash) {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] === 'stall' && stallById[parts[1]]) return { name: 'stall', id: parts[1] };
  if (['map', 'bag', 'order'].includes(parts[0])) return { name: parts[0] };
  return { name: 'market' };
}
const depth = (r) => (r.name === 'stall' ? 1 : 0);
const TAB_ORDER = ['market', 'map', 'bag', 'order'];

export const state = reactive({
  route: parse(location.hash),
  dir: 'fade',
  bag: read('budka-bag', []),
  order: read('budka-order', null),
  queue: Object.fromEntries(STALLS.map((s) => [s.id, s.queue])),
  now: Date.now(),
  sheet: null, // { stall, dish, from }
  about: false,
  toast: null,
  cat: 'all',
  focus: null, // stall to select when the map opens
  inApp: false, // true once the user has navigated inside the app
});

addEventListener('hashchange', () => {
  const next = parse(location.hash);
  const a = depth(state.route), b = depth(next);
  if (b > a) state.dir = 'push';
  else if (b < a) state.dir = 'pop';
  else {
    const i = TAB_ORDER.indexOf(state.route.name), j = TAB_ORDER.indexOf(next.name);
    state.dir = i >= 0 && j >= 0 && i !== j ? (j > i ? 'left' : 'right') : 'fade';
  }
  state.route = next;
  state.sheet = null;
});

export function go(path) {
  state.inApp = true;
  if (location.hash === path || (path === '#/' && !location.hash)) return;
  location.hash = path;
}

// Back goes through history when the user came from inside the app, so the
// phone's own back gesture and this button agree.
export function back() {
  if (state.inApp && history.length > 1) history.back();
  else location.replace('#/');
}

/* ---------- bag ---------- */
export function unitPrice(stall, dish, opts) {
  const d = dishOf(stall, dish);
  let p = d.price;
  for (const o of d.options || []) {
    const pick = opts[o.id];
    for (const c of o.choices) if (pick === c.id || (Array.isArray(pick) && pick.includes(c.id))) p += c.add;
  }
  return p;
}

export function optionText(stall, dish, opts) {
  const d = dishOf(stall, dish);
  const out = [];
  for (const o of d.options || []) {
    const pick = opts[o.id];
    for (const c of o.choices) if (pick === c.id || (Array.isArray(pick) && pick.includes(c.id))) out.push(c.label.replace(/\s*\(.*\)/, ''));
  }
  return out.join(', ');
}

export function addToBag(stall, dish, opts, qty) {
  const key = `${stall}|${dish}|${JSON.stringify(opts)}`;
  const line = state.bag.find((l) => l.key === key);
  if (line) line.qty += qty;
  else state.bag.push({ key, stall, dish, opts, qty });
}

export function setQty(key, qty) {
  const i = state.bag.findIndex((l) => l.key === key);
  if (i < 0) return;
  if (qty <= 0) state.bag.splice(i, 1);
  else state.bag[i].qty = qty;
}

export const bagCount = computed(() => state.bag.reduce((n, l) => n + l.qty, 0));
export const bagTotal = computed(() => state.bag.reduce((n, l) => n + l.qty * unitPrice(l.stall, l.dish, l.opts), 0));
export const bagByStall = computed(() => {
  const groups = [];
  for (const l of state.bag) {
    let g = groups.find((x) => x.stall === l.stall);
    if (!g) groups.push((g = { stall: l.stall, lines: [] }));
    g.lines.push(l);
  }
  return groups;
});

watch(() => state.bag, (v) => write('budka-bag', v), { deep: true });
watch(() => state.order, (v) => write('budka-order', v), { deep: true });

/* ---------- order ---------- */
export function placeOrder(name, pickup) {
  const letters = 'ABCDEFGHJK';
  const no = letters[Math.floor(Math.random() * letters.length)] + '-' + (10 + Math.floor(Math.random() * 89));
  const delay = pickup === 'asap' ? 0 : pickup === '30' ? 30 : 60;
  state.order = {
    no,
    name,
    placed: Date.now(),
    delay,
    total: bagTotal.value,
    parts: bagByStall.value.map((g) => ({
      stall: g.stall,
      lines: g.lines.map((l) => ({ dish: l.dish, opts: l.opts, qty: l.qty })),
      mins: Math.max(2, state.queue[g.stall]) + delay,
      notified: false,
      collected: false,
    })),
  };
  state.bag.splice(0);
}

// Demo minutes since the order went in.
export const elapsed = computed(() => (state.order ? ((state.now - state.order.placed) / 60000) * SPEED : 0));

export function partStatus(part) {
  if (part.collected) return 'collected';
  const t = elapsed.value;
  if (t < 0.6) return 'received';
  if (t < part.mins) return 'cooking';
  return 'ready';
}

export const readyCount = computed(() => (state.order ? state.order.parts.filter((p) => partStatus(p) === 'ready').length : 0));
export const orderDone = computed(() => !!state.order && state.order.parts.every((p) => p.collected));

export function showToast(t) {
  state.toast = { ...t, id: Date.now() };
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => (state.toast = null), 6000);
}

/* ---------- clock: queues drift, orders get ready ---------- */
setInterval(() => {
  state.now = Date.now();
  if (state.order) {
    for (const p of state.order.parts) {
      if (!p.notified && partStatus(p) === 'ready') {
        p.notified = true;
        const s = stallById[p.stall];
        if (state.route.name !== 'order') showToast({ title: `${s.name}: ready`, text: `Order ${state.order.no} is waiting at stall ${s.no}.`, stall: s.id });
        try {
          navigator.vibrate?.([80, 60, 80]);
        } catch {}
      }
    }
  }
}, 1000);

setInterval(() => {
  for (const s of STALLS) {
    const q = state.queue[s.id] + (Math.random() < 0.5 ? -1 : 1);
    state.queue[s.id] = Math.min(s.queue + 4, Math.max(Math.max(2, s.queue - 3), q));
  }
}, 15000);
