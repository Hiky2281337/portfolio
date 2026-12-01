<script>
  import { player, toggle, synth } from '../lib/player.svelte.js';
  import { byId } from '../lib/data.js';

  let hero, video, glitch, scope;
  let tall = $state(false);
  let reduce = $state(false);
  let visible = true;

  // Gates open at 18:00 Kyiv time (UTC+3) on Friday 17 July 2027.
  const days = Math.max(0, Math.ceil((Date.UTC(2027, 6, 17, 15) - Date.now()) / 864e5));

  $effect(() => {
    const mq = matchMedia('(max-aspect-ratio: 4/5)');
    const rm = matchMedia('(prefers-reduced-motion: reduce)');
    const set = () => {
      tall = mq.matches;
      reduce = rm.matches;
    };
    set();
    mq.addEventListener('change', set);
    rm.addEventListener('change', set);
    return () => {
      mq.removeEventListener('change', set);
      rm.removeEventListener('change', set);
    };
  });

  // Play the loop only while the hero is on screen and motion is welcome.
  $effect(() => {
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (reduce) return video.pause();
      if (visible) video.play().catch(() => {});
      else video.pause();
    });
    io.observe(hero);
    if (reduce) video.pause();
    return () => io.disconnect();
  });

  // Glitch: horizontal slices of the video jump sideways for a moment.
  // With the sound on they land on beats 1 and 3; without it, every few seconds.
  // Never more than ~2 per second, never the whole frame.
  $effect(() => {
    if (reduce) return;
    const ctx = glitch.getContext('2d');
    const sc = scope.getContext('2d');
    let raf, W = 0, H = 0, SW = 0, SH = 0, dpr = 1;
    let events = [];
    let last = 0;
    let idleAt = performance.now() + 1800;
    let lastStep = -1;
    let dirty = false;
    let wave = null;

    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = glitch.clientWidth;
      H = glitch.clientHeight;
      glitch.width = W * dpr;
      glitch.height = H * dpr;
      SW = scope.clientWidth;
      SH = scope.clientHeight;
      scope.width = SW * dpr;
      scope.height = SH * dpr;
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(hero);

    const spawn = (now, strong) => {
      if (now - last < 420) return;
      last = now;
      const n = strong ? 3 + Math.floor(Math.random() * 3) : 2 + Math.floor(Math.random() * 2);
      const bands = [];
      for (let i = 0; i < n; i++) {
        const h = 6 + Math.random() * (strong ? 46 : 24);
        bands.push({
          y: Math.random() * (H - h),
          h,
          dx: (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * (strong ? 70 : 30)),
          tint: Math.random() < 0.4,
        });
      }
      events.push({ t0: now, dur: 120 + Math.random() * 110, bands });
    };

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;

      if (player.on) {
        const s = player.step;
        if (s !== lastStep) {
          if (s === 0 || s === 8) spawn(now, true);
          lastStep = s;
        }
      } else if (now > idleAt) {
        spawn(now, false);
        idleAt = now + 2200 + Math.random() * 2600;
      }

      events = events.filter((e) => now - e.t0 < e.dur);
      if (events.length || dirty) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        dirty = false;
      }
      if (events.length && video.readyState >= 2) {
        const vw = video.videoWidth, vh = video.videoHeight;
        const k = Math.max(W / vw, H / vh);
        const ox = (W - vw * k) / 2, oy = (H - vh * k) / 2;
        for (const e of events) {
          for (const b of e.bands) {
            const sy = (b.y - oy) / k, sh = b.h / k;
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
            ctx.drawImage(video, 0, sy, vw, sh, ox + b.dx, b.y, vw * k, b.h);
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 0.35;
            ctx.drawImage(video, 0, sy, vw, sh, ox - b.dx * 0.5, b.y, vw * k, b.h);
            if (b.tint) {
              ctx.globalCompositeOperation = 'source-over';
              ctx.globalAlpha = 0.22;
              ctx.fillStyle = '#d4ff3a';
              ctx.fillRect(0, b.y, W, b.h);
              ctx.globalAlpha = 0.9;
              ctx.fillRect(0, b.y, W, 1);
            }
          }
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        dirty = true;
      }

      // Oscilloscope along the bottom edge.
      sc.setTransform(dpr, 0, 0, dpr, 0, 0);
      sc.clearRect(0, 0, SW, SH);
      sc.lineWidth = 1.5;
      sc.strokeStyle = '#d4ff3a';
      sc.beginPath();
      if (player.on && synth.analyser) {
        wave ??= new Uint8Array(synth.analyser.fftSize);
        synth.analyser.getByteTimeDomainData(wave);
        const step = wave.length / SW;
        for (let x = 0; x <= SW; x += 2) {
          const v = (wave[Math.floor(x * step)] ?? 128) / 128 - 1;
          const y = SH / 2 + v * SH * 0.9;
          x ? sc.lineTo(x, y) : sc.moveTo(x, y);
        }
      } else {
        // Idle: a faint line that breathes.
        const a = 1.2 + Math.sin(now / 900) * 0.8;
        for (let x = 0; x <= SW; x += 4) {
          const y = SH / 2 + Math.sin(x / 38 + now / 500) * a;
          x ? sc.lineTo(x, y) : sc.moveTo(x, y);
        }
      }
      sc.stroke();
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  });
</script>

<section class="hero" id="top" bind:this={hero} aria-labelledby="hero-title">
  <video
    bind:this={video}
    class="hero__video"
    src={tall ? 'media/crowd-tall.mp4' : 'media/crowd-wide.mp4'}
    poster={tall ? 'media/poster-tall.webp' : 'media/poster-wide.webp'}
    autoplay={!reduce}
    muted
    loop
    playsinline
    preload="auto"
    aria-hidden="true"
  ></video>
  <canvas class="hero__glitch" bind:this={glitch} aria-hidden="true"></canvas>
  <div class="hero__shade" aria-hidden="true"></div>

  <div class="hero__body">
    <p class="label hero__kicker">Techno festival · Kyiv</p>
    <h1 id="hero-title">
      <span class="mark">SHUM</span>
      <span class="hero__line">Three nights of techno in an old tram depot.</span>
    </h1>

    <dl class="facts">
      <div><dt class="label">When</dt><dd>17–19 July 2027</dd></div>
      <div><dt class="label">Where</dt><dd>Tram depot, Podil, Kyiv</dd></div>
      <div><dt class="label">Gates in</dt><dd>{days} days</dd></div>
    </dl>

    <div class="hero__cta">
      <a class="btn btn--lime" href="#tickets">Get tickets <span aria-hidden="true">→</span></a>
      {#if player.supported}
        <button class="btn hero__sound" onclick={toggle} aria-pressed={player.on}>
          {#if player.on}
            <span class="dot" aria-hidden="true"></span>Sound on
            <span class="hero__now">· {byId[player.artist].name}</span>
          {:else}
            <span class="spk" aria-hidden="true"></span><span class="long">Turn the sound on</span><span class="short">Play sound</span>
          {/if}
        </button>
      {/if}
    </div>
    <p class="label hero__note">ШУМ means "noise" in Ukrainian. The sound is synthesised live in your browser.</p>
  </div>

  <canvas class="hero__scope" bind:this={scope} aria-hidden="true"></canvas>
</section>

<style>
  .hero {
    position: relative;
    height: 100vh;
    height: 100svh;
    min-height: 560px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    isolation: isolate;
    /* room for the now-playing bar, so it never covers the buttons or the scope */
    padding-bottom: var(--bar);
    transition: padding-bottom 0.25s ease;
  }
  .hero__video,
  .hero__glitch,
  .hero__shade {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .hero__video {
    object-fit: cover;
    z-index: -3;
  }
  .hero__glitch {
    z-index: -2;
    pointer-events: none;
  }
  .hero__shade {
    z-index: -1;
    background:
      linear-gradient(to top, rgba(11, 11, 11, 0.96) 0%, rgba(11, 11, 11, 0.72) 36%, rgba(11, 11, 11, 0.15) 70%, rgba(11, 11, 11, 0.45) 100%);
  }

  .hero__body {
    padding: calc(var(--head) + 24px) var(--pad) 18px;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      'kicker kicker'
      'title title'
      'facts cta'
      'note note';
    align-items: end;
    gap: 0 32px;
  }
  .hero__kicker {
    grid-area: kicker;
    margin: 0 0 8px;
    color: var(--lime);
  }
  h1 {
    grid-area: title;
    margin: 0;
    font-weight: inherit;
  }
  .mark {
    display: block;
    font: 900 min(calc((100vw - 2 * var(--pad)) / 3.82), 44vh) / 0.78 var(--display);
    letter-spacing: -0.055em;
    margin-left: -0.04em;
    text-transform: uppercase;
  }
  .hero__line {
    display: block;
    max-width: 22ch;
    margin: 18px 0 26px;
    font: 500 clamp(19px, 2.2vw, 30px) / 1.2 var(--display);
    letter-spacing: -0.01em;
  }

  .facts {
    grid-area: facts;
    display: flex;
    flex-wrap: wrap;
    gap: 12px 40px;
    margin: 0;
  }
  .facts div {
    display: grid;
    gap: 4px;
  }
  .facts dd {
    margin: 0;
    font-size: 13px;
  }

  .hero__cta {
    grid-area: cta;
    display: flex;
    gap: 12px;
  }
  .hero__sound {
    background: rgba(11, 11, 11, 0.5);
  }
  .hero__sound[aria-pressed='true'] {
    border-color: var(--lime);
    color: var(--lime);
  }
  .hero__now {
    max-width: 16ch;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .short {
    display: none;
  }
  .spk {
    width: 14px;
    height: 14px;
    background: currentColor;
    clip-path: polygon(0 32%, 30% 32%, 70% 0, 70% 100%, 30% 68%, 0 68%);
  }
  .dot {
    width: 8px;
    height: 8px;
    background: var(--lime);
    animation: blink 1s steps(2, jump-none) infinite;
  }
  @keyframes blink {
    50% {
      opacity: 0.2;
    }
  }

  .hero__note {
    grid-area: note;
    margin: 22px 0 0;
    max-width: none;
  }

  .hero__scope {
    width: 100%;
    height: 36px;
    border-top: 1px solid var(--line);
  }
  @media (prefers-reduced-motion: reduce) {
    .hero__scope {
      visibility: hidden;
    }
  }

  @media (max-width: 860px) {
    .hero__body {
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas: 'kicker' 'title' 'facts' 'cta' 'note';
    }
    .hero__cta {
      margin-top: 22px;
    }
  }

  @media (max-width: 520px) {
    .hero {
      height: min(100svh, 640px);
      min-height: 560px;
    }
    .hero__line {
      margin: 14px 0 20px;
      font-size: 19px;
    }
    .facts {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px 16px;
    }
    .facts div:nth-child(2) {
      grid-column: 1 / -1;
      grid-row: 1;
    }
    .hero__cta {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }
    .hero__cta .btn {
      padding-inline: 10px;
    }
    .hero__now,
    .long {
      display: none;
    }
    .short {
      display: inline;
    }
    .hero__note {
      margin-top: 16px;
      font-size: 11px;
    }
  }

  /* Phones held sideways: the wordmark and the buttons share one row of height. */
  @media (max-height: 500px) and (orientation: landscape) {
    .hero {
      min-height: 0;
    }
    .hero__body {
      padding-top: calc(var(--head) + 12px);
      padding-bottom: 10px;
      grid-template-columns: 1fr auto;
      grid-template-areas:
        'title title'
        'facts cta';
    }
    .hero__kicker,
    .hero__note {
      display: none;
    }
    .mark {
      font-size: min(calc((100vw - 2 * var(--pad)) / 3.82), 26vh);
    }
    .hero__line {
      margin: 8px 0 10px;
      font-size: 16px;
      max-width: none;
    }
    .facts {
      display: grid;
      grid-template-columns: auto auto;
      gap: 6px 24px;
    }
    .facts div:nth-child(2) {
      grid-column: 1 / -1;
      grid-row: 2;
    }
    .facts div:nth-child(3) {
      grid-column: 2;
      grid-row: 1;
    }
    .hero__cta {
      margin-top: 0;
    }
    .hero__scope {
      height: 24px;
    }
  }
</style>
