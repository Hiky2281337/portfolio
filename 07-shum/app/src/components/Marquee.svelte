<script>
  const words = ['17–19 July 2027', 'Tram depot, Podil, Kyiv', '10 acts', '2 stages', '3 nights', 'Gates 18:00'];
</script>

<div class="band" aria-hidden="true">
  <div class="band__track">
    {#each [0, 1] as copy}
      <span class="band__run">
        {#each words as w}<span>{w}</span><b>✳</b>{/each}
      </span>
    {/each}
  </div>
</div>

<style>
  .band {
    background: var(--lime);
    color: var(--on-lime);
    overflow: hidden;
    border-block: 2px solid var(--ink);
  }
  .band__track {
    display: flex;
    width: max-content;
    animation: run 36s linear infinite;
  }
  .band__run {
    display: flex;
    align-items: center;
    gap: 22px;
    padding: 12px 11px;
    font: 800 clamp(16px, 2.2vw, 26px) / 1 var(--display);
    text-transform: uppercase;
    letter-spacing: -0.01em;
    white-space: nowrap;
  }
  .band__run b {
    font-weight: 400;
  }
  @keyframes run {
    to {
      transform: translateX(-50%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .band__track {
      animation: none !important;
    }
  }
</style>
