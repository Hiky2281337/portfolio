import { useId, useState } from 'react';
import { goTo } from '../lib/scroll.js';
import { BANK_SPREAD, LEDGERLY_FX, FREE_LIMIT, TAX_RATE, PLANS, eur } from '../lib/money.js';
import CountUp from './bits/CountUp.jsx';

export default function Calculator({ onChoose }) {
  const [income, setIncome] = useState(4000);
  const [planId, setPlanId] = useState('pro');
  const id = useId();
  const freeBlocked = planId === 'free' && income > FREE_LIMIT;
  const plan = PLANS.find(p => p.id === (freeBlocked ? 'pro' : planId));

  const bank = income * BANK_SPREAD;
  const ours = income * LEDGERLY_FX + plan.month;
  const tax = income * TAX_RATE;
  const yearly = Math.round(Math.max(0, (bank - ours) * 12));

  return (
    <section className="sec calc" id="calc" aria-labelledby="calc-h">
      <div className="wrap calc__grid">
        <div className="calc__copy">
          <div className="sec__head">
            <p className="label">Fees</p>
            <h2 id="calc-h">What your bank's exchange rate costs you a year</h2>
            <p>Most Ukrainian banks convert euros at around 2.5% below the interbank rate. Set the slider to your usual monthly income from EU clients.</p>
          </div>
          <div className="calc__photo">
            <img src="media/calculator.webp" alt="A freelancer checking figures on a calculator beside a laptop" width="1100" height="619" loading="lazy" />
          </div>
        </div>

        <div className="receipt">
          <label className="receipt__slider" htmlFor={`${id}-inc`}>
            <span>Monthly income from EU clients</span>
            <output htmlFor={`${id}-inc`} className="num">{eur(income, 0)}</output>
          </label>
          <input className="range" id={`${id}-inc`} aria-valuetext={`${eur(income, 0)} a month`} type="range" min="500" max="15000" step="250" value={income} onChange={e => setIncome(+e.target.value)} style={{ '--fill': `${((income - 500) / 14500) * 100}%` }} />

          <fieldset className="receipt__plans">
            <legend>Ledgerly plan</legend>
            {PLANS.filter(p => p.id !== 'studio').map(p => (
              <label key={p.id} className="chip">
                <input type="radio" name={`${id}-plan`} value={p.id} checked={plan.id === p.id} disabled={p.id === 'free' && income > FREE_LIMIT} onChange={() => setPlanId(p.id)} />
                <span>{p.name} · {eur(p.month, 0)}/mo</span>
              </label>
            ))}
          </fieldset>
          <p className="receipt__note" aria-live="polite">{income > FREE_LIMIT ? `Free covers up to ${eur(FREE_LIMIT, 0)} a month${freeBlocked ? ', so this is priced on Pro' : ''}.` : ' '}</p>

          <ul className="receipt__lines">
            <li><span>Bank FX margin, 2.5%</span><b className="num">{eur(bank)}</b></li>
            <li><span>Ledgerly FX margin, 0.4%</span><b className="num">{eur(income * LEDGERLY_FX)}</b></li>
            <li><span>{plan.name} plan</span><b className="num">{eur(plan.month)}</b></li>
            <li className="receipt__muted"><span>Single tax, 5%, the same either way</span><b className="num">{eur(tax)}</b></li>
          </ul>
          <div className="receipt__total">
            <span>You keep per year</span>
            <b className="num" aria-hidden="true"><CountUp to={yearly} prefix="€" separator="," mode="roll" duration={0.7} easing="expo" /></b>
            <span className="sr" aria-live="polite">{eur(yearly, 0)} a year</span>
          </div>
          <button type="button" className="btn btn--primary" onClick={() => { onChoose(plan.id); goTo('#signup', { onDone: () => document.getElementById('signup-email')?.focus({ preventScroll: true }) }); }}>Open an account on {plan.name}</button>
          <p className="receipt__fine">Typical bank margins; yours is on your bank's exchange page.</p>
        </div>
      </div>
    </section>
  );
}
