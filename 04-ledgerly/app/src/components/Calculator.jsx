import { useId, useState } from 'react';
import { BANK_SPREAD, LEDGERLY_FX, FREE_LIMIT, TAX_RATE, PLANS, eur } from '../lib/money.js';
import useCountUp from '../lib/useCountUp.js';

export default function Calculator() {
  const [income, setIncome] = useState(4000);
  const [planId, setPlanId] = useState('pro');
  const id = useId();
  const freeBlocked = planId === 'free' && income > FREE_LIMIT;
  const plan = PLANS.find(p => p.id === (freeBlocked ? 'pro' : planId));

  const bank = income * BANK_SPREAD;
  const ours = income * LEDGERLY_FX + plan.month;
  const tax = income * TAX_RATE;
  const yearly = Math.max(0, (bank - ours) * 12);
  const shown = useCountUp(yearly);

  return (
    <section className="calc" id="calc" aria-labelledby="calc-h">
      <div className="calc__copy">
        <h2 id="calc-h">What your bank's exchange rate costs you a year</h2>
        <p>
          Most Ukrainian banks convert euros at around 2.5% below the interbank rate. Move the slider
          to your usual monthly income from EU clients.
        </p>
        <img src="media/calculator.webp" alt="A freelancer checking numbers on a calculator next to a laptop" width="1100" height="619" loading="lazy" />
      </div>

      <div className="receipt">
        <label className="receipt__slider" htmlFor={`${id}-inc`}>
          <span>Monthly income from EU clients</span>
          <output htmlFor={`${id}-inc`}>{eur(income, 0)}</output>
        </label>
        <input id={`${id}-inc`} aria-valuetext={`${eur(income, 0)} a month`} type="range" min="500" max="15000" step="250" value={income} onChange={e => setIncome(+e.target.value)} style={{ '--fill': `${((income - 500) / 14500) * 100}%` }} />

        <p className="receipt__live" aria-hidden="true">You keep <b>{eur(shown, 0)}</b> a year</p>

        <fieldset className="receipt__plans">
          <legend>Ledgerly plan</legend>
          {PLANS.filter(p => p.id !== 'studio').map(p => (
            <label key={p.id} className="chip">
              <input type="radio" name={`${id}-plan`} value={p.id} checked={plan.id === p.id} disabled={p.id === 'free' && income > FREE_LIMIT} onChange={() => setPlanId(p.id)} />
              <span>{p.name} · {eur(p.month, 0)}/mo</span>
            </label>
          ))}
        </fieldset>
        {income > FREE_LIMIT && <p className="receipt__note">Free covers up to {eur(FREE_LIMIT, 0)} a month{freeBlocked ? ', so this is priced on Pro' : ''}.</p>}

        <ul className="receipt__lines">
          <li><span>Bank FX margin, 2.5%</span><b>{eur(bank)}</b></li>
          <li><span>Ledgerly FX margin, 0.4%</span><b>{eur(income * LEDGERLY_FX)}</b></li>
          <li><span>{plan.name} plan</span><b>{eur(plan.month)}</b></li>
          <li className="receipt__muted"><span>Single tax, 5%, same either way</span><b>{eur(tax)}</b></li>
        </ul>
        <p className="receipt__total">
          <span>You keep per year</span>
          <b>{eur(shown, 0)}</b>
        </p>
        <p className="receipt__fine">Example rates. Your bank's real margin is on its exchange page.</p>
      </div>
    </section>
  );
}
