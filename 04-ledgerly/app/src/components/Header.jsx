import { useEffect, useRef, useState } from 'react';

const LINKS = [
  ['#demo', 'Live demo'],
  ['#flow', 'Money flow'],
  ['#calc', 'Fees'],
  ['#pricing', 'Pricing'],
  ['#questions', 'Questions'],
];

export default function Header() {
  const [active, setActive] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const btnRef = useRef(null);

  useEffect(() => {
    const on = () => setScrolled(scrollY > 8);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);

  // Highlight the section that is under the middle of the screen.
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

  // The phone menu: Escape closes it, the page under it stops scrolling, a wide screen closes it.
  useEffect(() => {
    if (!open) return;
    const key = e => { if (e.key === 'Escape') { setOpen(false); btnRef.current?.focus(); } };
    const mq = matchMedia('(min-width: 1021px)');
    const wide = () => mq.matches && setOpen(false);
    document.documentElement.style.overflow = 'hidden';
    addEventListener('keydown', key);
    mq.addEventListener('change', wide);
    return () => {
      document.documentElement.style.overflow = '';
      removeEventListener('keydown', key);
      mq.removeEventListener('change', wide);
    };
  }, [open]);

  return (
    <>
    <header className={`masthead${scrolled || open ? ' is-scrolled' : ''}`}>
      <div className="wrap masthead__row">
        <a className="wordmark" href="#top" aria-label="Ledgerly, back to top" onClick={() => setOpen(false)}>
          <span className="mark" aria-hidden="true">L</span>Ledgerly
        </a>
        <nav className="masthead__nav" aria-label="Sections">
          <ul>
            {LINKS.map(([href, label]) => (
              <li key={href}>
                <a href={href} aria-current={active === href.slice(1) ? 'true' : undefined}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <a className="btn btn--primary btn--small masthead__cta" href="#signup">Open an account</a>
        <button ref={btnRef} type="button" className="menu-btn" aria-expanded={open} aria-controls="sheet" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(o => !o)}>
          <i aria-hidden="true" />
        </button>
      </div>
    </header>
      <nav className="sheet" id="sheet" hidden={!open} aria-label="Sections">
        {LINKS.map(([href, label], i) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>{label}<span>{String(i + 1).padStart(2, '0')}</span></a>
        ))}
        <a className="btn btn--primary btn--big" href="#signup" onClick={() => setOpen(false)}>Open a free account</a>
      </nav>
    </>
  );
}
