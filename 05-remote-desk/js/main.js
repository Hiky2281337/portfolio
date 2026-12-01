import * as d3 from 'd3';
import { LAYOUTS } from './layouts.js';
import { createDotChart } from './chart.js';
import { mountExplorer } from './explorer.js';
import { mountInline } from './inline.js';

// Must match the phone-portrait media query in story.css.
const phoneMQ = matchMedia('(max-width: 759px) and (orientation: portrait), (max-width: 520px)');
const isPhone = () => phoneMQ.matches;

const tip = document.getElementById('tip');

async function loadData() {
  const raw = await (await fetch('data/ads.json')).json();
  const ads = raw.ads.map(row => Object.fromEntries(raw.fields.map((f, i) => [f, row[i]])));
  return { ...raw, ads };
}

export function showTip(data, id, at) {
  if (id === null || !at) { tip.hidden = true; return; }
  const a = data.ads[id];
  tip.innerHTML = `
    <strong>${escapeHtml(a.title)}</strong>
    <span>${data.categories[a.category]} · ${data.boards[a.board]}</span>
    <span>${a.remote ? 'Remote' : 'Office or hybrid'} · ${data.levels[a.level]}</span>
    <span>${a.salary ? `$${d3.format(',')(a.salary)} a month` : 'Pay not listed'}</span>`;
  tip.hidden = false;
  const r = tip.getBoundingClientRect();
  let x = at.x + 14, y = at.y - r.height - 12;
  if (x + r.width > innerWidth - 8) x = at.x - r.width - 14;
  if (y < 8) y = at.y + 16;
  tip.style.transform = `translate(${Math.max(8, x)}px, ${y}px)`;
}

function escapeHtml(s) {
  return s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

function mountStory(data) {
  const svg = document.getElementById('chart');
  const steps = [...document.querySelectorAll('.step')];
  const chart = createDotChart(svg, data, { onHover: (id, at) => showTip(data, id, at) });
  const desc = document.getElementById('figure-desc');
  const stepNo = document.getElementById('step-no');
  const numbers = document.getElementById('numbers');
  const numbersBtn = document.getElementById('numbers-btn');
  document.getElementById('step-total').textContent = steps.length;

  // active: the step the reader is on. shown: the step drawn in the pinned chart (wide screens only).
  let active = -1, shown = -1;
  const layoutFor = k => LAYOUTS[steps[k].dataset.layout](data, chart.box);

  function render(k, animate) {
    const layout = layoutFor(k);
    chart.draw(layout, animate);
    desc.textContent = layout.caption;
    stepNo.textContent = k + 1;
    numbers.innerHTML = `<table><caption>${layout.caption}</caption><tbody>${layout.table.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>`;
  }

  function setActive(k, animate = true) {
    active = k;
    if (isPhone() || k === shown) return;
    shown = k;
    steps.forEach((s, i) => s.classList.toggle('is-active', i === k));
    tip.hidden = true;
    render(k, animate);
  }

  // The step whose top has crossed the trigger line is the current one.
  function pickStep(animate = true) {
    const line = innerHeight * (isPhone() ? 0.5 : 0.55);
    let k = 0;
    steps.forEach((s, i) => { if (s.getBoundingClientRect().top < line) k = i; });
    setActive(k, animate);
  }
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; pickStep(); });
  }, { passive: true });

  let lastW = 0, lastH = 0;
  const ro = new ResizeObserver(() => {
    const b = chart.size();
    if (b.w === lastW && Math.abs(b.h - lastH) < 2) return;
    lastW = b.w; lastH = b.h;
    if (shown >= 0 && !isPhone()) render(shown, false);
  });
  ro.observe(svg);

  // Rotating a phone reflows the whole page; bring the reader back to the step they were on.
  let lastVW = innerWidth, anchorTimer;
  addEventListener('resize', () => {
    if (innerWidth === lastVW) return;   // address-bar height changes only
    lastVW = innerWidth;
    const k = active;
    const story = document.querySelector('.story').getBoundingClientRect();
    if (k < 0 || story.bottom < 0 || story.top > innerHeight) return;
    clearTimeout(anchorTimer);
    anchorTimer = setTimeout(() => {
      const top = steps[k].getBoundingClientRect().top + scrollY - innerHeight * (isPhone() ? 0.08 : 0.3);
      scrollTo({ top: Math.max(0, top), behavior: 'auto' });
    }, 120);
  });

  numbersBtn.addEventListener('click', () => {
    const open = numbers.hidden;
    numbers.hidden = !open;
    numbersBtn.setAttribute('aria-expanded', String(open));
    numbersBtn.textContent = open ? 'Hide numbers' : 'Show numbers';
  });

  // Switching between the pinned chart and the phone article (rotation) redraws the pinned one.
  phoneMQ.addEventListener('change', () => {
    shown = -1;
    if (!isPhone()) requestAnimationFrame(() => { chart.size(); pickStep(false); });
  });

  chart.size();
  lastW = chart.box.w; lastH = chart.box.h;
  pickStep(false);
  mountInline(data, steps, { showTip, isPhone });
}

(async function start() {
  const fonts = document.fonts.load('600 100px Newsreader').catch(() => null);
  const [data] = await Promise.all([loadData(), fonts]);
  document.documentElement.classList.add('is-ready');
  mountStory(data);
  mountExplorer(data, { showTip });
  addEventListener('scroll', () => { tip.hidden = true; }, { passive: true });
})().catch(err => {
  console.error(err);
  document.getElementById('figure-desc').textContent = 'The chart could not load. The numbers are in data/ads.json.';
});
