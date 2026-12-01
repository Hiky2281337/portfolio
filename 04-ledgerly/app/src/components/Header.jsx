import { useEffect, useRef, useState } from 'react';

const LINKS = [
  ['#demo', 'Live demo'],
  ['#flow', 'How money moves'],
  ['#calc', 'Fees'],
  ['#pricing', 'Pricing'],
  ['#questions', 'Questions'],
];

export default function Header() {
  const [active, setActive] = useState('');
  const navRef = useRef(null);

  // On narrow screens the links are a sideways row: keep the current one in view.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav || nav.scrollWidth <= nav.clientWidth + 1) return;
    const a = nav.querySelector(`a[href="#${active}"]`);
    if (!a) return;
    const left = a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2;
    nav.scrollTo({ left: Math.max(0, left), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [active]);

  // Highlight the section that is currently under the header.
  useEffect(() => {
    const ids = LINKS.map(([href]) => href.slice(1));
    const seen = new Map();
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => seen.set(e.target.id, e.isIntersecting));
      setActive(ids.find(id => seen.get(id)) || '');
    }, { rootMargin: '-45% 0px -50% 0px' });
    ids.forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  return (
    <header className="masthead">
      <div className="masthead__row">
        <a className="wordmark" href="#top" aria-label="Ledgerly, back to top">Ledger<em>ly</em></a>
        <nav className="masthead__nav" ref={navRef} aria-label="Sections">
          <ul>
            {LINKS.map(([href, label]) => (
              <li key={href}>
                <a href={href} aria-current={active === href.slice(1) ? 'true' : undefined}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <a className="btn btn--ink btn--small" href="#signup">Open an account</a>
      </div>
      <div className="readbar" aria-hidden="true" />
    </header>
  );
}
