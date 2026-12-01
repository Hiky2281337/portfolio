<script>
  import { tick } from 'svelte';
  import { DAYS, PRICES } from '../lib/data.js';

  const money = (n) => '₴' + n.toLocaleString('en-US');

  let kind = $state('weekend');
  let day = $state('sat');
  let qty = $state(1);
  let name = $state('');
  let email = $state('');
  let tried = $state(false);
  let ticket = $state(null);
  let doneEl;

  const unit = $derived(kind === 'weekend' ? PRICES.weekend : PRICES.day);
  const total = $derived(unit * qty);
  const nameErr = $derived(name.trim().length < 2 ? 'Write the name that goes on the ticket.' : '');
  const emailErr = $derived(
    !email.trim() ? 'Write an email for the ticket.' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) ? 'This email looks incomplete.' : ''
  );

  function code() {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = '';
    for (let i = 0; i < 6; i++) s += abc[Math.floor(Math.random() * abc.length)];
    return `SH27-${kind === 'weekend' ? 'WE' : day.toUpperCase()}-${s}`;
  }

  // A decorative barcode drawn from the ticket code, not a scannable one.
  function bars(str) {
    const out = [];
    let x = 0;
    for (const ch of str + str) {
      const c = ch.charCodeAt(0);
      for (let k = 0; k < 3; k++) {
        const w = 1 + ((c >> k) & 3) % 3;
        const gap = 1 + ((c >> (k + 2)) & 1);
        out.push([x, w]);
        x += w + gap;
      }
    }
    return { out, width: x };
  }

  async function submit(e) {
    e.preventDefault();
    tried = true;
    if (nameErr || emailErr) {
      await tick();
      document.querySelector('.tk [aria-invalid="true"]')?.focus();
      return;
    }
    const c = code();
    ticket = {
      code: c,
      name: name.trim(),
      kind,
      qty,
      total,
      when: kind === 'weekend' ? '17–19 July 2027' : `${DAYS.find((d) => d.id === day).name}, ${DAYS.find((d) => d.id === day).date} 2027`,
      bars: bars(c),
    };
    await tick();
    doneEl?.focus();
  }

  async function again() {
    ticket = null;
    tried = false;
    qty = 1;
    await tick();
    document.querySelector('.tk input[name="kind"]:checked')?.focus();
  }
</script>

<section class="sec" id="tickets" aria-labelledby="tk-h">
  <div class="wrap">
    <div class="sec__top"><span class="label">04 / Tickets</span><span class="label">Tier 2 on sale</span></div>
    <h2 class="h2" id="tk-h">Tickets</h2>

    <ol class="tiers" aria-label="Price tiers for a weekend pass">
      <li class="gone"><span class="label">Tier 1</span><b>{money(2400)}</b><span>Sold out</span></li>
      <li class="now"><span class="label">Tier 2</span><b>{money(PRICES.weekend)}</b><span>On sale now</span></li>
      <li><span class="label">Tier 3</span><b>{money(PRICES.nextWeekend)}</b><span>From 1 May</span></li>
    </ol>

    {#if !ticket}
      <form class="tk" onsubmit={submit} novalidate>
        <fieldset class="kinds">
          <legend class="label">Pass</legend>
          <label class="kind">
            <input type="radio" name="kind" value="weekend" bind:group={kind} />
            <span class="kind__box">
              <b>Weekend</b>
              <span>All three nights, both stages</span>
              <em>{money(PRICES.weekend)}</em>
            </span>
          </label>
          <label class="kind">
            <input type="radio" name="kind" value="day" bind:group={kind} />
            <span class="kind__box">
              <b>One night</b>
              <span>Pick the night below</span>
              <em>{money(PRICES.day)}</em>
            </span>
          </label>
        </fieldset>

        {#if kind === 'day'}
          <fieldset class="nights">
            <legend class="label">Night</legend>
            {#each DAYS as d}
              <label class="chip">
                <input type="radio" name="day" value={d.id} bind:group={day} />
                <span>{d.short} {d.date}</span>
              </label>
            {/each}
          </fieldset>
        {/if}

        <div class="row">
          <div class="qty">
            <span class="label" id="qty-l">Tickets</span>
            <div class="stepper" role="group" aria-labelledby="qty-l">
              <button type="button" onclick={() => (qty = Math.max(1, qty - 1))} disabled={qty <= 1} aria-label="One fewer ticket">−</button>
              <output aria-live="polite">{qty}</output>
              <button type="button" onclick={() => (qty = Math.min(6, qty + 1))} disabled={qty >= 6} aria-label="One more ticket">+</button>
            </div>
            <span class="hint qty__sum" aria-hidden="true">{qty} × {money(unit)} = <b>{money(total)}</b></span>
            <span class="hint">Up to 6 per order</span>
          </div>
          <div class="field">
            <label class="label" for="tk-name">Name on the ticket</label>
            <input id="tk-name" autocomplete="name" bind:value={name} aria-invalid={tried && !!nameErr} aria-describedby="tk-name-e" />
            <span class="err" id="tk-name-e">{tried ? nameErr : ''}</span>
          </div>
          <div class="field">
            <label class="label" for="tk-email">Email</label>
            <input id="tk-email" type="email" inputmode="email" autocomplete="email" bind:value={email} aria-invalid={tried && !!emailErr} aria-describedby="tk-email-e" />
            <span class="err" id="tk-email-e">{tried ? emailErr : ''}</span>
          </div>
        </div>

        <div class="pay">
          <p class="total"><span class="label">Total</span><b>{money(total)}</b><span class="hint">{qty} × {money(unit)}</span></p>
          <button class="btn btn--lime pay__btn" type="submit">Get {qty > 1 ? `${qty} tickets` : 'the ticket'} <span aria-hidden="true">→</span></button>
        </div>
        <p class="hint demo">Demo checkout: no payment is taken and nothing is sent anywhere.</p>
      </form>
    {:else}
      <div class="done" tabindex="-1" bind:this={doneEl} aria-labelledby="done-h">
        <h3 class="done__h" id="done-h">You're in, {ticket.name}.</h3>
        <article class="ticket" aria-label="Your ticket">
          <div class="ticket__main">
            <span class="ticket__brand">ШУМ / SHUM 2027</span>
            <span class="ticket__kind">{ticket.kind === 'weekend' ? 'Weekend pass' : 'One night'}{ticket.qty > 1 ? ` × ${ticket.qty}` : ''}</span>
            <dl>
              <div><dt class="label">Holder</dt><dd>{ticket.name}</dd></div>
              <div><dt class="label">When</dt><dd>{ticket.when}</dd></div>
              <div><dt class="label">Gates</dt><dd>18:00, north gate</dd></div>
              <div><dt class="label">Paid</dt><dd>{money(ticket.total)} (demo)</dd></div>
            </dl>
          </div>
          <div class="ticket__stub">
            <svg viewBox="0 0 {ticket.bars.width} 40" preserveAspectRatio="none" aria-hidden="true">
              {#each ticket.bars.out as [x, w]}<rect {x} y="0" width={w} height="40" />{/each}
            </svg>
            <span class="ticket__code">{ticket.code}</span>
          </div>
        </article>
        <p class="hint">In a real shop the ticket would now be in your inbox. This one exists only on this page.</p>
        <button class="btn" onclick={again}>Start again</button>
      </div>
    {/if}
  </div>
</section>

<style>
  .tiers {
    list-style: none;
    margin: clamp(28px, 4vw, 48px) 0 28px;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    border: 2px solid var(--ink);
  }
  .tiers li {
    display: grid;
    gap: 4px;
    padding: 14px 16px;
  }
  .tiers li + li {
    border-left: 2px solid var(--ink);
  }
  .tiers b {
    font: 800 clamp(18px, 2.2vw, 30px) / 1 var(--display);
  }
  .tiers span:last-child {
    font-size: 11px;
    color: var(--dim);
  }
  .tiers .gone b {
    text-decoration: line-through;
    text-decoration-thickness: 3px;
    color: var(--dim);
  }
  .tiers .now {
    background: var(--lime);
    color: var(--on-lime);
  }
  .tiers .now span {
    color: var(--on-lime);
  }

  .tk {
    display: grid;
    gap: 24px;
  }
  fieldset {
    border: 0;
    margin: 0;
    padding: 0;
  }
  legend {
    padding: 0;
    margin-bottom: 10px;
  }
  .kinds {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  .kinds legend {
    grid-column: 1 / -1;
  }
  .kind,
  .chip {
    position: relative;
    cursor: pointer;
  }
  .kind input,
  .chip input {
    position: absolute;
    opacity: 0;
    inset: 0;
    margin: 0;
    cursor: pointer;
  }
  .kind__box {
    display: grid;
    gap: 6px;
    height: 100%;
    padding: 18px;
    border: 2px solid rgba(242, 240, 233, 0.4);
    transition:
      border-color 0.2s,
      box-shadow 0.2s,
      transform 0.15s;
  }
  .kind__box b {
    font: 800 clamp(22px, 2.6vw, 34px) / 1 var(--display);
    text-transform: uppercase;
    letter-spacing: -0.02em;
  }
  .kind__box span {
    color: var(--dim);
    font-size: 12px;
  }
  .kind__box em {
    font-style: normal;
    font: 500 18px/1 var(--display);
    margin-top: 6px;
  }
  .kind input:checked + .kind__box {
    border-color: var(--lime);
    box-shadow: 4px 4px 0 var(--lime);
    transform: translate(-2px, -2px);
  }
  .kind input:focus-visible + .kind__box,
  .chip input:focus-visible + span {
    outline: 2px solid var(--lime);
    outline-offset: 3px;
  }

  .nights {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .nights legend {
    width: 100%;
  }
  .chip span {
    display: flex;
    align-items: center;
    min-height: 44px;
    padding: 0 16px;
    border: 2px solid rgba(242, 240, 233, 0.4);
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .chip input:checked + span {
    background: var(--ink);
    color: var(--bg);
    border-color: var(--ink);
  }

  .row {
    display: grid;
    grid-template-columns: auto 1fr 1fr;
    gap: 20px;
    align-items: start;
  }
  .qty,
  .field {
    display: grid;
    gap: 8px;
  }
  .stepper {
    display: flex;
    border: 2px solid var(--ink);
    width: max-content;
  }
  .stepper button {
    width: 48px;
    height: 48px;
    font: 500 22px/1 var(--display);
  }
  .stepper button:disabled {
    color: var(--dim);
    opacity: 0.5;
    cursor: default;
  }
  @media (hover: hover) {
    .stepper button:not(:disabled):hover {
      background: var(--lime);
      color: var(--on-lime);
    }
  }
  .stepper output {
    display: grid;
    place-items: center;
    min-width: 48px;
    border-inline: 2px solid var(--ink);
    font: 800 20px/1 var(--display);
  }
  .field input {
    height: 52px;
    padding: 0 14px;
    background: var(--bg-2);
    border: 2px solid var(--line);
    border-radius: 0;
    font-size: 16px;
    outline: none;
    transition: border-color 0.2s;
  }
  .field input:focus {
    border-color: var(--lime);
  }
  .field input[aria-invalid='true'] {
    border-color: #ff6b4a;
  }
  .err {
    min-height: 1.4em;
    font-size: 11px;
    color: #ff8a6e;
  }
  .hint {
    font-size: 11px;
    color: var(--dim);
  }

  .pay {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    padding: 20px 0;
    border-block: 2px solid var(--ink);
  }
  .total {
    display: grid;
    gap: 4px;
    margin: 0;
  }
  .total b {
    font: 800 clamp(34px, 5vw, 64px) / 1 var(--display);
    letter-spacing: -0.03em;
  }
  .pay__btn {
    min-height: 56px;
    padding-inline: 28px;
  }
  .demo {
    margin: -8px 0 0;
  }

  .qty__sum {
    color: var(--ink);
  }
  .qty__sum b {
    color: var(--lime);
    font-weight: 600;
  }
  .done {
    scroll-margin-top: calc(var(--head) + 24px);
    display: grid;
    gap: 22px;
    justify-items: start;
    outline: none;
  }
  .done__h {
    margin: 0;
    font: 800 clamp(26px, 4vw, 48px) / 1 var(--display);
    text-transform: uppercase;
    letter-spacing: -0.03em;
  }
  .ticket {
    display: grid;
    grid-template-columns: 1fr 260px;
    width: min(100%, 820px);
    background: var(--ink);
    color: var(--bg);
    animation: print 0.6s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }
  @keyframes print {
    from {
      clip-path: inset(0 0 100% 0);
      transform: translateY(-12px);
    }
    to {
      clip-path: inset(0 0 0 0);
      transform: none;
    }
  }
  .ticket__main {
    display: grid;
    gap: 12px;
    padding: 24px;
  }
  .ticket__brand {
    font: 400 11px/1 var(--mono);
    letter-spacing: 0.1em;
  }
  .ticket__kind {
    font: 900 clamp(26px, 4vw, 44px) / 0.95 var(--display);
    text-transform: uppercase;
    letter-spacing: -0.03em;
  }
  .ticket dl {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px 20px;
    margin: 8px 0 0;
  }
  .ticket dt {
    color: #5d5b55;
  }
  .ticket dd {
    margin: 2px 0 0;
    font-size: 13px;
  }
  .ticket__stub {
    display: grid;
    align-content: center;
    gap: 10px;
    padding: 24px;
    background: var(--lime);
    border-left: 3px dashed var(--bg);
  }
  .ticket__stub svg {
    width: 100%;
    height: 72px;
    fill: var(--bg);
  }
  .ticket__code {
    font: 600 12px/1 var(--mono);
    letter-spacing: 0.06em;
  }

  @media (max-width: 900px) {
    .row {
      grid-template-columns: 1fr;
    }
  }
  @media (max-width: 640px) {
    .tiers li {
      padding: 10px;
    }
    .tiers b {
      font-size: 16px;
    }
    .kinds {
      grid-template-columns: 1fr;
    }
    .kind__box {
      grid-template-columns: 1fr auto;
      align-items: center;
      padding: 14px 16px;
    }
    .kind__box b {
      font-size: 22px;
    }
    .kind__box span {
      grid-row: 2;
    }
    .kind__box em {
      grid-row: 1 / 3;
      grid-column: 2;
      margin: 0;
    }
    .nights {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
    }
    .chip span {
      justify-content: center;
      padding: 0 6px;
      font-size: 11px;
    }
    .pay {
      flex-direction: column;
      align-items: stretch;
    }
    .ticket {
      grid-template-columns: 1fr;
    }
    .ticket__stub {
      border-left: 0;
      border-top: 3px dashed var(--bg);
    }
  }
</style>
