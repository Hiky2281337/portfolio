<script>
  import { fly } from 'svelte/transition';
  import { player, stop, next } from '../lib/player.svelte.js';
  import { byId } from '../lib/data.js';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const a = $derived(byId[player.artist]);
</script>

{#if player.on}
  <div class="np" role="region" aria-label="Now playing" transition:fly={{ y: 80, duration: reduce ? 0 : 260 }}>
    <button class="np__btn" onclick={stop} aria-label="Stop the sound"><span class="sq" aria-hidden="true"></span></button>
    <div class="np__info">
      <span class="np__name">{a.name}</span>
      <span class="np__meta">{a.pattern.bpm} BPM · {a.style}</span>
    </div>
    <div class="np__steps" aria-hidden="true">
      {#each Array(16) as _, i}<i class:now={player.step === i} class:beat={i % 4 === 0}></i>{/each}
    </div>
    <button class="np__btn np__next" onclick={() => next(1)} aria-label="Next act">
      <span class="label">Next</span><span aria-hidden="true">→</span>
    </button>
  </div>
{/if}

<style>
  .np {
    position: fixed;
    inset: auto 0 0;
    z-index: 15;
    display: flex;
    align-items: center;
    gap: 14px;
    height: calc(var(--np) + env(safe-area-inset-bottom));
    padding: 0 var(--pad) env(safe-area-inset-bottom);
    background: var(--bg);
    border-top: 2px solid var(--lime);
  }
  .np__btn {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-width: 44px;
    height: 44px;
    border: 2px solid var(--ink);
  }
  .np__next {
    padding: 0 12px;
  }
  .np__next .label {
    color: var(--ink);
  }
  .sq {
    width: 12px;
    height: 12px;
    background: var(--lime);
  }
  .np__info {
    display: grid;
    min-width: 0;
    flex: 1;
  }
  .np__name {
    font: 800 17px/1.15 var(--display);
    text-transform: uppercase;
    letter-spacing: -0.02em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .np__meta {
    font-size: 11px;
    color: var(--dim);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .np__steps {
    display: grid;
    grid-template-columns: repeat(16, 12px);
    gap: 3px;
  }
  .np__steps i {
    height: 12px;
    border: 1px solid var(--line);
  }
  .np__steps i.beat {
    border-color: rgba(242, 240, 233, 0.45);
  }
  .np__steps i.now {
    background: var(--lime);
    border-color: var(--lime);
  }
  @media (max-width: 640px) {
    .np {
      gap: 10px;
    }
    .np__steps {
      display: none;
    }
    .np__next .label {
      display: none;
    }
  }
</style>
