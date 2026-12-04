import { eur } from '../lib/money.js';

// One client payment, written out the way an accountant would: every move has a debit and a credit.
const ENTRIES = [
  { day: '02 Mar', title: 'Invoice LG-0007 sent', note: 'Studio Nord GmbH now owes you for the checkout redesign.', dr: ['Receivable', 1200], cr: ['Income', 1200] },
  { day: '09 Mar', title: 'SEPA transfer received', note: 'Lands on an IBAN in your own name. The invoice closes itself.', dr: ['EUR balance', 1200], cr: ['Receivable', 1200] },
  { day: '09 Mar', title: '5% moved to the tax pot', note: 'Same second as the payment. You never see it as spendable money.', dr: ['Tax pot', 60], cr: ['EUR balance', 60] },
  { day: '11 Mar', title: '€500 paid out to your UAH card', note: 'Converted at the interbank rate plus 0.4%, on the card the same day.', dr: ['UAH card', 500], cr: ['EUR balance', 500] },
  { day: '20 May', title: 'Q1 single tax paid', note: 'Ledgerly drafted the declaration, you signed it with your key. The pot pays the tax.', dr: ['Single tax', 60], cr: ['Tax pot', 60] },
];

export default function MoneyFlow() {
  return (
    <section className="flow" id="flow" aria-labelledby="flow-h">
      <div className="flow__intro">
        <h2 id="flow-h">How one €1,200 invoice moves through your books</h2>
        <p>
          Every action in Ledgerly is a proper double entry. You never write one, but your accountant
          can read the whole quarter in a minute if you ever hire one.
        </p>
      </div>
      <div className="book" role="table" aria-label="Ledger entries for one invoice">
        <div className="book__row book__row--head" role="row">
          <span role="columnheader">Date</span>
          <span role="columnheader">Entry</span>
          <span role="columnheader">Debit</span>
          <span role="columnheader">Credit</span>
        </div>
        {ENTRIES.map((e, i) => (
          <div className="book__row" role="row" key={i} style={{ '--i': i }}>
            <span role="cell" className="book__day">{e.day}</span>
            <span role="cell" className="book__entry"><b>{e.title}</b><small>{e.note}</small></span>
            <span role="cell" className="book__side" data-label="Debit"><small>{e.dr[0]}</small>{eur(e.dr[1])}</span>
            <span role="cell" className="book__side" data-label="Credit"><small>{e.cr[0]}</small>{eur(e.cr[1])}</span>
          </div>
        ))}
        <div className="book__row book__row--total" role="row">
          <span role="cell" />
          <span role="cell" className="book__entry"><b>Yours after tax, from this one invoice</b></span>
          <span role="cell" />
          <span role="cell" className="num"><span className="ink-circle">{eur(1140)}<svg className="ink-ring" viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true"><path d="M150 9C112 1 40 4 14 26 -4 42 18 70 82 74 140 78 196 64 194 38 192 16 150 6 102 7 76 8 52 12 40 16" /></svg></span></span>
        </div>
      </div>
    </section>
  );
}
