// Who it is for: the trades that bill EU studios from Ukraine. Photographs from Mixkit.
const TRADES = [
  { img: 'designer', alt: 'A designer working on a laptop in an armchair by a bookshelf', pos: '70% 40%', trade: 'Product designers', bill: 'Design sprints for studios in Berlin and Amsterdam' },
  { img: 'developer', alt: 'Hands typing on a backlit keyboard under a code editor', pos: '50% 70%', trade: 'Developers', bill: 'Monthly retainers paid on the first working day' },
  { img: 'motion', alt: 'A motion designer in headphones at a laptop in a brick-walled studio', pos: '35% 40%', trade: 'Motion designers', bill: 'Per-project fees with a deposit up front' },
  { img: 'writer', alt: 'A copywriter writing notes beside a laptop at a window table', pos: '62% 40%', trade: 'Writers and translators', bill: 'Many small invoices to many small clients' },
];

export default function People() {
  return (
    <section className="sec sec--surface who" id="who" aria-labelledby="who-h">
      <div className="wrap">
        <div className="sec__head">
          <p className="label">Who it is for</p>
          <h2 id="who-h">Made for 3rd-group FOPs who bill EU companies</h2>
          <p>A FOP is Ukraine's sole-proprietor status: one person, one tax number, here with clients abroad. If that is you, Ledgerly covers the whole route from invoice to declaration.</p>
        </div>
        <ul className="who__grid">
          {TRADES.map(t => (
            <li className="who__card" key={t.img}>
              <div className="who__photo">
                <img src={`media/${t.img}.webp`} alt={t.alt} style={{ objectPosition: t.pos }} width="800" height="600" loading="lazy" />
              </div>
              <h3>{t.trade}</h3>
              <p>{t.bill}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
