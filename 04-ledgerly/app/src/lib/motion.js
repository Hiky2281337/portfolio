// Motion for the ledger page: GSAP reveals that play once, Lenis smooth scrolling on desktop only.
// Everything is transform / opacity / clip-path, so phones stay at full frame rate.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger, SplitText);

let lenis = null;
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fineMouse = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

// Lenis only for a mouse or trackpad; touch keeps the phone's own scrolling.
export function startScroll() {
  if (lenis || reduced() || !fineMouse()) return () => {};
  lenis = new Lenis({ autoRaf: false, lerp: 0.11 });
  document.documentElement.classList.add('has-lenis');
  lenis.on('scroll', ScrollTrigger.update);
  const tick = t => lenis.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  const onClick = e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    const id = a.getAttribute('href');
    const el = id === '#top' ? document.body : document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    goTo(el);
    history.replaceState(null, '', id);
  };
  document.addEventListener('click', onClick);
  return () => {
    document.removeEventListener('click', onClick);
    gsap.ticker.remove(tick);
    lenis.destroy();
    lenis = null;
    document.documentElement.classList.remove('has-lenis');
  };
}

// Lands a section just under the sticky header (the page's scroll-padding-top).
export function goTo(el) {
  if (typeof el === 'string') el = document.querySelector(el);
  if (!el) return;
  if (lenis) {
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const top = el === document.body ? 0 : Math.max(0, el.getBoundingClientRect().top + window.scrollY - pad);
    lenis.scrollTo(top, { duration: 1.1 });
  }
  else if (el === document.body) scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
  else el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
}

const once = (trigger, start = 'top 85%') => ({ trigger, start, once: true });

// Called once from App, inside useGSAP so every tween is cleaned up with the page.
export function pageMotion() {
  const splits = [];
  const split = (target, vars) => { const s = SplitText.create(target, vars); splits.push(s); return s; };
  const stopScroll = startScroll();

  /* Hero: lines rise out of their own masks, then the highlighter sweeps "one ledger". */
  gsap.from('.kicker', { y: 12, autoAlpha: 0, duration: 0.6, ease: 'power2.out' });
  split('.hero h1', {
    type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true,
    onSplit: s => gsap.timeline({ delay: 0.08 })
      .from(s.lines, { yPercent: 108, duration: 0.95, stagger: 0.09, ease: 'power4.out' })
      .fromTo(s.lines[0].closest('h1').querySelectorAll('.hl'), { backgroundSize: '0% 62%' }, { backgroundSize: '100% 62%', duration: 0.75, ease: 'power2.inOut' }, '-=0.35'),
  });
  gsap.from('.lede, .hero__actions, .hero__facts', { y: 18, autoAlpha: 0, duration: 0.8, stagger: 0.08, delay: 0.35, ease: 'power3.out' });
  gsap.from('.hero__demo', { y: 32, autoAlpha: 0, duration: 1, delay: 0.25, ease: 'power3.out' });
  // the two invoices under the demo fan out once it lands
  gsap.fromTo('.app', { '--fan': 0 }, { '--fan': 1, duration: 0.9, delay: 0.75, ease: 'back.out(1.7)' });

  /* Section headings: the same line rise, once, as each one comes into view. */
  gsap.utils.toArray('main > section:not(.hero) h2').forEach(h => {
    split(h, {
      type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true,
      onSplit: s => gsap.from(s.lines, { yPercent: 108, duration: 0.9, stagger: 0.08, ease: 'power4.out', scrollTrigger: once(h, 'top 88%') }),
    });
  });
  gsap.utils.toArray('.flow__intro p, .calc__copy p, .calc__copy img, .qa__grid').forEach(el =>
    gsap.from(el, { y: 20, autoAlpha: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: once(el, 'top 90%') }));

  /* The book: each entry is written left to right as it reaches the reader. */
  ScrollTrigger.batch('.book__row:not(.book__row--head)', {
    start: 'top 92%', once: true,
    onEnter: rows => gsap.fromTo(rows, { clipPath: 'inset(0% 100% 0% 0%)', autoAlpha: 0.3 },
      { clipPath: 'inset(0% 0% 0% 0%)', autoAlpha: 1, duration: 0.8, stagger: 0.14, ease: 'power2.out', clearProps: 'clipPath' }),
  });
  gsap.set('.book__row:not(.book__row--head)', { clipPath: 'inset(0% 100% 0% 0%)', autoAlpha: 0.3 });
  // then the total gets circled in red ink
  const ring = document.querySelector('.ink-ring path');
  if (ring) {
    const len = ring.getTotalLength();
    gsap.fromTo(ring, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.1, delay: 0.35, ease: 'power2.inOut', scrollTrigger: once('.book__row--total', 'top 85%') });
  }

  /* The receipt prints out of the till, then its lines are filled in. */
  gsap.from('.receipt', { clipPath: 'inset(0% 0% 100% 0%)', y: -16, duration: 1.1, ease: 'power2.out', clearProps: 'clipPath', scrollTrigger: once('.receipt', 'top 82%') });
  gsap.from('.receipt__lines li, .receipt__total', { x: -10, autoAlpha: 0, duration: 0.5, stagger: 0.07, delay: 0.55, ease: 'power2.out', scrollTrigger: once('.receipt', 'top 82%') });

  /* Cards and rows settle in. */
  // .person has a CSS transform transition for hover; switch it off while GSAP moves the cards in
  gsap.set('.person', { transition: 'none' });
  gsap.from('.person', { y: 28, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,transition', scrollTrigger: once('.marquee', 'top 88%') });
  gsap.from('.plan-cards, .table-scroll', { y: 28, autoAlpha: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: once('.pricing__head', 'top 70%') });
  gsap.from('.signup__card', { y: 40, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: once('.signup', 'top 70%') });

  /* Desktop only: the balcony photo settles as you reach it. */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1001px)', () => {
    gsap.fromTo('.signup__photo', { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.signup', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  });

  /* The giant wordmark in the footer types itself in. */
  split('.colophon__mark', {
    type: 'chars', autoSplit: true,
    onSplit: s => gsap.from(s.chars, { yPercent: 70, autoAlpha: 0, duration: 0.8, stagger: 0.05, ease: 'power3.out', scrollTrigger: once('.colophon', 'top 85%') }),
  });

  return () => { mm.revert(); stopScroll(); splits.forEach(s => s.revert()); };
}
