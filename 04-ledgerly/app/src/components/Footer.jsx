export default function Footer() {
  return (
    <footer className="colophon">
      <div className="wrap colophon__cols">
        <div>
          <a className="wordmark" href="#top"><span className="mark" aria-hidden="true">L</span>Ledgerly</a>
          <p>Invoicing, a euro account and the single tax for Ukrainian FOPs. Podil, Kyiv.</p>
        </div>
        <div>
          <p className="label">Product</p>
          <ul>
            <li><a href="#demo">Live demo</a></li>
            <li><a href="#calc">Fees</a></li>
            <li><a href="#pricing">Pricing</a></li>
          </ul>
        </div>
        <div>
          <p className="label">Help</p>
          <ul>
            <li><a href="#questions">Questions</a></li>
            <li><a href="mailto:hello@ledgerly.example">Write to support</a></li>
            <li><span>Mon–Sat, 9:00–21:00</span></li>
          </ul>
        </div>
      </div>
      <p className="wrap colophon__fine">Photographs: Mixkit. Ledgerly is a fictional company made for a design portfolio.</p>
    </footer>
  );
}
