import { useId, useState } from 'react';

const QA = [
  ['Is Ledgerly a bank?', 'No. Your euro account is held by a licensed EU electronic money institution that we partner with, and the money is safeguarded apart from our own. Ledgerly is the software on top: invoices, the tax pot and the paperwork.'],
  ['Do I still need a Ukrainian bank account?', 'Yes, for the hryvnia side. Payouts go to any Ukrainian card or account in your name. Ledgerly never asks you to close the account you already have.'],
  ['What does reverse charge mean on my invoice?', 'Your EU business client pays VAT in their own country instead of you charging it. The invoice has to say so and quote Article 196 of the VAT Directive. Ledgerly adds that line and checks the client\'s VAT ID before you send.'],
  ['Who files my declaration?', 'You do, in your online tax account, with your own key. On Pro and Studio, Ledgerly prepares the draft from your paid invoices the day the quarter ends, well before the 40-day deadline, so the filing takes minutes.'],
  ['What happens if I go over €3,000 on Free?', 'Payments still arrive. We let you know and move you to Pro from the next month, and you can switch back whenever a month comes in lower.'],
  ['Can I leave and take my data?', 'Any time. Export every invoice as PDF and the full ledger as CSV from Settings, then close the account from the same page.'],
];

export default function Questions() {
  const [open, setOpen] = useState(0);
  const id = useId();
  return (
    <section className="sec sec--surface qa" id="questions" aria-labelledby="qa-h">
      <div className="wrap">
      <div className="sec__head">
        <p className="label">Questions</p>
        <h2 id="qa-h">Questions freelancers ask before switching</h2>
      </div>
      <div className="qa__grid">
        <ol className="qa__list">
          {QA.map(([q], i) => (
            <li key={q}>
              <button
                type="button"
                id={`${id}-q${i}`}
                aria-controls={`${id}-a`}
                aria-current={open === i ? 'true' : undefined}
                aria-expanded={open === i}
                onClick={() => setOpen(o => (o === i && matchMedia('(max-width: 860px)').matches ? -1 : i))}
              >
                <span className="qa__n num">{String(i + 1).padStart(2, '0')}</span>{q}
              </button>
              {open === i && <p className="qa__inline">{QA[i][1]}</p>}
            </li>
          ))}
        </ol>
        <p className="qa__more qa__more--phone">Something else? <a className="tlink" href="mailto:hello@ledgerly.example">Write to support</a>. A person answers within a working day.</p>
        <div className="qa__answer" id={`${id}-a`} aria-live="polite" key={open}>
          <h3>{QA[Math.max(0, open)][0]}</h3>
          <p>{QA[Math.max(0, open)][1]}</p>
          <p className="qa__more">Something else? <a className="tlink" href="mailto:hello@ledgerly.example">Write to support</a>. A person answers within a working day.</p>
        </div>
      </div>
      </div>
    </section>
  );
}
