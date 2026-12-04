import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import Grainient from './bits/Grainient.jsx';
import { reduced } from '../lib/scroll.js';

gsap.registerPlugin(useGSAP);

// Three sets of the product's own screens, crossfading every 2.8 s: an invoice going out,
// the payment splitting, the quarter's declaration. Nothing moves inside a set.
const SETS = [
  {
    photo: { src: 'media/designer.webp', pos: '62% 40%' },
    pieces: (
      <>
        <div className="pc pc-invoice" style={{ left: '5%', top: '7%', width: '54%' }}>
          <div className="pc-row"><span className="num">LG-0007</span><span className="pc-chip">Sent</span></div>
          <p className="pc-to"><small>Bill to</small>Studio Nord GmbH, Germany</p>
          <p className="pc-line"><span>Checkout redesign</span><b className="num">€1,200.00</b></p>
          <p className="pc-vat">VAT 0% · reverse charge, Art. 196</p>
        </div>
        <div className="pc pc-toast" style={{ left: '42%', top: '70%', width: '52%' }}>
          <i className="pc-dot" />
          <span><b>SEPA transfer received</b><small>Studio Nord GmbH · <span className="num">€1,200.00</span></small></span>
        </div>
      </>
    ),
  },
  {
    photo: { src: 'media/writer.webp', pos: '55% 45%' },
    pieces: (
      <>
        <div className="pc pc-split" style={{ left: '5%', top: '8%', width: '60%' }}>
          <p className="label">€1,200 split in 0.4 s</p>
          <div className="pc-bar"><i style={{ width: '95%' }} /><i style={{ width: '5%' }} /></div>
          <div className="pc-row"><span>Your balance</span><b className="num">€1,140.00</b></div>
          <div className="pc-row"><span>Tax pot, 5%</span><b className="num">€60.00</b></div>
        </div>
        <div className="pc pc-payout" style={{ left: '48%', top: '66%', width: '46%' }}>
          <p className="label">Payout to UAH card</p>
          <p className="pc-big num">₴24,050</p>
          <small>€500 at interbank + 0.4% · today</small>
        </div>
      </>
    ),
  },
  {
    photo: { src: 'media/developer.webp', pos: '50% 62%' },
    pieces: (
      <>
        <div className="pc pc-decl" style={{ left: '5%', top: '8%', width: '56%' }}>
          <p className="label">Single tax · Q1</p>
          <p className="pc-big num">€60.00</p>
          <div className="pc-row"><span>Declaration draft</span><span className="pc-chip">Ready</span></div>
          <div className="pc-row"><span>Paid from the pot</span><b className="num">100%</b></div>
        </div>
        <div className="pc pc-gauge" style={{ left: '60%', top: '62%', width: '34%' }}>
          <span className="pc-ring" style={{ '--p': 100 }}><b className="num">100%</b></span>
          <small>Tax covered</small>
        </div>
      </>
    ),
  },
];

const GRAIN = ['#e3edef', '#b9d6d9', '#5fa3ab', '#0d7480', '#1f3038'];

export default function Hero({ onFree }) {
  const root = useRef(null);
  const [on, setOn] = useState(0);
  const [paused, setPaused] = useState(false);
  const [phone, setPhone] = useState(() => matchMedia('(max-width: 639px)').matches);

  useEffect(() => {
    const mq = matchMedia('(max-width: 639px)');
    const f = () => setPhone(mq.matches);
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);

  // The collage cycles while it is on screen; under reduced motion it holds set one.
  useEffect(() => {
    if (paused || reduced()) return;
    let id = 0, visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(root.current);
    id = setInterval(() => visible && !document.hidden && setOn(n => (n + 1) % SETS.length), 2800);
    return () => { clearInterval(id); io.disconnect(); };
  }, [paused]);

  // The hero enters once on load.
  useGSAP(() => {
    if (reduced()) return;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.hero h1 .ln > span', { yPercent: 110, duration: 0.9, stagger: 0.08 })
      .from('.hero .lead, .hero .hero__more', { y: 14, opacity: 0, duration: 0.7, stagger: 0.06 }, '-=0.55')
      .from('.collage', { clipPath: 'inset(8% 8% 8% 8% round 6px)', opacity: 0, duration: 1.1, ease: 'expo.out' }, 0.15)
      .from('.collage__set.is-on .pc', { y: 18, opacity: 0, duration: 0.7, stagger: 0.1 }, 0.55)
      .from('.hero__cta', { y: 14, opacity: 0, duration: 0.7 }, 0.5);
  }, { scope: root });

  return (
    <section className="hero" id="top" ref={root} data-enter aria-labelledby="hero-h">
      <div className="wrap hero__grid">
        <div className="hero__text">
          <h1 id="hero-h">
            <span className="ln"><span>Euro invoicing</span></span>{' '}
            <span className="ln"><span>for Ukrainian FOPs</span></span>
          </h1>
          <p className="lead">Reverse-charge invoices, a SEPA account in your name, and the 5% single tax set aside on every payment. Free up to €3,000 a month.</p>
          <a className="tlink hero__more" href="#demo">Try the live demo</a>
        </div>

        <div className="collage" role="img" aria-label="Ledgerly screens: an invoice to a German studio, a €1,200 payment split into balance and tax pot, and a quarterly tax declaration paid from the pot">
          <div className="collage__ground" aria-hidden="true">
            {!phone && !reduced()
              ? <Grainient colors={GRAIN} angle={35} speed={0.45} flow={0.7} silk={0.25} grainAmount={0.06} interactive clickSwirl={false} intro={false} />
              : <div className="collage__still" />}
          </div>
          {SETS.map((s, i) => (
            <div key={i} className={`collage__set${on === i ? ' is-on' : ''}`} aria-hidden="true">
              <div className="pc pc-photo" style={{ left: '30%', top: '24%', width: '64%', height: '48%' }}>
                <img src={s.photo.src} alt="" style={{ objectPosition: s.photo.pos }} width="1100" height="619" fetchpriority={i === 0 ? 'high' : undefined} loading={i === 0 ? 'eager' : 'lazy'} />
              </div>
              {s.pieces}
            </div>
          ))}
          <button type="button" className="collage__pause" aria-pressed={paused} aria-label={paused ? 'Play the screens' : 'Pause the screens'} onClick={() => setPaused(p => !p)}>
            {paused
              ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9l7.5-4.5z" fill="currentColor" /></svg>
              : <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5h2v9H5zM9 3.5h2v9H9z" fill="currentColor" /></svg>}
          </button>
        </div>

        <div className="hero__cta">
          <a className="btn btn--primary btn--big" href="#signup" onClick={onFree}>Open a free account <span className="arr" aria-hidden="true">→</span></a>
          <dl className="hero__facts">
            <div><dt>FX margin</dt><dd className="num">0.4%</dd></div>
            <div><dt>Payout to a UAH card</dt><dd>Same day</dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}
