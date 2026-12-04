import { useState } from 'react';
import { PLANS, FREE_LIMIT, eur } from '../lib/money.js';
import { goTo } from '../lib/scroll.js';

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
    goTo('#signup', { onDone: () => document.getElementById('signup-email')?.focus({ preventScroll: true }) });
  };
  return (
    <section className="sec pricing" id="pricing" aria-labelledby="pricing-h">
      <div className="wrap">
      <div className="pricing__head">
        <div className="sec__head">
          <p className="label">Pricing</p>
          <h2 id="pricing-h">Three plans, priced in euros, no contract</h2>
        </div>
        <div className="switch" role="group" aria-label="Billing period">
          <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}>Monthly</button>
          <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}>Yearly <small>2 months free</small></button>
        </div>
      </div>
      <ul className="plan-cards">
        {PLANS.map((p, k) => (
          <li key={p.id} className={`plan-card${p.id === 'pro' ? ' is-pick' : ''}`}>
            <div className="plan-card__top">
              <h3 className="compare__name">{p.name}</h3>
              <span className="compare__price">
                <span className="num">{eur(yearly ? p.year : p.month, 0)}</span><small>{p.month ? (yearly ? ' / year' : ' / month') : ' forever'}</small>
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
            <button type="button" className={`btn ${p.id === 'pro' ? 'btn--primary' : 'btn--line'} btn--wide`} onClick={() => choose(p.id)}>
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
                    <span className="num">{eur(yearly ? p.year : p.month, 0)}</span><small>{p.month ? (yearly ? ' / year' : ' / month') : ' forever'}</small>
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
                  <button type="button" className={`btn ${p.id === 'pro' ? 'btn--primary' : 'btn--line'} btn--wide`} onClick={() => choose(p.id)}>
                    Choose {p.name}
                  </button>
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
      </div>
    </section>
  );
}
