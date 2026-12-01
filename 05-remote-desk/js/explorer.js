// "Find the ads that would take you": filters on the left, all 732 ads on the right.
import * as d3 from 'd3';
import { createDotChart } from './chart.js';
import { blocks } from './layouts.js';

const fmt = d3.format(',');
const pct = d3.format('.0%');

export function mountExplorer(data, { showTip }) {
  const form = document.getElementById('filters');
  const out = document.getElementById('explore-out');
  const list = document.getElementById('explore-list');
  const svg = document.getElementById('explore-chart');
  const catSelect = form.elements.category;

  data.categories.forEach((c, i) => catSelect.add(new Option(c, String(i))));

  const chart = createDotChart(svg, data, { onHover: (id, at) => showTip(data, id, at) });
  const order = d3.range(data.ads.length).sort((a, b) => data.ads[a].category - data.ads[b].category || a - b);

  const read = () => ({
    category: catSelect.value,
    english: +form.elements.english.value,
    experience: +form.elements.experience.value,
    remote: form.elements.remote.checked,
    german: form.elements.german.checked,
  });

  // English: an ad that asks for English without a level is read as wanting at least A2–B1.
  const fits = (a, f) =>
    (f.category === 'all' || a.category === +f.category) &&
    (!f.remote || a.remote) &&
    (f.german || !a.german) &&
    (a.english === 0 || f.english >= Math.max(2, a.english)) &&
    (a.experience == null || a.experience <= f.experience || (f.experience === 5 && a.experience >= 5));

  const groups = data.categories.map((_, c) => order.filter(i => data.ads[i].category === c));
  const SHORT = { 'Engineering & defence tech': 'Engineering', 'Software development': 'Development', 'Marketing & content': 'Marketing', 'Product & projects': 'Product & projects' };

  // Same blocks as the story, one per field, so the reader can see where the matches are.
  function layout(match) {
    const cols = chart.box.w < 560 ? 3 : 5;
    const sorted = groups.map(g => g.slice().sort((a, b) => match.has(b) - match.has(a) || a - b));
    return blocks(data, chart.box, sorted, data.categories.map(c => SHORT[c] || c),
      (a, id) => (match.has(id) ? 'blue' : 'dim'),
      g => `${g.filter(i => match.has(i)).length} of ${g.length}`, cols);
  }

  let match = new Set();
  function update(animate = true) {
    const f = read();
    match = new Set(d3.range(data.ads.length).filter(i => fits(data.ads[i], f)));
    chart.draw(layout(match), animate);

    const ids = [...match], n = ids.length;
    const paid = ids.filter(i => data.ads[i].salary);
    const med = d3.median(paid, i => data.ads[i].salary);
    const topFields = d3.rollups(ids, v => v.length, i => data.ads[i].category).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const remoteShare = n ? ids.filter(i => data.ads[i].remote).length / n : 0;
    const pool = f.category === 'all' ? data.ads.length : groups[+f.category].length;
    const poolName = f.category === 'all' ? '732 ads' : `${pool} ${data.categories[+f.category]} ads`;

    // When nothing matches, name the filter that is doing the excluding.
    let hint = '';
    if (n === 0) {
      const count = g => data.ads.filter(a => fits(a, { ...f, ...g })).length;
      if (f.remote && count({ remote: false })) hint = `None of these are remote. Untick “Remote only” to see ${count({ remote: false })}.`;
      else if (f.english < 4 && count({ english: 4 })) hint = 'They all ask for more English than you set. Try a higher level.';
      else if (f.experience < 5 && count({ experience: 5 })) hint = 'They all ask for more experience than you set.';
      else if (!f.german && count({ german: true })) hint = 'These ads ask for German.';
      else hint = 'Try a different field.';
    }

    out.innerHTML = `
      <p class="big"><b>${fmt(n)}</b> <span>of ${poolName} would consider you (${pct(pool ? n / pool : 0)})</span></p>
      <dl>
        <div><dt>Listed pay, middle value</dt><dd>${paid.length >= 3 ? `$${fmt(Math.round(med))} a month <small>from ${paid.length} ads that list pay</small>` : `Too few ads list pay${paid.length ? ` (${paid.length})` : ''}`}</dd></div>
        ${f.remote ? '' : `<div><dt>Remote</dt><dd>${n ? pct(remoteShare) : '—'}</dd></div>`}
        <div><dt>Most common fields</dt><dd>${topFields.length ? topFields.map(([c, v]) => `${data.categories[c]} <small>${v}</small>`).join('<br>') : '—'}</dd></div>
      </dl>
      ${hint ? `<p class="hint">No ads match. ${hint}</p>` : ''}`;

    // A short reading list: one ad per board in turn, preferring ads that list pay.
    const byBoard = d3.groups(ids.slice().sort((a, b) => (data.ads[b].salary ? 1 : 0) - (data.ads[a].salary ? 1 : 0) || a - b), i => data.ads[i].board).map(([, v]) => v);
    const pick = [];
    for (let round = 0; pick.length < 6 && byBoard.some(v => v.length > round); round++) {
      for (const v of byBoard) if (v[round] !== undefined && pick.length < 6) pick.push(v[round]);
    }
    list.innerHTML = pick.map(i => {
      const a = data.ads[i];
      return `<li><span class="t">${a.title.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])}</span>
        <span class="m">${data.boards[a.board]} · ${data.categories[a.category]} · ${a.salary ? `$${fmt(a.salary)}/mo` : 'pay not listed'}</span></li>`;
    }).join('') || '<li class="none">Nothing to show for these settings.</li>';
  }

  form.addEventListener('change', () => update(true));
  form.addEventListener('submit', e => e.preventDefault());

  let lastW = 0;
  new ResizeObserver(() => {
    const b = chart.size();
    if (b.w === lastW) return;
    lastW = b.w;
    update(false);
  }).observe(svg);
  chart.size();
  lastW = chart.box.w;
  update(false);
}
