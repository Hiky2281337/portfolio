<script>
  import { player, toggle, synth } from '../lib/player.svelte.js';
  import { byId } from '../lib/data.js';

  const links = [
    ['#lineup', 'Line-up'],
    ['#timetable', 'Timetable'],
    ['#venue', 'Venue'],
    ['#faq', 'FAQ'],
  ];

  let scrolled = $state(false);
  let tucked = $state(false);
  let bars = $state([0.35, 0.7, 0.5, 0.85]);
  let menu;

  $effect(() => {
    // Phones held sideways have little height: the header slides away while reading
    // down and comes back on the way up.
    const short = matchMedia('(max-height: 500px) and (orientation: landscape)');
    let last = scrollY;
    const on = () => {
      const y = scrollY, d = y - last;
      scrolled = y > 24;
      if (!short.matches || y < 120) tucked = false;
      else if (d > 6) tucked = true;
      else if (d < -6) tucked = false;
      if (Math.abs(d) > 6) last = y;
    };
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  });

  // The four bars in the sound button follow the music while it plays.
  $effect(() => {
    if (!player.on || !synth.analyser) {
      bars = [0.35, 0.7, 0.5, 0.85];
      return;
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const buf = new Uint8Array(synth.analyser.frequencyBinCount);
    let raf;
    const loop = () => {
      synth.analyser.getByteFrequencyData(buf);
      bars = [2, 9, 30, 90].map((i) => Math.max(0.15, buf[i] / 255));
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  });

  function go(e) {
    menu.close();
  }
</script>

<header class="head" class:scrolled class:tucked onfocusin={() => (tucked = false)}>
  <a class="logo" href="#top" aria-label="SHUM, back to the top">
    <span class="logo__mark" aria-hidden="true">ШУМ</span>
    <span class="logo__year">2027</span>
  </a>

  <nav class="nav" aria-label="Sections">
    {#each links as [href, text]}<a {href}>{text}</a>{/each}
  </nav>

  <div class="head__end">
    {#if player.supported}
      <button
        class="sound"
        class:on={player.on}
        onclick={toggle}
        aria-pressed={player.on}
        aria-label="Sound"
        title={player.on ? `Playing ${byId[player.artist].name}` : 'Turn the sound on'}
      >
        <span class="eq" aria-hidden="true">
          {#each bars as b}<i style="transform: scaleY({b})"></i>{/each}
        </span>
        <span class="sound__text" aria-hidden="true">{player.on ? 'Sound on' : 'Sound off'}</span>
      </button>
    {/if}
    <a class="btn btn--lime head__cta" href="#tickets">Tickets</a>
    <button class="burger" onclick={() => menu.showModal()} aria-haspopup="dialog">
      <span aria-hidden="true"><i></i><i></i></span>
      <span class="sr-only">Menu</span>
    </button>
  </div>
</header>

<dialog class="menu" bind:this={menu} aria-label="Menu">
  <div class="menu__top">
    <span class="logo__mark" aria-hidden="true">ШУМ</span>
    <button class="menu__close" onclick={() => menu.close()}>Close</button>
  </div>
  <nav aria-label="Sections">
    {#each [...links, ['#tickets', 'Tickets']] as [href, text], i}
      <a {href} onclick={go}><span class="label">0{i + 1}</span>{text}</a>
    {/each}
  </nav>
  <p class="label menu__foot">17–19 July 2027 · Podil, Kyiv</p>
</dialog>

<style>
  .head {
    position: fixed;
    inset: 0 0 auto;
    z-index: 20;
    height: var(--head);
    display: flex;
    align-items: center;
    gap: 24px;
    padding-inline: var(--pad);
    padding-top: env(safe-area-inset-top);
    box-sizing: content-box;
    border-bottom: 2px solid transparent;
    transition:
      background-color 0.25s ease,
      border-color 0.25s ease,
      transform 0.3s ease;
  }
  .head.tucked {
    transform: translateY(-100%);
  }
  .head.scrolled {
    background: var(--bg);
    border-bottom-color: var(--ink);
  }

  .logo {
    display: flex;
    align-items: baseline;
    gap: 8px;
    text-decoration: none;
    margin-right: auto;
  }
  .logo__mark {
    font: 900 22px/1 var(--display);
    letter-spacing: -0.02em;
  }
  .logo__year {
    font: 400 11px/1 var(--mono);
    color: var(--lime);
  }

  .nav {
    display: flex;
    gap: 28px;
  }
  .nav a {
    font: 400 12px/1 var(--mono);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    text-decoration: none;
    padding-block: 10px;
    background: linear-gradient(var(--lime), var(--lime)) 0 100% / 0 2px no-repeat;
    transition: background-size 0.25s ease;
  }
  .nav a:hover {
    background-size: 100% 2px;
  }

  .head__end {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .head__cta {
    min-height: 44px;
    height: 44px;
    padding-inline: 16px;
  }

  .sound {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 44px;
    padding: 0 14px;
    border: 2px solid var(--ink);
    font: 400 11px/1 var(--mono);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    transition:
      background-color 0.2s,
      color 0.2s;
  }
  .sound.on {
    border-color: var(--lime);
    color: var(--lime);
  }
  .eq {
    display: flex;
    align-items: flex-end;
    gap: 2px;
    height: 14px;
  }
  .eq i {
    width: 3px;
    height: 14px;
    background: currentColor;
    transform-origin: bottom;
  }
  .sound:not(.on) .eq i {
    opacity: 0.55;
  }

  .burger {
    display: none;
    width: 44px;
    height: 44px;
    place-items: center;
  }
  .burger span {
    display: grid;
    gap: 6px;
  }
  .burger i {
    display: block;
    width: 22px;
    height: 2px;
    background: var(--ink);
  }

  .menu {
    position: fixed;
    inset: 0;
    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    margin: 0;
    padding: calc(env(safe-area-inset-top) + 8px) var(--pad) calc(env(safe-area-inset-bottom) + 24px);
    border: 0;
    background: var(--bg);
    color: var(--ink);
    flex-direction: column;
  }
  .menu[open] {
    display: flex;
  }
  .menu::backdrop {
    background: var(--bg);
  }
  .menu__top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: var(--head);
    border-bottom: 2px solid var(--ink);
  }
  .menu__close {
    height: 44px;
    padding: 0 4px;
    font: 400 12px/1 var(--mono);
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .menu nav {
    display: grid;
    margin-top: 12px;
  }
  .menu nav a {
    display: flex;
    align-items: baseline;
    gap: 14px;
    padding-block: 12px;
    border-bottom: 1px solid var(--line);
    font: 800 clamp(30px, 10vw, 56px) / 1 var(--display);
    text-transform: uppercase;
    letter-spacing: -0.03em;
    text-decoration: none;
  }
  .menu nav a:last-child {
    color: var(--lime);
  }
  .menu__foot {
    margin-top: auto;
  }

  @media (max-width: 860px) {
    .nav {
      display: none;
    }
    .burger {
      display: grid;
    }
  }
  @media (max-height: 500px) and (orientation: landscape) {
    .sound__text {
      display: none;
    }
    .menu nav {
      grid-template-columns: 1fr 1fr;
      column-gap: 24px;
    }
    .menu nav a {
      font-size: clamp(22px, 8vh, 34px);
      padding-block: 10px;
    }
  }
  @media (max-width: 520px) {
    .head {
      gap: 8px;
    }
    .head__end {
      gap: 6px;
    }
    .sound {
      width: 44px;
      height: 44px;
      padding: 0;
      justify-content: center;
    }
    .sound__text {
      display: none;
    }
    .head__cta {
      padding-inline: 12px;
    }
  }
</style>
