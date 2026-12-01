// Every layout is a pure function: (data, box) -> { dots, labels, ticks, table, caption }.
// dots[i] is { x, y, r, tone } for ad i, or null when the ad sits this step out.
import * as d3 from 'd3';

const TONES = ['base', 'blue', 'orange', 'aqua', 'dim'];
export { TONES };

/** Largest square cell that fits n items into a w × h box. */
function fitCell(n, w, h) {
  let lo = 1, hi = Math.max(w, h);
  for (let k = 0; k < 30; k++) {
    const c = (lo + hi) / 2;
    const cols = Math.max(1, Math.floor(w / c));
    Math.ceil(n / cols) * c <= h ? (lo = c) : (hi = c);
  }
  return lo;
}

/** Row-major grid of `ids` inside a box, centred. */
function pack(ids, x0, y0, w, h, cell) {
  const cols = Math.max(1, Math.floor(w / cell));
  const rows = Math.ceil(ids.length / cols);
  const ox = x0 + (w - Math.min(cols, ids.length) * cell) / 2 + cell / 2;
  const oy = y0 + (h - rows * cell) / 2 + cell / 2;
  return ids.map((id, i) => [id, ox + (i % cols) * cell, oy + Math.floor(i / cols) * cell]);
}

const radius = cell => Math.max(1.4, cell * 0.36);
const empty = n => new Array(n).fill(null);
const fmt = d3.format(',');
const usd = v => '$' + d3.format(',')(Math.round(v));

/* ---------- 0. The number 732 drawn in dots ---------- */
export function number(data, box) {
  const { w, h } = box, n = data.ads.length;
  const cv = document.createElement('canvas');
  const scale = 1;
  cv.width = Math.ceil(w * scale); cv.height = Math.ceil(h * scale);
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  let size = Math.min(h * 0.82, w * 0.52);
  ctx.font = `600 ${size}px Newsreader, Georgia, serif`;
  const tw = ctx.measureText('732').width;
  if (tw > w * 0.92) { size *= (w * 0.92) / tw; ctx.font = `600 ${size}px Newsreader, Georgia, serif`; }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('732', w / 2, h / 2 + size * 0.04);
  const px = ctx.getImageData(0, 0, cv.width, cv.height).data;
  const inside = (x, y) => px[(Math.floor(y) * cv.width + Math.floor(x)) * 4 + 3] > 140;

  // Shrink the sampling step until the glyphs hold at least n points.
  let step = Math.sqrt((w * h * 0.25) / n), pts = [];
  for (let k = 0; k < 40; k++) {
    pts = [];
    for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) if (inside(x, y)) pts.push([x, y]);
    if (pts.length >= n) break;
    step *= 0.93;
  }
  const dots = empty(n), stride = pts.length / n;
  for (let i = 0; i < n; i++) {
    const p = pts[Math.floor(i * stride)] || [w / 2, h / 2];
    dots[i] = { x: p[0], y: p[1], r: radius(step), tone: 'base' };
  }
  return { dots, labels: [], caption: 'The number 732 drawn with 732 dots, one per job ad.', table: [['Job ads collected', fmt(n)], ['Job boards', data.boards.length]] };
}

/* ---------- 1. Plain grid ---------- */
export function grid(data, box) {
  const n = data.ads.length, pad = 8;
  const ids = d3.range(n).sort((a, b) => data.ads[a].category - data.ads[b].category || a - b);
  const cell = fitCell(n, box.w - pad * 2, box.h - pad * 2);
  const dots = empty(n);
  for (const [id, x, y] of pack(ids, pad, pad, box.w - pad * 2, box.h - pad * 2, cell)) dots[id] = { x, y, r: radius(cell), tone: 'base' };
  return { dots, labels: [], caption: 'All 732 job ads as a grid of dots.', table: [['Job ads', fmt(n)]] };
}

/* ---------- Vertical dot columns ---------- */
function columns(data, box, groups, names, toneOf, countText) {
  const n = data.ads.length, axisH = 40, topH = 24, gap = Math.max(8, box.w * 0.02);
  const colW = (box.w - gap * (groups.length - 1)) / groups.length;
  const maxN = d3.max(groups, g => g.length);
  let best = { cell: 0, k: 1 };
  for (let k = 1; k <= 20; k++) {
    const cell = Math.min(colW / k, (box.h - axisH - topH) / Math.ceil(maxN / k));
    if (cell > best.cell) best = { cell, k };
  }
  const { cell, k } = best;
  const dots = empty(n), labels = [], base = box.h - axisH;
  groups.forEach((g, b) => {
    const cx = b * (colW + gap) + colW / 2, x0 = cx - (k * cell) / 2;
    g.forEach((id, i) => {
      dots[id] = { x: x0 + (i % k) * cell + cell / 2, y: base - Math.floor(i / k) * cell - cell / 2, r: radius(cell), tone: toneOf(data.ads[id]) };
    });
    labels.push({ x: cx, y: base - Math.ceil(g.length / k) * cell - 9, text: countText(g), anchor: 'middle', muted: true });
    labels.push({ x: cx, y: base + 20, text: names[b], anchor: 'middle', size: colW < 90 ? 'sm' : '' });
  });
  return { dots, labels };
}

/* ---------- 2–3. Ads per board ---------- */
const byBoard = (data, first) => data.boards.map((_, b) =>
  d3.range(data.ads.length).filter(i => data.ads[i].board === b).sort((a, c) => first(data.ads[c]) - first(data.ads[a]) || a - c));

export function boards(data, box) {
  const groups = byBoard(data, a => a.remote);
  const out = box.w >= 560
    ? columns(data, box, groups, data.boards, () => 'base', g => fmt(g.length))
    : bars(data, box, groups, data.boards, () => 'base', g => fmt(g.length));
  out.caption = 'Job ads grouped by the board they came from.';
  out.table = groups.map((g, k) => [data.boards[k], fmt(g.length)]);
  return out;
}

export function remote(data, box) {
  const groups = byBoard(data, a => a.remote);
  const count = g => `${fmt(g.filter(i => data.ads[i].remote).length)} of ${fmt(g.length)}`;
  const tone = a => (a.remote ? 'blue' : 'dim');
  const out = box.w >= 560 ? columns(data, box, groups, data.boards, tone, count) : bars(data, box, groups, data.boards, tone, count);
  out.caption = 'Job ads by board; remote ads highlighted in blue.';
  out.table = groups.map((g, k) => [data.boards[k], `${g.filter(i => data.ads[i].remote).length} of ${g.length} remote`]);
  return out;
}

/* ---------- Horizontal dot bars ---------- */
function bars(data, box, groups, names, toneOf, countText) {
  const n = data.ads.length;
  const narrow = box.w < 560;
  const labelW = narrow ? 0 : Math.min(196, box.w * 0.3);
  const labelH = narrow ? 14 : 0;
  const valueW = narrow ? 0 : 96;
  const band = box.h / groups.length;
  const maxN = d3.max(groups, g => g.length);
  // Pick how many dot rows each bar gets so the dots come out as large as possible.
  let best = { cell: 0, m: 1 };
  for (let m = 1; m <= 12; m++) {
    const cell = Math.min((box.w - labelW - valueW) / Math.ceil(maxN / m), (band - labelH - 4) / m);
    if (cell > best.cell) best = { cell, m };
  }
  const { cell, m } = best;
  const dots = empty(n), labels = [];
  groups.forEach((g, k) => {
    const y0 = k * band + labelH + (band - labelH - m * cell) / 2;
    g.forEach((id, i) => {
      dots[id] = { x: labelW + Math.floor(i / m) * cell + cell / 2, y: y0 + (i % m) * cell + cell / 2, r: radius(cell), tone: toneOf(data.ads[id]) };
    });
    const endX = labelW + Math.ceil(g.length / m) * cell;
    if (narrow) {
      labels.push({ x: 0, y: k * band + 11, text: `${names[k]} · ${countText(g)}`, anchor: 'start', size: 'sm' });
    } else {
      labels.push({ x: labelW - 12, y: y0 + (m * cell) / 2 + 4, text: names[k], anchor: 'end' });
      labels.push({ x: endX + 8, y: y0 + (m * cell) / 2 + 4, text: countText(g), anchor: 'start', muted: true });
    }
  });
  return { dots, labels };
}

const SHORT = { 'Marketing & content': 'Marketing', 'Sales & lead gen': 'Sales', 'Software development': 'Development', 'Customer support': 'Support', 'HR & recruiting': 'HR', 'Engineering & defence tech': 'Engineering', 'Product & projects': 'Product', 'Assistants & admin': 'Assistants', 'Teaching & other': 'Teaching, other' };

/* ---------- Small waffle blocks (narrow screens, many groups) ---------- */
export function blocks(data, box, groups, names, toneOf, countText, cols = 3) {
  const n = data.ads.length, gapX = 12, gapY = 8, labelH = 26;
  const rows = Math.ceil(groups.length / cols);
  const bw = (box.w - gapX * (cols - 1)) / cols, bh = (box.h - gapY * (rows - 1)) / rows;
  const maxN = d3.max(groups, g => g.length);
  // Same dots-per-row in every block, so block height reads as the count.
  let best = { cell: 0, k: 1 };
  for (let k = 4; k <= 24; k++) {
    const cell = Math.min(bw / k, (bh - labelH) / Math.ceil(maxN / k));
    if (cell > best.cell) best = { cell, k };
  }
  const { cell, k } = best;
  const dots = empty(n), labels = [];
  groups.forEach((g, b) => {
    const x0 = (b % cols) * (bw + gapX), y0 = Math.floor(b / cols) * (bh + gapY);
    g.forEach((id, i) => {
      dots[id] = { x: x0 + (i % k) * cell + cell / 2, y: y0 + labelH + Math.floor(i / k) * cell + cell / 2, r: radius(cell), tone: toneOf(data.ads[id], id) };
    });
    labels.push({ x: x0, y: y0 + 10, text: SHORT[names[b]] || names[b], anchor: 'start', size: 'xs' });
    labels.push({ x: x0, y: y0 + 22, text: countText(g), anchor: 'start', size: 'xs', muted: true });
  });
  return { dots, labels };
}

const byCategory = (data, first) => data.categories.map((_, c) =>
  d3.range(data.ads.length).filter(i => data.ads[i].category === c).sort((a, b) => first(data.ads[b]) - first(data.ads[a]) || a - b));

export function categories(data, box) {
  const groups = byCategory(data, a => a.level === 0);
  const draw = box.w < 560 ? blocks : bars;
  const out = draw(data, box, groups, data.categories, () => 'base', g => fmt(g.length));
  out.caption = 'Job ads by field, one row of dots per field.';
  out.table = groups.map((g, k) => [data.categories[k], fmt(g.length)]);
  return out;
}

export function entry(data, box) {
  const groups = byCategory(data, a => a.level === 0);
  const draw = box.w < 560 ? blocks : bars;
  const out = draw(data, box, groups, data.categories, a => (a.level === 0 ? 'orange' : 'dim'),
    g => { const e = g.filter(i => data.ads[i].level === 0).length; return e ? `${e} of ${g.length}` : `0 of ${g.length}`; });
  out.caption = 'Job ads by field; entry-level ads highlighted in orange.';
  out.table = groups.map((g, k) => [data.categories[k], `${g.filter(i => data.ads[i].level === 0).length} entry-level of ${g.length}`]);
  return out;
}

export function english(data, box) {
  const order = [0, 1, 2, 3, 4];
  const groups = order.map(e => d3.range(data.ads.length).filter(i => data.ads[i].english === e).sort((a, b) => data.ads[b].german - data.ads[a].german || a - b));
  const names = ['English not mentioned', 'English, no level given', 'A2–B1', 'B2', 'C1–C2'];
  const out = bars(data, box, groups, names, a => (a.german ? 'aqua' : a.english ? 'base' : 'dim'),
    g => { const de = g.filter(i => data.ads[i].german).length; return de ? `${fmt(g.length)} · ${de} German` : fmt(g.length); });
  out.caption = 'Job ads by the English level they ask for; ads that also need German highlighted in green.';
  out.table = groups.map((g, k) => [names[k], `${g.length} (${g.filter(i => data.ads[i].german).length} also need German)`]);
  return out;
}

/* ---------- Pay listed vs not ---------- */
export function paylisted(data, box) {
  const n = data.ads.length, pad = 8;
  const ids = d3.range(n).sort((a, b) => (data.ads[b].salary ? 1 : 0) - (data.ads[a].salary ? 1 : 0) || a - b);
  const cell = fitCell(n, box.w - pad * 2, box.h - pad * 2);
  const dots = empty(n);
  for (const [id, x, y] of pack(ids, pad, pad, box.w - pad * 2, box.h - pad * 2, cell)) {
    dots[id] = { x, y, r: radius(cell), tone: data.ads[id].salary ? 'blue' : 'dim' };
  }
  const listed = ids.filter(i => data.ads[i].salary).length;
  return { dots, labels: [], caption: 'All ads; the 153 that list a salary highlighted in blue.', table: [['List a salary', fmt(listed)], ['No salary given', fmt(n - listed)]] };
}

/* ---------- Salary beeswarm by field ---------- */
const swarmCache = new Map();
export function salary(data, box) {
  const n = data.ads.length;
  const paid = d3.range(n).filter(i => data.ads[i].salary);
  const counts = d3.rollup(paid, v => v.length, i => data.ads[i].category);
  const minRow = box.w < 560 ? 10 : 6;
  const rowsOf = [...counts].filter(([, c]) => c >= minRow).map(([k]) => k);
  const rowKey = i => (rowsOf.includes(data.ads[i].category) ? data.ads[i].category : -1);
  const rows = d3.groups(paid, rowKey)
    .map(([k, ids]) => ({ k, ids, name: k === -1 ? 'Smaller fields, combined' : data.categories[k], med: d3.median(ids, i => data.ads[i].salary) }))
    .sort((a, b) => (a.k === -1) - (b.k === -1) || a.med - b.med);

  const narrow = box.w < 560;
  const labelW = narrow ? 0 : Math.min(196, box.w * 0.3), axisH = 26, labelH = narrow ? 15 : 0;
  const x = d3.scaleLog().domain([300, 13000]).range([labelW + 10, box.w - 12]).clamp(true);
  const band = (box.h - axisH) / rows.length;
  const r = Math.max(2.2, Math.min(5.5, band / (box.w < 560 ? 9 : 7)));

  const key = `${box.w}x${box.h}`;
  let placed = swarmCache.get(key);
  if (!placed) {
    placed = new Map();
    rows.forEach((row, k) => {
      const cy = k * band + labelH + (band - labelH) / 2;
      const nodes = row.ids.map(id => ({ id, x: x(data.ads[id].salary), y: cy, tx: x(data.ads[id].salary) }));
      const sim = d3.forceSimulation(nodes)
        .force('x', d3.forceX(d => d.tx).strength(1))
        .force('y', d3.forceY(cy).strength(0.08))
        .force('c', d3.forceCollide(r + 0.9)).stop();
      for (let t = 0; t < 140; t++) sim.tick();
      const lim = (band - labelH) / 2 - r;
      nodes.forEach(d => placed.set(d.id, [d.x, Math.max(cy - lim, Math.min(cy + lim, d.y))]));
    });
    swarmCache.set(key, placed);
  }
  const dots = empty(n), labels = [], ticks = [];
  for (const [id, [px, py]] of placed) dots[id] = { x: px, y: py, r, tone: 'blue' };
  rows.forEach((row, k) => {
    const cy = k * band + labelH + (band - labelH) / 2;
    if (narrow) labels.push({ x: 0, y: k * band + 11, text: `${row.name} · ${row.ids.length} ads · median ${usd(row.med)}`, anchor: 'start', size: 'sm' });
    else labels.push({ x: labelW - 12, y: cy + 4, text: row.name, anchor: 'end', sub2: `${row.ids.length} ads` });
    ticks.push({ x: x(row.med), y1: cy - (band - labelH) / 2 + 2, y2: cy + (band - labelH) / 2 - 2, text: narrow ? '' : usd(row.med) });
  });
  const axis = { y: box.h - axisH + 6, ticks: [500, 1000, 2000, 5000, 10000].map(v => ({ x: x(v), text: v >= 1000 ? `$${v / 1000}k` : `$${v}` })) };
  return {
    dots, labels, ticks, axis,
    caption: 'Listed monthly salary in US dollars, one dot per ad, grouped by field, with a median tick per row.',
    table: rows.map(r0 => [r0.name, `median ${usd(r0.med)} from ${r0.ids.length} ads`]),
  };
}

/* ---------- Experience histogram ---------- */
export function experience(data, box) {
  const bins = [0, 1, 2, 3, 4, 5, 6];
  const binOf = e => (e == null ? null : Math.min(6, e));
  const groups = bins.map(b => d3.range(data.ads.length).filter(i => binOf(data.ads[i].experience) === b));
  const names = bins.map(b => (b === 6 ? '6+ yrs' : `${b} yr${b === 1 ? '' : 's'}`));
  const out = columns(data, box, groups, names, a => (a.experience >= 1 && a.experience <= 3 ? 'blue' : 'base'), g => fmt(g.length));
  out.caption = 'Ads that state years of experience, stacked by the number of years; one to three years highlighted.';
  out.table = groups.map((g, b) => [b === 6 ? '6 years or more' : `${bins[b]} year${bins[b] === 1 ? '' : 's'}`, fmt(g.length)]);
  return out;
}

export const LAYOUTS = { number, grid, boards, remote, categories, entry, english, paylisted, salary, experience };
