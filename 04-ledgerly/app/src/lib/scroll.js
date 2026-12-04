// Smooth scrolling: Lenis driven by the GSAP ticker so ScrollTrigger scrubs stay in step.
// Off under reduced motion; phones keep their own native scrolling (Lenis leaves touch alone).
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);

let lenis = null;
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const headH = () => document.querySelector('.masthead')?.offsetHeight || 64;

export function startScroll() {
  if (lenis || reduced()) return () => {};
  lenis = new Lenis({ autoRaf: false, lerp: 0.12, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = t => lenis.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  // In-page links glide through Lenis and stop under the header.
  const onClick = e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    const id = a.getAttribute('href');
    const el = id === '#top' ? document.body : document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    goTo(el);
    history.replaceState(null, '', id);
    if (id !== '#top' && id !== '#main') el.setAttribute('tabindex', '-1'), el.focus({ preventScroll: true });
  };
  document.addEventListener('click', onClick);
  return () => {
    document.removeEventListener('click', onClick);
    gsap.ticker.remove(tick);
    lenis.destroy();
    lenis = null;
  };
}

export function goTo(el, { onDone } = {}) {
  if (typeof el === 'string') el = document.querySelector(el);
  if (!el) return;
  const offset = el === document.body ? 0 : -headH() - 8;
  // Lenis already honours the page's scroll-padding-top (header + 16px), so it needs no offset.
  if (lenis) lenis.scrollTo(el === document.body ? 0 : el, { duration: 1.1, onComplete: onDone });
  else {
    const top = el === document.body ? 0 : el.getBoundingClientRect().top + scrollY + offset;
    scrollTo({ top, behavior: reduced() ? 'auto' : 'smooth' });
    if (onDone) setTimeout(onDone, reduced() ? 0 : 600);
  }
}
