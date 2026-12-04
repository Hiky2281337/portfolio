import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { goTo, reduced } from '../lib/motion.js';
import { PLANS, FREE_LIMIT, eur } from '../lib/money.js';

const ROWS = [
  ['Incoming per month', `Up to ${eur(FREE_LIMIT, 0)}`, 'No limit', 'No limit'],
  ['EUR IBAN in your name', true, true, true],
  ['Reverse-charge invoices', '5 a month', 'Unlimited', 'Unlimited'],
  ['Automatic 5% tax pot', true, true, true],
  ['FX margin to UAH', '0.4%', '0.4%', '0.3%'],
  ['Quarterly declaration draft', false, true, true],
  ['Several FOPs under one login', false, false, 'Up to 5'],
  ['Support', 'Email', 'Chat, 9:00–21:00', 'Named manager'],
];

const cell = v => v === true ? <span className="tick" aria-label="Included">✓</span>
  : v === false ? <span className="dash" aria-label="Not included">—</span> : v;

export default function Pricing({ onChoose }) {
  const [yearly, setYearly] = useState(false);
  const choose = id => {
    onChoose(id);
    goTo('#signup');
    setTimeout(() => document.getElementById('signup-email')?.focus({ preventScroll: true }), 900);
  };
  // On phones one plan card shows at a time, picked from the tabs above it.
  const [shown, setShown] = useState('pro');
  const cardsRef = useRef(null), firstShow = useRef(true);
  useEffect(() => {
    if (firstShow.current) { firstShow.current = false; return; }
    const card = cardsRef.current?.querySelector('.plan-card.is-shown');
    if (card && !reduced()) gsap.fromTo(card, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out' });
  }, [shown]);
  const tabKey = e => {
    const i = PLANS.findIndex(p => p.id === shown), d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    const next = PLANS[(i + d + PLANS.length) % PLANS.length].id;
    setShown(next);
    e.currentTarget.parentElement.querySelector(`[data-plan="${next}"]`)?.focus();
  };
  return (
    <section className="pricing" id="pricing" aria-labelledby="pricing-h">
      <div className="pricing__head">
        <h2 id="pricing-h">Three plans, priced in euros, no contract</h2>
        <div className="switch" role="group" aria-label="Billing period">
          <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}>Monthly</button>
          <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}>Yearly <small>2 months free</small></button>
        </div>
      </div>
      <div className="plan-tabs" role="tablist" aria-label="Plans">
        {PLANS.map(p => (
          <button key={p.id} type="button" role="tab" data-plan={p.id} id={`plan-tab-${p.id}`} aria-controls={`plan-card-${p.id}`}
            aria-selected={shown === p.id} tabIndex={shown === p.id ? 0 : -1} onClick={() => setShown(p.id)} onKeyDown={tabKey}>
            {p.name}<small>{eur(yearly ? p.year : p.month, 0)}</small>
          </button>
        ))}
      </div>
      <ul className="plan-cards" ref={cardsRef}>
        {PLANS.map((p, k) => (
          <li key={p.id} id={`plan-card-${p.id}`} role="tabpanel" aria-labelledby={`plan-tab-${p.id}`}
            className={`plan-card${p.id === 'pro' ? ' is-pick' : ''}${shown === p.id ? ' is-shown' : ''}`}>
            <div className="plan-card__top">
              <h3 className="compare__name">{p.name}</h3>
              <span className="compare__price">
                {eur(yearly ? p.year : p.month, 0)}<small>{p.month ? (yearly ? ' / year' : ' / month') : ' forever'}</small>
              </span>
              <span className="compare__note">{p.note}</span>
            </div>
            <dl>
              {ROWS.map(([label, ...vals]) => (
                <div key={label} className={vals[k] === false ? 'is-off' : undefined}>
                  <dt>{label}</dt>
                  <dd>{cell(vals[k])}</dd>
                </div>
              ))}
            </dl>
            <button type="button" className={`btn ${p.id === 'pro' ? 'btn--green' : 'btn--line'} btn--wide`} onClick={() => choose(p.id)}>
              Choose {p.name}
            </button>
          </li>
        ))}
      </ul>
      <div className="table-scroll" role="region" tabIndex={0} aria-label="Plan comparison, scrolls sideways on small screens">
        <table className="compare">
          <thead>
            <tr>
              <th scope="col"><span className="sr">Feature</span></th>
              {PLANS.map(p => (
                <th scope="col" key={p.id} className={p.id === 'pro' ? 'is-pick' : undefined}>
                  <span className="compare__name">{p.name}</span>
                  <span className="compare__price">
                    {eur(yearly ? p.year : p.month, 0)}<small>{p.month ? (yearly ? ' / year' : ' / month') : ' forever'}</small>
                  </span>
                  <span className="compare__note">{p.note}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([label, ...vals]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {vals.map((v, i) => <td key={i} className={i === 1 ? 'is-pick' : undefined}>{cell(v)}</td>)}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td />
              {PLANS.map(p => (
                <td key={p.id} className={p.id === 'pro' ? 'is-pick' : undefined}>
                  <button type="button" className={`btn ${p.id === 'pro' ? 'btn--green' : 'btn--line'} btn--wide`} onClick={() => choose(p.id)}>
                    Choose {p.name}
                  </button>
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
