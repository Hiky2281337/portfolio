// A small picture of the dish flies from the Add button to the bag icon,
// then the bag icon bumps. Skipped when the user prefers less motion.
const visible = (el) =>
  el.checkVisibility ? el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : el.getClientRects().length > 0;

export function fly(fromEl, img) {
  const target = [...document.querySelectorAll('[data-bag-target]')].find(visible);
  if (!target) return;
  const bump = () =>
    target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return bump();

  const a = fromEl.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2;
  const dx = b.left + b.width / 2 - x0, dy = b.top + b.height / 2 - y0;
  const dot = document.createElement('div');
  dot.className = 'fly-dot';
  dot.style.cssText = `left:${x0}px;top:${y0}px;background-image:url(media/${img}.webp)`;
  document.body.append(dot);
  const lift = Math.min(120, Math.abs(dy) * 0.5 + 40);
  dot
    .animate(
      [
        { transform: 'translate(-50%,-50%) scale(1)', offset: 0 },
        { transform: `translate(calc(-50% + ${dx * 0.45}px), calc(-50% + ${dy * 0.3 - lift}px)) scale(.8)`, offset: 0.45 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.25)`, offset: 1 },
      ],
      { duration: 620, easing: 'cubic-bezier(.45,0,.55,1)' },
    )
    .finished.then(() => {
      dot.remove();
      bump();
    });
}
