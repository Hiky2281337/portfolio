<script>
  // The act's 16-step pattern as a grid. While it plays, the current step lights up.
  import { player } from '../lib/player.svelte.js';

  let { artist } = $props();
  const pt = artist.pattern;
  const drum = (s, open) => [...s].map((c) => (c === 'x' ? 1 : c === 'o' ? 2 : 0));
  const tone = (arr) => arr.map((t) => (t ? (t.acc ? 2 : 1) : 0));

  const lanes = [
    ['Kick', drum(pt.kick)],
    ['Hats', drum(pt.hat)],
    ['Clap', drum(pt.clap)],
    pt.bass && ['Bass', tone(pt.bass)],
    pt.acid && ['Acid', tone(pt.acid)],
    pt.stab && ['Chord', tone(pt.stab)],
  ].filter((l) => l && l[1].some(Boolean));

  const live = $derived(player.on && player.artist === artist.id);
</script>

<div class="seq" class:live role="img" aria-label="Pattern for {artist.name}: {lanes.map((l) => l[0].toLowerCase()).join(', ')}, 16 steps at {pt.bpm} BPM">
  {#each lanes as [name, cells]}
    <span class="seq__name" aria-hidden="true">{name}</span>
    {#each cells as c, i}
      <span class="cell" class:on={c} class:acc={c === 2} class:beat={i % 4 === 0} class:now={live && player.step === i} aria-hidden="true"></span>
    {/each}
  {/each}
</div>

<style>
  .seq {
    display: grid;
    grid-template-columns: 52px repeat(16, minmax(0, 1fr));
    gap: 3px;
    align-items: center;
  }
  .seq__name {
    font: 400 11px/1 var(--mono);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--dim);
  }
  .cell {
    aspect-ratio: 1;
    max-height: 26px;
    border: 1px solid var(--line);
    transition: background-color 0.08s;
  }
  .cell.beat {
    border-color: rgba(242, 240, 233, 0.38);
  }
  .cell.on {
    background: var(--ink);
    border-color: var(--ink);
  }
  .cell.acc {
    background: var(--lime);
    border-color: var(--lime);
  }
  .live .cell.now {
    background: rgba(212, 255, 58, 0.35);
    border-color: var(--lime);
  }
  .live .cell.on.now {
    background: var(--lime);
    outline: 2px solid var(--ink);
    outline-offset: -2px;
  }
  @media (max-width: 520px) {
    .seq {
      grid-template-columns: 44px repeat(16, minmax(0, 1fr));
      gap: 2px;
    }
  }
</style>
