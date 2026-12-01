<script>
  import { ARTISTS, DAYS, STAGES } from '../lib/data.js';
  import { player, play, stop } from '../lib/player.svelte.js';
  import { tick } from 'svelte';
  import Pattern from './Pattern.svelte';

  let open = $state(null);
  let snap = $state(null); // the act that closes instantly, so the page does not jump
  const dayName = Object.fromEntries(DAYS.map((d) => [d.id, d]));
  const pad = (n) => String(n).padStart(2, '0');

  // Opening an act closes the one before it. If that one sat above, the page would
  // shift up under the finger, so close it at once and keep the tapped row in place.
  async function flip(id, e) {
    const row = e.currentTarget;
    const before = row.getBoundingClientRect().top;
    snap = open !== id ? open : null;
    open = open === id ? null : id;
    await tick();
    const shift = row.getBoundingClientRect().top - before;
    if (Math.abs(shift) > 1) scrollBy({ top: shift, behavior: 'instant' });
    requestAnimationFrame(() => (snap = null));
  }
</script>

<section class="sec" id="lineup" aria-labelledby="lineup-h">
  <div class="wrap">
    <div class="sec__top"><span class="label">01 / Line-up</span><span class="label">10 acts · 3 nights</span></div>
    <h2 class="h2" id="lineup-h">Line-up</h2>
    <p class="lede">Open a name to see the pattern behind their set. Press play and your browser builds a sketch of it from scratch: no recordings, only oscillators and noise.</p>
  </div>

  <ol class="acts">
    {#each ARTISTS as a, i (a.id)}
      {@const isOpen = open === a.id}
      {@const live = player.on && player.artist === a.id}
      <li class="act" class:open={isOpen} class:live class:snap={snap === a.id}>
        <h3 class="act__h">
          <button class="act__row" aria-expanded={isOpen} aria-controls="act-{a.id}" onclick={(e) => flip(a.id, e)}>
            <span class="act__no">{pad(i + 1)}</span>
            <span class="act__name">{a.name}</span>
            <span class="act__meta">
              {#if live}<span class="act__live">Playing</span>{/if}
              {a.from} · {dayName[a.day].short} · {STAGES[a.stage].name}
            </span>
            <span class="act__icon" aria-hidden="true"></span>
          </button>
        </h3>
        <div class="act__panel" id="act-{a.id}" inert={!isOpen}>
          <div class="act__inner">
            <div class="act__body">
              <figure class="act__img">
                <img src="media/{a.img}-s.webp" srcset="media/{a.img}-s.webp 640w, media/{a.img}.webp 1280w" sizes="(min-width: 900px) 36vw, 100vw" width="640" height="360" alt="" loading="lazy" />
              </figure>
              <div class="act__text">
                <p class="act__bio">{a.bio}</p>
                <dl class="act__facts">
                  <div><dt class="label">Style</dt><dd>{a.style}</dd></div>
                  <div><dt class="label">Tempo</dt><dd>{a.pattern.bpm} BPM</dd></div>
                  <div><dt class="label">Plays</dt><dd>{dayName[a.day].name} night, {a.start}, {STAGES[a.stage].name}</dd></div>
                </dl>
                <Pattern artist={a} />
                {#if player.supported}
                  <button class="btn" class:btn--lime={!live} onclick={() => (live ? stop() : play(a.id))}>
                    {#if live}<span class="sq" aria-hidden="true"></span>Stop{:else}<span class="tri" aria-hidden="true"></span>Play a sketch of the set{/if}
                  </button>
                {/if}
              </div>
            </div>
          </div>
        </div>
      </li>
    {/each}
  </ol>
</section>

<style>
  .acts {
    list-style: none;
    margin: clamp(32px, 5vw, 64px) 0 0;
    padding: 0;
    border-top: 2px solid var(--ink);
  }
  .act {
    border-bottom: 1px solid var(--line);
  }
  .act__h {
    margin: 0;
    font-weight: inherit;
  }
  .act__row {
    width: 100%;
    display: grid;
    grid-template-columns: 48px 1fr auto 28px;
    align-items: center;
    gap: 16px;
    padding: 18px var(--pad);
    text-align: left;
    transition:
      background-color 0.2s ease,
      color 0.2s ease;
  }
  .act__no {
    font: 400 12px/1 var(--mono);
    color: var(--dim);
  }
  .act__name {
    font: 800 clamp(30px, 6.4vw, 92px) / 0.95 var(--display);
    letter-spacing: -0.035em;
    text-transform: uppercase;
    transition: transform 0.25s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  .act__meta {
    font: 400 12px/1.4 var(--mono);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--dim);
    text-align: right;
  }
  .act__live {
    display: inline-block;
    margin-right: 8px;
    padding: 3px 6px;
    background: var(--lime);
    color: var(--on-lime);
  }
  .act__icon {
    position: relative;
    width: 20px;
    height: 20px;
    justify-self: end;
  }
  .act__icon::before,
  .act__icon::after {
    content: '';
    position: absolute;
    inset: 9px 0 auto;
    height: 2px;
    background: currentColor;
    transition: transform 0.25s ease;
  }
  .act__icon::after {
    transform: rotate(90deg);
  }
  .open .act__icon::after {
    transform: rotate(0deg);
  }

  @media (hover: hover) {
    .act__row:hover {
      background: var(--lime);
      color: var(--on-lime);
    }
    .act__row:hover .act__no,
    .act__row:hover .act__meta {
      color: var(--on-lime);
    }
    .act__row:hover .act__name {
      transform: translateX(12px);
    }
  }
  .live .act__name {
    color: var(--lime);
  }
  @media (hover: hover) {
    .live .act__row:hover .act__name {
      color: var(--on-lime);
    }
  }

  .act__panel {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 0.35s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  .open .act__panel {
    grid-template-rows: 1fr;
  }
  .snap .act__panel {
    transition: none;
  }
  .act__inner {
    overflow: hidden;
    min-height: 0;
  }
  .act__body {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    gap: clamp(20px, 3vw, 48px);
    padding: 8px var(--pad) 36px calc(var(--pad) + 64px);
  }
  .act__img {
    margin: 0;
    border: 2px solid var(--ink);
    aspect-ratio: 16 / 9;
    overflow: hidden;
    background: var(--bg-2);
  }
  .act__img img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .act__text {
    display: grid;
    gap: 22px;
    align-content: start;
  }
  .act__bio {
    margin: 0;
    max-width: 52ch;
    font: 400 clamp(16px, 1.4vw, 19px) / 1.45 var(--display);
  }
  .act__facts {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 32px;
    margin: 0;
  }
  .act__facts div {
    display: grid;
    gap: 2px;
  }
  .act__facts dd {
    margin: 0;
  }
  .act__text .btn {
    justify-self: start;
  }
  .tri {
    width: 10px;
    height: 12px;
    background: currentColor;
    clip-path: polygon(0 0, 100% 50%, 0 100%);
  }
  .sq {
    width: 10px;
    height: 10px;
    background: currentColor;
  }

  @media (max-width: 860px) {
    .act__body {
      grid-template-columns: 1fr;
      padding-left: var(--pad);
    }
  }

  /* On phones the meta line drops under the name instead of squeezing beside it. */
  @media (max-width: 640px) {
    .act__row {
      grid-template-columns: 28px 1fr 22px;
      grid-template-areas:
        'no name icon'
        'no meta icon';
      gap: 6px 10px;
      padding-block: 16px;
    }
    .act__no {
      grid-area: no;
      align-self: start;
      padding-top: 8px;
    }
    .act__name {
      grid-area: name;
      font-size: clamp(26px, 8.4vw, 40px);
    }
    .act__meta {
      grid-area: meta;
      text-align: left;
      font-size: 11px;
    }
    .act__icon {
      grid-area: icon;
    }
    .act__body {
      padding: 4px var(--pad) 28px;
      gap: 20px;
    }
    .act__text .btn {
      justify-self: stretch;
    }
  }
  /* Phones held sideways: photo and pattern side by side, so Play stays on screen. */
  @media (max-height: 500px) and (orientation: landscape) {
    .act__body {
      grid-template-columns: minmax(0, 4fr) minmax(0, 7fr);
      padding: 4px var(--pad) 24px;
    }
    .act__img {
      align-self: start;
    }
    .act__text {
      gap: 14px;
    }
    .act__bio {
      font-size: 15px;
    }
  }
</style>
