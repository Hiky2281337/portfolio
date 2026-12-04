import Demo from './Demo.jsx';

export default function Hero({ onFree }) {
  return (
    <section className="hero" id="top">
      <div className="hero__copy">
        <p className="kicker">For Ukrainian FOPs, 3rd group, invoicing EU clients</p>
        <h1>
          Your invoices, taxes and euros, kept in <span className="nowrap"><mark className="hl">one ledger</mark>.</span>
        </h1>
        <p className="lede">
          Ledgerly writes reverse-charge invoices in English, takes SEPA payments into a euro
          account in your name and moves the 5% single tax into a separate pot the moment a
          client pays.
        </p>
        <div className="hero__actions">
          <a className="btn btn--green" href="#signup" onClick={onFree}>Open a free account</a>
          <a className="textlink" href="#demo">Try the live demo first</a>
        </div>
        <dl className="hero__facts">
          <div><dt>FX margin</dt><dd>0.4%</dd></div>
          <div><dt>Free up to</dt><dd>€3,000 / mo</dd></div>
          <div><dt>Payout to UAH card</dt><dd>same day</dd></div>
        </dl>
      </div>
      <div className="hero__demo" id="demo">
        <Demo />
        <p className="hero__hint">This is a working demo. Nothing leaves your browser.</p>
      </div>
    </section>
  );
}
