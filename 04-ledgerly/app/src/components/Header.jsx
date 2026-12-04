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
  const [tucked, setTucked] = useState(false);
  const navRef = useRef(null);

  // On phones and tablets the two-row masthead slides away while you read down
  // and comes back as soon as you scroll up.
  useEffect(() => {
    const mq = matchMedia('(max-width: 1020px)');
    let last = scrollY, hold = 0;
    // After a tap on an in-page link the header stays put, so the section lands right under it.
    const onLink = e => { if (e.target.closest('a[href^="#"]')) { hold = Date.now() + 1500; setTucked(false); } };
    const on = () => {
      const y = scrollY, d = y - last;
      if (Date.now() < hold) { last = y; return; }
      if (!mq.matches || y < 160) setTucked(false);
      else if (d > 6) setTucked(true);
      else if (d < -6) setTucked(false);
      if (Math.abs(d) > 6) last = y;
    };
    addEventListener('scroll', on, { passive: true });
    document.addEventListener('click', onLink);
    return () => { removeEventListener('scroll', on); document.removeEventListener('click', onLink); };
  }, []);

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
    <header className={`masthead${tucked ? ' is-tucked' : ''}`} onFocus={() => setTucked(false)}>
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
