import { useEffect, useId, useReducer, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { TAX_RATE, eur, round2, quarterOf, longDate, shortDate, daysBetween } from '../lib/money.js';
import useCountUp from '../lib/useCountUp.js';

const CLIENTS = [
  { id: 'nord', name: 'Studio Nord GmbH', country: 'Germany', vat: 'DE' },
  { id: 'rive', name: 'Atelier Rive SAS', country: 'France', vat: 'FR' },
  { id: 'polder', name: 'Polder Labs B.V.', country: 'Netherlands', vat: 'NL' },
];
const TABS = [
  { id: 'invoice', label: 'New invoice' },
  { id: 'ledger', label: 'Ledger' },
  { id: 'pot', label: 'Tax pot' },
];
const KEY = 'ledgerly-demo-v1';

function seed() {
  const today = new Date();
  const d = n => { const x = new Date(today); x.setDate(x.getDate() - n); return x.toISOString(); };
  return {
    tab: 'invoice',
    nextNo: 3,
    balance: 760,
    pot: 40,
    lastSplit: null,
    invoices: [
      { id: 'i2', no: 2, client: 'rive', work: 'Brand illustrations, set of 6', amount: 650, status: 'sent', date: d(4) },
      { id: 'i1', no: 1, client: 'polder', work: 'Landing page copy, 3 rounds', amount: 800, status: 'paid', date: d(11) },
    ],
  };
}

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.invoices)) return { ...s, lastSplit: null };
  } catch { /* storage blocked or corrupt: start fresh */ }
  return seed();
}

function reducer(state, action) {
  switch (action.type) {
    case 'tab':
      return { ...state, tab: action.tab };
    case 'send': {
      const inv = { id: 'i' + state.nextNo, no: state.nextNo, status: 'sent', date: new Date().toISOString(), ...action.invoice };
      return { ...state, nextNo: state.nextNo + 1, invoices: [inv, ...state.invoices], tab: 'ledger', lastSplit: null, fresh: inv.id };
    }
    case 'pay': {
      const inv = state.invoices.find(i => i.id === action.id);
      if (!inv || inv.status === 'paid') return state;
      const tax = round2(inv.amount * TAX_RATE), net = round2(inv.amount - tax);
      return {
        ...state,
        balance: round2(state.balance + net),
        pot: round2(state.pot + tax),
        lastSplit: { id: inv.id, net, tax, amount: inv.amount },
        invoices: state.invoices.map(i => i.id === inv.id ? { ...i, status: 'paid', paidAt: new Date().toISOString() } : i),
      };
    }
    case 'reset':
      return seed();
    default:
      return state;
  }
}

const no = n => 'LG-' + String(n).padStart(4, '0');
const clientOf = id => CLIENTS.find(c => c.id === id) || CLIENTS[0];

export default function Demo() {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const tabRefs = useRef({});
  const panelRef = useRef(null);
  const appRef = useRef(null);

  // On a phone the card gets shorter after an action and its balances end up above the
  // screen. Bring the top of the card back under the header so the change is visible.
  const reveal = () => {
    const el = appRef.current;
    if (!el || !matchMedia('(max-width: 760px)').matches) return;
    const head = document.querySelector('.masthead')?.offsetHeight || 0;
    const top = el.getBoundingClientRect().top;
    if (top < head + 8 || top > innerHeight * 0.5) {
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      scrollTo({ top: scrollY + top - head - 12, behavior: reduce ? 'auto' : 'smooth' });
    }
  };
  const uid = useId();

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ ...state, lastSplit: null, fresh: null })); } catch { /* ignore */ }
  }, [state]);

  // Tab changes morph through the View Transitions API where the browser has it.
  const go = (action, focusTab) => {
    const run = () => flushSync(() => dispatch(action));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !reduce) document.startViewTransition(run);
    else run();
    if (focusTab) tabRefs.current[action.tab]?.focus();
  };

  const onTabKey = e => {
    const i = TABS.findIndex(t => t.id === state.tab);
    let n = null;
    if (e.key === 'ArrowRight') n = (i + 1) % TABS.length;
    if (e.key === 'ArrowLeft') n = (i - 1 + TABS.length) % TABS.length;
    if (e.key === 'Home') n = 0;
    if (e.key === 'End') n = TABS.length - 1;
    if (n === null) return;
    e.preventDefault();
    go({ type: 'tab', tab: TABS[n].id }, true);
  };

  const balance = useCountUp(state.balance);
  const pot = useCountUp(state.pot);
  const unpaid = state.invoices.filter(i => i.status === 'sent').length;

  return (
    <div className="app" ref={appRef} aria-label="Ledgerly demo account">
      <div className="app__top">
        <div className="app__acct">
          <span className="app__avatar num" aria-hidden="true">OK</span>
          <span>
            <strong>FOP Olena Kovalenko</strong>
            <small>EUR account · Ledgerly demo</small>
          </span>
        </div>
        <div className="app__sums" aria-live="polite">
          <span><small>Available</small><b className="num">{eur(balance)}</b></span>
          <span className="app__sums-pot"><small>Tax pot</small><b className="num">{eur(pot)}</b></span>
        </div>
      </div>

      <div className="app__tabs" role="tablist" aria-label="Demo screens" onKeyDown={onTabKey}>
        {TABS.map(t => (
          <button
            key={t.id}
            ref={el => (tabRefs.current[t.id] = el)}
            role="tab"
            id={`${uid}-tab-${t.id}`}
            aria-controls={`${uid}-panel`}
            aria-selected={state.tab === t.id}
            tabIndex={state.tab === t.id ? 0 : -1}
            className="app__tab"
            onClick={() => state.tab !== t.id && go({ type: 'tab', tab: t.id })}
          >
            {t.label}
            {t.id === 'ledger' && unpaid > 0 && <span className="app__badge" aria-label={`${unpaid} unpaid`}>{unpaid}</span>}
          </button>
        ))}
      </div>

      <div className="app__panel" ref={panelRef} tabIndex={0} role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${state.tab}`}>
        {state.tab === 'invoice' && <InvoiceForm nextNo={state.nextNo} onSend={invoice => { go({ type: 'send', invoice }); panelRef.current?.focus({ preventScroll: true }); reveal(); }} />}
        {state.tab === 'ledger' && <Ledger state={state} onPay={id => { dispatch({ type: 'pay', id }); reveal(); }} onNew={() => go({ type: 'tab', tab: 'invoice' })} />}
        {state.tab === 'pot' && <TaxPot state={state} />}
      </div>

      <div className="app__foot">
        <span>Saved in this browser</span>
        <button type="button" className="linkbtn" onClick={() => go({ type: 'reset' })}>Reset demo</button>
      </div>
    </div>
  );
}

function InvoiceForm({ nextNo, onSend }) {
  const [client, setClient] = useState('nord');
  const [work, setWork] = useState('UI design for the checkout flow');
  const [amount, setAmount] = useState('1200');
  const [touched, setTouched] = useState(false);
  const c = clientOf(client);
  const clean = amount.trim().replace(/\s/g, '');
  const value = Number(clean.replace(',', '.'));
  const amountErr = !clean ? 'Enter an amount in euros.'
    : !/^\d+([.,]\d{1,2})?$/.test(clean) ? 'Use digits only, like 1200 or 1200.50.'
    : value < 50 ? 'The smallest invoice is €50.'
    : value > 50000 ? 'Invoices above €50,000 need a contract check first. Split the work or write to hello@ledgerly.example.' : '';
  const workErr = work.trim().length < 3 ? 'Describe the work in a few words.' : '';
  const ok = !amountErr && !workErr;

  const workRef = useRef(null), amountRef = useRef(null);
  const submit = e => {
    e.preventDefault();
    setTouched(true);
    if (ok) onSend({ client, work: work.trim(), amount: round2(value) });
    else (workErr ? workRef : amountRef).current?.focus();
  };

  return (
    <form className="inv" onSubmit={submit} noValidate>
      <div className="inv__fields">
        <label className="field">
          <span>Client</span>
          <select value={client} onChange={e => setClient(e.target.value)}>
            {CLIENTS.map(x => <option key={x.id} value={x.id}>{x.name} · {x.country}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Work done</span>
          <input ref={workRef} value={work} onChange={e => setWork(e.target.value)} maxLength={80} aria-invalid={touched && !!workErr} aria-describedby="inv-work-err" />
          {touched && workErr && <em className="field__err" id="inv-work-err">{workErr}</em>}
        </label>
        <label className="field field--amount">
          <span>Amount, EUR</span>
          <input ref={amountRef} inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} maxLength={12} aria-invalid={touched && !!amountErr} aria-describedby="inv-amt-err" />
          {touched && amountErr && <em className="field__err" id="inv-amt-err">{amountErr}</em>}
        </label>
      </div>

      <article className="paper" aria-label="Invoice preview">
        <header className="paper__head">
          <span className="paper__no">Invoice {no(nextNo)}</span>
          <span>{longDate(new Date())}</span>
        </header>
        <p className="paper__to"><small>Bill to</small>{c.name}, {c.country}<br /><small>VAT ID on file · {c.vat}</small></p>
        <p className="paper__line"><span>{work.trim() || '—'}</span><b>{ok ? eur(value) : '—'}</b></p>
        <p className="paper__vat">VAT 0%: reverse charge, Article 196, Council Directive 2006/112/EC.</p>
        <p className="paper__total"><span>Total due</span><b>{ok ? eur(value) : '—'}</b></p>
      </article>

      <button className="btn btn--primary btn--wide" type="submit">Send invoice to {c.name.split(' ')[0]} {c.name.split(' ')[1]}</button>
    </form>
  );
}

function Ledger({ state, onPay, onNew }) {
  const split = state.lastSplit;
  return (
    <div className="ledger">
      {split && (
        <div className="split" role="status" key={split.id}>
          <p>{eur(split.amount)} arrived by SEPA. Ledgerly split it:</p>
          <div className="split__bar" aria-hidden="true">
            <span className="split__net" style={{ '--w': '95%' }} />
            <span className="split__tax" style={{ '--w': '5%' }} />
          </div>
          <p className="split__legend">
            <span><i className="dot dot--green" />{eur(split.net)} to your balance</span>
            <span><i className="dot dot--hl" />{eur(split.tax)} to the tax pot</span>
          </p>
        </div>
      )}
      <ol className="ledger__rows">
        {state.invoices.map(inv => {
          const c = clientOf(inv.client);
          return (
            <li key={inv.id} className={`row row--${inv.status}${state.fresh === inv.id ? ' row--fresh' : ''}`} style={{ viewTransitionName: inv.id }}>
              <span className="row__no num">{no(inv.no)}</span>
              <span className="row__who"><b>{c.name}</b><small>{inv.work}</small></span>
              <span className="row__amt num">{eur(inv.amount)}</span>
              {inv.status === 'paid'
                ? <span className="stamp">Paid {shortDate(new Date(inv.paidAt || inv.date))}</span>
                : <button type="button" className="btn btn--line btn--small" onClick={() => onPay(inv.id)}>Simulate payment</button>}
            </li>
          );
        })}
      </ol>
      <button type="button" className="linkbtn" onClick={onNew}>+ Write another invoice</button>
    </div>
  );
}

function TaxPot({ state }) {
  const now = new Date();
  const q = quarterOf(now);
  const days = daysBetween(now, q.file);
  const paidThisQuarter = state.invoices.filter(i => i.status === 'paid');
  const income = paidThisQuarter.reduce((s, i) => s + i.amount, 0);
  const owed = round2(income * TAX_RATE);
  const cover = owed ? Math.min(100, Math.round((state.pot / owed) * 100)) : 100;

  const [saved, setSaved] = useState('');
  const download = () => {
    const rows = paidThisQuarter.map(i => `    <income date="${(i.paidAt || i.date).slice(0, 10)}" invoice="${no(i.no)}" eur="${i.amount.toFixed(2)}"/>`).join('\n');
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<!-- Ledgerly demo export. Not a filing. -->\n<declaration form="single-tax" group="3" rate="5" period="${q.label}">\n  <taxpayer>FOP Olena Kovalenko (demo)</taxpayer>\n  <incomes currency="EUR">\n${rows}\n  </incomes>\n  <total eur="${income.toFixed(2)}" tax="${owed.toFixed(2)}"/>\n</declaration>\n`;
    const url = URL.createObjectURL(new Blob([xml], { type: 'application/xml' }));
    const name = `ledgerly-declaration-${q.label.replace(' ', '-')}.xml`;
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setSaved(name);
  };

  return (
    <div className="pot">
      <div className="pot__gauge" style={{ '--p': cover }} role="img" aria-label={`Tax pot covers ${cover}% of the tax due`}>
        <span><b>{cover}%</b><small>covered</small></span>
      </div>
      <dl className="pot__list">
        <div><dt>Income received, {q.label}</dt><dd>{eur(income)}</dd></div>
        <div><dt>Single tax at 5%</dt><dd>{eur(owed)}</dd></div>
        <div><dt>Set aside in the pot</dt><dd>{eur(state.pot)}</dd></div>
        <div><dt>Declaration due</dt><dd>{longDate(q.file)} <small>({days} days)</small></dd></div>
        <div><dt>Payment due</dt><dd>{longDate(q.pay)}</dd></div>
      </dl>
      <button type="button" className="btn btn--line btn--wide" onClick={download}>Download declaration draft (XML)</button>
      <p className="pot__saved" role="status">{saved && <>Saved <b>{saved}</b> to your downloads. It is a draft for checking, not a filing.</>}</p>
    </div>
  );
}
