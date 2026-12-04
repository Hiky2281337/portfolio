import { useRef, useState } from 'react';

const PEOPLE = [
  { img: 'designer', alt: 'Iryna working on a laptop in an armchair by a bookshelf', pos: '70% 40%', name: 'Iryna, product designer', city: 'Lviv', quote: 'Clients in Berlin get an invoice that looks like it came from a German studio. That alone shortened my payment times.' },
  { img: 'developer', alt: 'Hands typing on a backlit keyboard under a code editor', pos: '50% 70%', name: 'Taras, backend developer', city: 'Kyiv', quote: 'I stopped keeping a spreadsheet of what I owe the tax office. The pot is always right.' },
  { img: 'motion', alt: 'Danylo in headphones working on a laptop in a brick-walled studio', pos: '35% 40%', name: 'Danylo, motion designer', city: 'Dnipro', quote: 'Payouts reach my card the same day, even on the weeks with blackouts and patchy internet.' },
  { img: 'writer', alt: 'Oksana writing notes beside her laptop at a window table', pos: '62% 40%', name: 'Oksana, copywriter', city: 'Odesa', quote: 'The declaration draft took me four minutes. Last year I paid someone for a whole evening of it.' },
];

export default function People() {
  const [paused, setPaused] = useState(false);
  // Phones swipe the strip by hand; a counter and a thin bar show where you are.
  const [at, setAt] = useState(0);
  const stripRef = useRef(null);
  const onStrip = () => {
    const el = stripRef.current, card = el?.querySelector('.person');
    if (!card) return;
    const max = el.scrollWidth - el.clientWidth;
    setAt(max <= 0 ? 0 : el.scrollLeft >= max - 4 ? PEOPLE.length - 1 : Math.round(el.scrollLeft / (card.offsetWidth + 14)));
  };
  const card = (p, hidden) => (
    <li className="person" key={p.img + (hidden ? '-b' : '')} aria-hidden={hidden || undefined}>
      <img src={`media/${p.img}.webp`} alt={hidden ? '' : p.alt} style={{ objectPosition: p.pos }} width="800" height="600" loading="lazy" />
      <blockquote>
        <p>“{p.quote}”</p>
        <footer>{p.name}<span>{p.city}</span></footer>
      </blockquote>
    </li>
  );
  return (
    <section className="people" aria-labelledby="people-h">
      <div className="people__head">
        <h2 id="people-h">Freelancers who moved their euros to Ledgerly</h2>
        <button type="button" className="btn btn--line btn--small" aria-pressed={paused} onClick={() => setPaused(p => !p)}>
          {paused ? 'Play the strip' : 'Pause the strip'}
        </button>
      </div>
      <div className={`marquee${paused ? ' is-paused' : ''}`} ref={stripRef} onScroll={onStrip}>
        <ul className="marquee__track">
          {PEOPLE.map(p => card(p, false))}
          {PEOPLE.map(p => card(p, true))}
        </ul>
      </div>
      <div className="strip-meter" aria-hidden="true">
        <span className="strip-meter__bar"><i style={{ '--at': at, '--n': PEOPLE.length }} /></span>
        <span className="strip-meter__n">{at + 1} / {PEOPLE.length}</span>
      </div>
    </section>
  );
}
