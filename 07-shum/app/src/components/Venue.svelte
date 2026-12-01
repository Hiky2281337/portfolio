<script>
  const facts = [
    ['Capacity', '4,500 people a night'],
    ['The Hall', '82 m long, 14 m to the roof, the main stage'],
    ['The Yard', 'Open air between the old rails, closes at 23:00'],
    ['Getting there', 'Kontraktova Ploshcha metro, about ten minutes on foot. Night trams on Friday and Saturday.'],
    ['Access', 'Step-free entry at the north gate, an accessible toilet at both stages, a quiet room next to first aid.'],
  ];
</script>

<section class="sec" id="venue" aria-labelledby="venue-h">
  <div class="wrap">
    <div class="sec__top"><span class="label">03 / Venue</span><span class="label">Podil, Kyiv</span></div>
    <h2 class="h2" id="venue-h">The depot</h2>

    <div class="grid">
      <figure class="ph ph--big">
        <img src="media/hall.webp" srcset="media/hall-s.webp 640w, media/hall.webp 1280w" sizes="(min-width: 900px) 60vw, 100vw" width="1280" height="720" alt="A crowd dancing in the open yard of an old industrial building under work lights" loading="lazy" />
      </figure>

      <div class="copy">
        <p class="intro">The tram sheds by the river were built in 1914 and closed in 2009. For three nights the long shed becomes the Hall, and the track yard outside becomes the Yard.</p>
        <dl class="facts">
          {#each facts as [k, v]}
            <div><dt class="label">{k}</dt><dd>{v}</dd></div>
          {/each}
        </dl>
      </div>

      <figure class="ph ph--a">
        <img src="media/stage-s.webp" srcset="media/stage-s.webp 640w, media/stage.webp 1280w" sizes="(min-width: 900px) 30vw, 50vw" width="640" height="360" alt="Hands in the air in front of a lit stage truss" loading="lazy" />
      </figure>
      <figure class="ph ph--b">
        <img src="media/hands-s.webp" srcset="media/hands-s.webp 640w, media/hands.webp 1280w" sizes="(min-width: 900px) 30vw, 50vw" width="640" height="360" alt="Silhouettes of raised hands against stage lights" loading="lazy" />
      </figure>
    </div>
  </div>
</section>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: clamp(16px, 2vw, 28px);
    margin-top: clamp(32px, 5vw, 64px);
  }
  .ph {
    margin: 0;
    border: 2px solid var(--ink);
    overflow: hidden;
    background: var(--bg-2);
  }
  .ph img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  @media (hover: hover) {
    .ph:hover img {
      transform: scale(1.03);
    }
  }
  .ph--big {
    grid-column: 1 / 8;
    grid-row: 1;
    aspect-ratio: 16 / 10;
  }
  .copy {
    grid-column: 8 / 13;
    grid-row: 1 / 3;
  }
  .ph--a {
    grid-column: 1 / 5;
    grid-row: 2;
    aspect-ratio: 4 / 3;
  }
  .ph--b {
    grid-column: 5 / 8;
    grid-row: 2;
  }
  .intro {
    margin: 0 0 28px;
    font: 500 clamp(18px, 1.6vw, 24px) / 1.35 var(--display);
  }
  .facts {
    margin: 0;
    border-top: 2px solid var(--ink);
  }
  .facts div {
    display: grid;
    grid-template-columns: 9em 1fr;
    gap: 16px;
    padding: 14px 0;
    border-bottom: 1px solid var(--line);
  }
  .facts dt {
    padding-top: 2px;
  }
  .facts dd {
    margin: 0;
  }

  @media (max-width: 900px) {
    .grid {
      grid-template-columns: 1fr 1fr;
    }
    .ph--big,
    .copy {
      grid-column: 1 / -1;
      grid-row: auto;
    }
    .ph--a,
    .ph--b {
      grid-row: auto;
    }
    .ph--big {
      aspect-ratio: 4 / 3;
    }
    .copy {
      order: 1;
    }
    .ph--a,
    .ph--b {
      grid-column: auto;
      aspect-ratio: 1;
      margin-top: 0;
      order: 2;
    }
  }
  @media (max-width: 520px) {
    .facts div {
      grid-template-columns: 1fr;
      gap: 4px;
    }
  }
</style>
