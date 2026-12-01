// Phone portrait: the story reads like an article. Every step gets its own chart
// right under its text, and that chart rebuilds itself from the previous step's
// picture when it scrolls into view. Nothing is pinned to the top of the screen.
import { LAYOUTS } from './layouts.js';
import { createDotChart } from './chart.js';

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function mountInline(data, steps, { showTip, isPhone }) {
  const figs = steps.map((step, k) => {
    const name = step.dataset.layout;
    const fig = document.createElement('figure');
    fig.className = 'inline-fig';
    fig.dataset.layout = name;
    fig.innerHTML = `
      <svg class="chart" role="img"></svg>
      <figcaption class="inline-fig__cap"></figcaption>
      <details class="inline-fig__numbers"><summary>Show the numbers</summary><div></div></details>`;
    step.append(fig);
    return {
      k, fig, name,
      prev: k > 0 ? steps[k - 1].dataset.layout : null,
      svg: fig.querySelector('svg'),
      cap: fig.querySelector('figcaption'),
      table: fig.querySelector('details div'),
      chart: null, played: false, width: 0,
    };
  });

  function fill(f, layout) {
    f.cap.textContent = layout.caption;
    f.svg.setAttribute('aria-label', layout.caption);
    f.table.innerHTML = `<table><tbody>${layout.table.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>`;
  }

  // Build the chart a little before it is needed, showing the previous step's picture.
  function prepare(f) {
    if (f.chart) return;
    f.chart = createDotChart(f.svg, data, { onHover: (id, at) => showTip(data, id, at) });
    const box = f.chart.size();
    f.width = box.w;
    const target = LAYOUTS[f.name](data, box);
    fill(f, target);
    if (f.prev && !reduceMotion()) f.chart.draw(LAYOUTS[f.prev](data, box), false);
    else { f.chart.draw(target, false); f.played = true; }
  }

  function play(f) {
    if (f.played) return;
    f.played = true;
    f.chart.draw(LAYOUTS[f.name](data, f.chart.box), true);
  }

  const near = new IntersectionObserver(entries => {
    if (!isPhone()) return;
    entries.forEach(en => { if (en.isIntersecting) prepare(figs.find(f => f.fig === en.target)); });
  }, { rootMargin: '120% 0px' });

  const seen = new IntersectionObserver(entries => {
    if (!isPhone()) return;
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const f = figs.find(x => x.fig === en.target);
      prepare(f);
      play(f);
    });
  }, { threshold: 0.45 });

  figs.forEach(f => { near.observe(f.fig); seen.observe(f.fig); });

  // A new width (rotation, split screen) redraws the charts that already exist, without animation.
  let lastW = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === lastW || !isPhone()) return;
    lastW = innerWidth;
    figs.forEach(f => {
      if (!f.chart) return;
      const box = f.chart.size();
      if (box.w === f.width) return;
      f.width = box.w;
      const layout = LAYOUTS[f.played ? f.name : (f.prev || f.name)](data, box);
      f.chart.draw(layout, false);
      fill(f, LAYOUTS[f.name](data, box));
    });
  });
}
