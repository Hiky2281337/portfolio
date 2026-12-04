import Demo from './Demo.jsx';

export default function DemoSection() {
  return (
    <section className="sec sec--surface demo-sec" id="demo" aria-labelledby="demo-h">
      <div className="wrap demo-sec__grid">
        <div className="sec__head demo-sec__head">
          <p className="label">Live demo · runs in your browser</p>
          <h2 id="demo-h">Send an invoice, then watch the payment split</h2>
          <p>This is the Ledgerly interface, running right here in the page. Pick a client and send the invoice, press Simulate payment, then open the tax pot.</p>
          <ol className="demo-steps">
            <li><span className="num">01</span>Write the invoice in English, VAT line included</li>
            <li><span className="num">02</span>Simulate the client's SEPA payment</li>
            <li><span className="num">03</span>Download the quarter's declaration draft</li>
          </ol>
        </div>
        <div className="frame">
          <div className="frame__bar" aria-hidden="true">
            <i /><i /><i />
            <span>Ledgerly · Olena's account</span>
          </div>
          <Demo />
        </div>
      </div>
    </section>
  );
}
