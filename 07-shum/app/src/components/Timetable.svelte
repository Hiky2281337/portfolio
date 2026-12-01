<script>
  import { ARTISTS, DAYS, STAGES } from '../lib/data.js';
  import { player, play, stop } from '../lib/player.svelte.js';

  const KEY = 'shum-plan';
  let day = $state('fri');
  let only = $state(false);
  let plan = $state(load());

  function load() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch {
      return [];
    }
  }
  $effect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(plan));
    } catch {}
  });

  // Hours after midnight belong to the same night.
  const mins = (t) => {
    const [h, m] = t.split(':').map(Number);
    return (h < 12 ? h + 24 : h) * 60 + m;
  };
  const slots = $derived(ARTISTS.filter((a) => a.day === day).sort((a, b) => mins(a.start) - mins(b.start)));
  // The grid runs from the first set's hour to the end of the last set, in 30-minute rows.
  const first = $derived(Math.floor(Math.min(...slots.map((a) => mins(a.start))) / 60) * 60);
  const last = $derived(Math.ceil(Math.max(...slots.map((a) => mins(a.end))) / 60) * 60);
  const hours = $derived(
    Array.from({ length: (last - first) / 60 }, (_, i) => `${String((first / 60 + i) % 24).padStart(2, '0')}:00`)
  );
  const row = (t) => (mins(t) - first) / 30 + 2; // row 1 is the stage header

  function star(id) {
    plan = plan.includes(id) ? plan.filter((x) => x !== id) : [...plan, id];
  }

  let tabs = [];
  function key(e, i) {
    const n = DAYS.length;
    const j = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (j < 0) return;
    e.preventDefault();
    day = DAYS[j].id;
    tabs[j].focus();
  }
</script>

<section class="sec" id="timetable" aria-labelledby="tt-h">
  <div class="wrap">
    <div class="sec__top"><span class="label">02 / Timetable</span><span class="label">Gates 18:00 every night</span></div>
    <h2 class="h2" id="tt-h">Timetable</h2>
    <p class="lede">Star the sets you want to catch. Your plan stays on this device; nobody else sees it.</p>

    <div class="bar">
      <div class="tabs" role="tablist" aria-label="Day">
        {#each DAYS as d, i}
          <button
            role="tab"
            id="tab-{d.id}"
            aria-selected={day === d.id}
            aria-controls="tt-panel"
            tabindex={day === d.id ? 0 : -1}
            bind:this={tabs[i]}
            onclick={() => (day = d.id)}
            onkeydown={(e) => key(e, i)}
          >
            <b>{d.short}</b><span>{d.date}</span>
          </button>
        {/each}
      </div>
      <button class="mine" aria-pressed={only} onclick={() => (only = !only)}>
        <span class="box" aria-hidden="true"></span>My plan only <span class="count">({plan.length})</span>
      </button>
    </div>

    <div class="tt" id="tt-panel" role="tabpanel" aria-labelledby="tab-{day}" style="--rows: {hours.length * 2}">
      <div class="axis" aria-hidden="true">
        <span class="label stage-h" style="grid-column: 2">Hall · {STAGES.hall.note}</span>
        <span class="label stage-h" style="grid-column: 3">Yard · {STAGES.yard.note}</span>
        {#each hours as h, i}
          <span class="hour" style="grid-row: {i * 2 + 2}">{h}</span>
          <span class="line" style="grid-row: {i * 2 + 2}"></span>
        {/each}
      </div>
      <ol class="slots">
        {#each slots as a (a.id)}
          {@const mine = plan.includes(a.id)}
          {@const live = player.on && player.artist === a.id}
          <li
            class="slot {a.stage}"
            class:mine
            class:out={only && !mine}
            style="--r: {row(a.start)} / {row(a.end)}; --c: {a.stage === 'hall' ? 2 : 3}"
          >
            <span class="slot__time">{a.start}–{a.end}</span>
            <span class="slot__name">{a.name}</span>
            <span class="slot__meta"><span class="tag">{STAGES[a.stage].name}</span>{a.style}</span>
            <span class="slot__tools">
              {#if player.supported}
                <button class="tool" onclick={() => (live ? stop() : play(a.id))} aria-label="{live ? 'Stop' : 'Play'} {a.name}">
                  {#if live}<span class="sq"></span>{:else}<span class="tri"></span>{/if}
                </button>
              {/if}
              <button class="tool star" aria-pressed={mine} onclick={() => star(a.id)} aria-label="Add {a.name} to my plan">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8z" /></svg>
              </button>
            </span>
          </li>
        {/each}
      </ol>
      {#if only && !slots.some((a) => plan.includes(a.id))}
        <p class="empty">Nothing starred on {DAYS.find((d) => d.id === day).name} yet. <button class="empty__all" onclick={() => (only = false)}>Show all sets</button></p>
      {/if}
    </div>
  </div>
</section>

<style>
  .bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    margin: clamp(28px, 4vw, 48px) 0 24px;
  }
  .tabs {
    display: flex;
    border: 2px solid var(--ink);
  }
  [role='tab'] {
    display: grid;
    gap: 2px;
    min-width: 108px;
    padding: 10px 18px;
    text-align: left;
    transition: background-color 0.2s;
  }
  [role='tab'] + [role='tab'] {
    border-left: 2px solid var(--ink);
  }
  [role='tab'] b {
    font: 800 20px/1 var(--display);
    text-transform: uppercase;
  }
  [role='tab'] span {
    font-size: 11px;
    color: var(--dim);
  }
  [role='tab'][aria-selected='true'] {
    background: var(--ink);
    color: var(--bg);
  }
  [role='tab'][aria-selected='true'] span {
    color: #4a4945;
  }
  @media (hover: hover) {
    [role='tab'][aria-selected='false']:hover {
      background: var(--bg-2);
    }
  }

  .mine {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    font-size: 12px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .box {
    width: 18px;
    height: 18px;
    border: 2px solid var(--ink);
    display: grid;
    place-items: center;
  }
  .mine[aria-pressed='true'] .box {
    background: var(--lime);
    border-color: var(--lime);
  }
  .mine[aria-pressed='true'] .box::after {
    content: '';
    width: 8px;
    height: 4px;
    border: solid var(--on-lime);
    border-width: 0 0 2px 2px;
    transform: rotate(-45deg) translate(1px, -1px);
  }
  .count {
    color: var(--dim);
  }

  /* Desktop: a real time grid, two stages side by side, 30-minute rows. */
  .tt {
    position: relative;
    display: grid;
    grid-template-columns: 64px 1fr 1fr;
    grid-template-rows: 44px repeat(var(--rows), 34px);
    column-gap: 10px;
  }
  .axis,
  .slots {
    display: contents;
  }
  .slots {
    list-style: none;
  }
  .stage-h {
    grid-row: 1;
    align-self: center;
    color: var(--ink);
  }
  .hour {
    grid-column: 1;
    font-size: 11px;
    color: var(--dim);
    transform: translateY(-0.7em);
  }
  .line {
    grid-column: 2 / 4;
    border-top: 1px solid var(--line);
  }

  .slot {
    grid-row: var(--r);
    grid-column: var(--c);
    position: relative;
    z-index: 1;
    display: grid;
    align-content: start;
    gap: 6px;
    margin: 3px 0;
    padding: 12px 14px;
    border: 2px solid var(--ink);
    background: var(--bg);
    transition: opacity 0.2s;
  }
  .slot.hall {
    background: var(--bg-2);
  }
  .slot.mine {
    border-color: var(--lime);
    box-shadow: 4px 4px 0 var(--lime);
  }
  .slot.out {
    opacity: 0.22;
  }
  .slot__time {
    font-size: 11px;
    color: var(--dim);
  }
  .slot__name {
    font: 800 clamp(20px, 2vw, 30px) / 1 var(--display);
    text-transform: uppercase;
    letter-spacing: -0.03em;
    padding-right: 96px;
  }
  .slot__meta {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 11px;
    color: var(--dim);
  }
  .tag {
    padding: 2px 6px;
    border: 1px solid currentColor;
    color: var(--ink);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-size: 11px;
  }
  .empty__all {
    margin-left: 6px;
    min-height: 44px;
    color: var(--lime);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .hall .tag {
    color: var(--lime);
  }
  .slot__tools {
    position: absolute;
    top: 8px;
    right: 8px;
    display: flex;
    gap: 4px;
  }
  .tool {
    width: 44px;
    height: 44px;
    display: grid;
    place-items: center;
  }
  .tool svg {
    width: 20px;
    height: 20px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
  }
  .star[aria-pressed='true'] svg {
    fill: var(--lime);
    stroke: var(--lime);
  }
  .tri {
    width: 11px;
    height: 13px;
    background: currentColor;
    clip-path: polygon(0 0, 100% 50%, 0 100%);
  }
  .sq {
    width: 11px;
    height: 11px;
    background: var(--lime);
  }
  @media (hover: hover) {
    .tool:hover {
      color: var(--lime);
    }
  }
  .empty {
    grid-column: 2 / 4;
    grid-row: 2 / 4;
    align-self: center;
    justify-self: center;
    z-index: 2;
    margin: 0;
    padding: 10px 14px;
    background: var(--bg);
    border: 1px dashed var(--dim);
    color: var(--dim);
  }

  /* Phones and tablets: a plain list in time order. */
  @media (max-width: 900px) {
    .tt {
      display: block;
    }
    .axis {
      display: none;
    }
    .slots {
      display: grid;
      gap: 10px;
      margin: 0;
      padding: 0;
    }
    .slot {
      grid-row: auto;
      grid-column: auto;
      margin: 0;
      padding: 14px 104px 14px 14px;
      min-height: 96px;
    }
    .slot__name {
      padding-right: 0;
      font-size: clamp(20px, 6vw, 28px);
    }
    .slot.out {
      display: none;
    }
    .empty {
      margin-top: 4px;
    }
  }
  @media (max-width: 520px) {
    .tabs {
      width: 100%;
    }
    [role='tab'] {
      flex: 1;
      min-width: 0;
      padding: 10px 12px;
    }
    .bar {
      gap: 8px;
    }
  }
</style>
