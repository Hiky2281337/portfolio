import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { eur } from '../lib/money.js';
import { reduced } from '../lib/scroll.js';

gsap.registerPlugin(ScrollTrigger, useGSAP);

// One client payment, written out the way an accountant would: every move has a debit and a credit.
const ENTRIES = [
  { day: '02 Mar', title: 'Invoice LG-0007 sent', note: 'Studio Nord GmbH now owes you for the checkout redesign.', dr: ['Receivable', 1200], cr: ['Income', 1200] },
  { day: '09 Mar', title: 'SEPA transfer received', note: 'It lands on an IBAN in your own name and closes the invoice.', dr: ['EUR balance', 1200], cr: ['Receivable', 1200] },
  { day: '09 Mar', title: '5% moved to the tax pot', note: 'In the same second, so it never shows as spendable money.', dr: ['Tax pot', 60], cr: ['EUR balance', 60] },
  { day: '11 Mar', title: '€500 paid out to your UAH card', note: 'At the interbank rate plus 0.4%, on the card the same day.', dr: ['UAH card', 500], cr: ['EUR balance', 500] },
  { day: '20 May', title: 'Q1 single tax paid', note: 'You sign the drafted declaration with your key; the pot pays it.', dr: ['Single tax', 60], cr: ['Tax pot', 60] },
];

// iris-opens: the section sits on the dark ground; an inset light panel opens a disc from the
// middle of the screen, a hairline teal ring on its edge. Each block shows whole once the disc holds it.
export default function MoneyFlow() {
  const root = useRef(null);
  useGSAP(() => {
    const sec = root.current;
    if (reduced()) { sec.classList.add('is-open'); return; }
    const veil = sec.querySelector('.iris__veil');
    const ring = sec.querySelector('.iris__ring');
    const blocks = [...sec.querySelectorAll('[data-iris]')];
    const shown = new Set();
    const st = { r: 0 };
    const paint = () => {
      const vr = veil.getBoundingClientRect();
      // the disc's centre: the middle of what is visible of the panel
      const top = Math.max(vr.top, 0), bottom = Math.min(vr.bottom, innerHeight);
      const cx = vr.width / 2, cy = (top + bottom) / 2 - vr.top;
      const far = Math.hypot(Math.max(cx, vr.width - cx), Math.max(cy, vr.height - cy));
      const r = st.r * far;
      veil.style.setProperty('--x', cx + 'px');
      veil.style.setProperty('--y', cy + 'px');
      veil.style.setProperty('--r', r + 'px');
      ring.style.cssText = `left:${cx}px;top:${cy}px;width:${r * 2}px;height:${r * 2}px;opacity:${st.r > 0.02 && st.r < 0.98 ? 1 : 0}`;
      blocks.forEach(b => {
        const q = b.getBoundingClientRect();
        const x0 = vr.left + cx, y0 = vr.top + cy;
        const d = Math.max(...[[q.left, q.top], [q.right, q.top], [q.left, q.bottom], [q.right, q.bottom]].map(([x, y]) => Math.hypot(x - x0, y - y0)));
        const inside = d <= r || st.r >= 0.995;
        if (inside !== shown.has(b)) {
          inside ? shown.add(b) : shown.delete(b);
          gsap.to(b, { opacity: inside ? 1 : 0, duration: inside ? 0.45 : 0.2, ease: 'power2.out', overwrite: true });
        }
      });
      sec.classList.toggle('is-open', st.r >= 0.995);
    };
    gsap.set(blocks, { opacity: 0 });
    gsap.to(st, {
      r: 1, ease: 'none', onUpdate: paint,
      scrollTrigger: { trigger: sec, start: 'top 75%', end: () => `top ${(document.querySelector('.masthead')?.offsetHeight || 64) + 24}px`, scrub: 0.4, onRefresh: paint },
    });
    paint();
  }, { scope: root });

  return (
    <section className="sec sec--dark flow" id="flow" ref={root} data-moment="iris-opens" aria-labelledby="flow-h">
      <div className="iris__veil" aria-hidden="true" />
      <div className="iris__rim" aria-hidden="true"><span className="iris__ring" /></div>
      <div className="wrap">
        <div className="sec__head" data-iris>
          <p className="label">Double entry, done for you</p>
          <h2 id="flow-h">How one €1,200 invoice moves through your books</h2>
          <p>Every action in Ledgerly is a proper debit and credit. You never write one, and an accountant can read your whole quarter in a minute.</p>
        </div>
        <div className="book" role="table" aria-label="Ledger entries for one invoice" data-iris>
          <div className="book__row book__row--head" role="row">
            <span role="columnheader">Date</span>
            <span role="columnheader">Entry</span>
            <span role="columnheader">Debit</span>
            <span role="columnheader">Credit</span>
          </div>
          {ENTRIES.map((e, i) => (
            <div className="book__row" role="row" key={i}>
              <span role="cell" className="book__day num">{e.day}</span>
              <span role="cell" className="book__entry"><b>{e.title}</b><small>{e.note}</small></span>
              <span role="cell" className="book__side" data-label="Debit"><small>{e.dr[0]}</small><span className="num">{eur(e.dr[1])}</span></span>
              <span role="cell" className="book__side" data-label="Credit"><small>{e.cr[0]}</small><span className="num">{eur(e.cr[1])}</span></span>
            </div>
          ))}
          <div className="book__row book__row--total" role="row">
            <span role="cell" className="book__day" />
            <span role="cell" className="book__entry"><b>Yours after tax, from this one invoice</b></span>
            <span role="cell" className="book__side" />
            <span role="cell" className="book__side book__keep"><span className="num">{eur(1140)}</span></span>
          </div>
        </div>
      </div>
    </section>
  );
}
