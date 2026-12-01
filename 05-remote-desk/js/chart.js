// Draws one set of 732 circles and moves them between layouts.
import * as d3 from 'd3';

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createDotChart(svgEl, data, { onHover } = {}) {
  const svg = d3.select(svgEl);
  const gAxis = svg.append('g').attr('class', 'axis');
  const gDots = svg.append('g').attr('class', 'dots');
  const gTicks = svg.append('g').attr('class', 'ticks');
  const gLabels = svg.append('g').attr('class', 'labels');
  let current = null, delaunay = null, box = { w: 0, h: 0 };

  const circles = gDots.selectAll('circle')
    .data(data.ads)
    .join('circle')
    .attr('class', 'dot tone-base')
    .attr('r', 0);

  function size() {
    const r = svgEl.getBoundingClientRect();
    box = { w: Math.max(200, Math.round(r.width)), h: Math.max(160, Math.round(r.height)) };
    svg.attr('viewBox', `0 0 ${box.w} ${box.h}`);
    return box;
  }

  function draw(layout, animate = true) {
    current = layout;
    const dur = animate && !reduceMotion() ? 950 : 0;
    const t = d3.transition().duration(dur).ease(d3.easeCubicInOut);

    circles.each(function (_, i) {
      const d = layout.dots[i], el = d3.select(this);
      if (d) {
        el.attr('class', `dot tone-${d.tone}`)
          .transition(t).delay(dur ? (d.x / box.w) * 220 : 0)
          .attr('cx', d.x).attr('cy', d.y).attr('r', d.r).style('opacity', 1);
        this._pos = [d.x, d.y, d.r];
      } else {
        el.transition(t).style('opacity', 0);
        this._pos = null;
      }
    });

    gLabels.selectAll('g').remove();
    const lab = gLabels.selectAll('g').data(layout.labels || []).join('g')
      .attr('class', d => `lab${d.muted ? ' lab--muted' : ''}${d.size ? ` lab--${d.size}` : ''}`)
      .attr('transform', d => `translate(${d.x},${d.y})`)
      .style('opacity', 0);
    lab.append('text').attr('text-anchor', d => d.anchor).text(d => d.text);
    lab.filter(d => d.sub).append('text').attr('class', 'lab__sub').attr('text-anchor', d => d.anchor).attr('y', 15).text(d => d.sub);
    lab.filter(d => d.sub2).append('text').attr('class', 'lab__sub').attr('text-anchor', d => d.anchor).attr('y', 15).text(d => d.sub2);
    lab.transition().delay(dur * 0.6).duration(dur ? 400 : 0).style('opacity', 1);

    gTicks.selectAll('g').remove();
    const tk = gTicks.selectAll('g').data(layout.ticks || []).join('g').style('opacity', 0);
    tk.append('line').attr('x1', d => d.x).attr('x2', d => d.x).attr('y1', d => d.y1).attr('y2', d => d.y2);
    tk.append('text').attr('x', d => d.x + 6).attr('y', d => d.y1 + 11).text(d => d.text);
    tk.transition().delay(dur * 0.8).duration(dur ? 400 : 0).style('opacity', 1);

    gAxis.selectAll('*').remove();
    if (layout.axis) {
      const ax = gAxis.append('g').attr('transform', `translate(0,${layout.axis.y})`).style('opacity', 0);
      ax.selectAll('text').data(layout.axis.ticks).join('text').attr('x', d => d.x).attr('y', 12).attr('text-anchor', 'middle').text(d => d.text);
      ax.selectAll('line').data(layout.axis.ticks).join('line').attr('x1', d => d.x).attr('x2', d => d.x).attr('y1', -layout.axis.y).attr('y2', -2);
      ax.transition().delay(dur * 0.6).duration(dur ? 400 : 0).style('opacity', 1);
    }

    const pts = [], ids = [];
    layout.dots.forEach((d, i) => { if (d) { pts.push([d.x, d.y]); ids.push(i); } });
    delaunay = { tri: d3.Delaunay.from(pts), ids, pts };
  }

  // Nearest visible dot under the pointer, within a generous hit radius.
  function pick(ev) {
    if (!delaunay || !delaunay.pts.length) return null;
    const [mx, my] = d3.pointer(ev, svgEl);
    const k = delaunay.tri.find(mx, my);
    const [px, py] = delaunay.pts[k];
    const reach = Math.max(12, (current.dots[delaunay.ids[k]]?.r || 3) * 2.5);
    return Math.hypot(px - mx, py - my) <= reach ? delaunay.ids[k] : null;
  }

  let hovered = null;
  const setHover = (id, ev) => {
    if (hovered !== null) circles.filter((_, i) => i === hovered).classed('is-hover', false);
    hovered = id;
    if (id !== null) circles.filter((_, i) => i === id).classed('is-hover', true).raise();
    const p = id !== null ? current.dots[id] : null;
    const rect = svgEl.getBoundingClientRect();
    onHover?.(id, p ? { x: rect.left + p.x * (rect.width / box.w), y: rect.top + p.y * (rect.height / box.h) } : null, ev);
  };
  svg.on('pointermove', ev => { if (ev.pointerType === 'mouse') setHover(pick(ev), ev); })
    .on('pointerleave', ev => { if (ev.pointerType === 'mouse') setHover(null, ev); })
    .on('click', ev => setHover(pick(ev), ev));

  return { size, draw, get box() { return box; }, clearHover: () => setHover(null), circles };
}
