<footer class="foot">
  <div class="wrap">
    <div class="cols">
      <div>
        <p class="label">Festival</p>
        <ul>
          <li><a href="#lineup">Line-up</a></li>
          <li><a href="#timetable">Timetable</a></li>
          <li><a href="#venue">Venue</a></li>
          <li><a href="#tickets">Tickets</a></li>
        </ul>
      </div>
      <div>
        <p class="label">Write to us</p>
        <ul>
          <li><a href="mailto:hello@shum.example">hello@shum.example</a></li>
          <li><a href="mailto:press@shum.example">press@shum.example</a></li>
        </ul>
      </div>
      <div>
        <p class="label">Where</p>
        <p>Old tram depot<br />Podil, Kyiv</p>
      </div>
    </div>
    <p class="big" aria-hidden="true">ШУМ</p>
    <p class="small">SHUM is a made-up festival built for a portfolio: the venue, acts, dates and prices are fictional. Footage and stills from Mixkit (free licence). All sound is synthesised in your browser.</p>
  </div>
</footer>

<style>
  .foot {
    border-top: 2px solid var(--ink);
    padding-top: clamp(32px, 5vw, 64px);
    overflow: hidden;
  }
  .cols {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 28px;
  }
  .cols p {
    margin: 0;
  }
  .cols .label {
    margin-bottom: 12px;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 4px;
  }
  a {
    display: inline-block;
    padding-block: 10px;
    text-decoration: none;
    background: linear-gradient(var(--lime), var(--lime)) 0 100% / 0 2px no-repeat;
    transition: background-size 0.25s;
  }
  a:hover {
    background-size: 100% 2px;
  }
  .big {
    margin: clamp(32px, 6vw, 80px) 0 0;
    font: 900 calc((100vw - 2 * var(--pad)) / 3.46) / 0.72 var(--display);
    letter-spacing: -0.06em;
    color: var(--lime);
    margin-left: -0.03em;
    white-space: nowrap;
  }
  .small {
    margin: 0;
    padding: 18px 0 calc(24px + env(safe-area-inset-bottom));
    border-top: 2px solid var(--ink);
    font-size: 11px;
    color: var(--dim);
    max-width: 90ch;
  }
  @media (max-width: 640px) {
    .cols {
      grid-template-columns: 1fr 1fr;
    }
    .cols > div:nth-child(2) {
      grid-column: 1 / -1;
      grid-row: 2;
    }
  }
</style>
