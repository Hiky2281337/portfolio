<script>
  import { FAQ } from '../lib/data.js';
</script>

<section class="sec" id="faq" aria-labelledby="faq-h">
  <div class="wrap faq">
    <div class="sec__top"><span class="label">05 / FAQ</span><span class="label">{FAQ.length} questions</span></div>
    <h2 class="h2" id="faq-h">Before you come</h2>
    <div class="list">
      {#each FAQ as f}
        <details>
          <summary><span>{f.q}</span><i aria-hidden="true"></i></summary>
          <p>{f.a}</p>
        </details>
      {/each}
    </div>
  </div>
</section>

<style>
  .list {
    margin-top: clamp(28px, 4vw, 56px);
    border-top: 2px solid var(--ink);
  }
  details {
    border-bottom: 1px solid var(--line);
  }
  summary {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    min-height: 64px;
    padding: 14px 0;
    cursor: pointer;
    list-style: none;
    font: 600 clamp(17px, 1.8vw, 24px) / 1.25 var(--display);
    transition: color 0.2s;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  @media (hover: hover) {
    summary:hover {
      color: var(--lime);
    }
  }
  summary i {
    position: relative;
    flex: none;
    width: 18px;
    height: 18px;
  }
  summary i::before,
  summary i::after {
    content: '';
    position: absolute;
    inset: 8px 0 auto;
    height: 2px;
    background: currentColor;
    transition: transform 0.25s;
  }
  summary i::after {
    transform: rotate(90deg);
  }
  details[open] summary i::after {
    transform: none;
  }
  details p {
    max-width: 62ch;
    margin: 0;
    padding: 0 0 22px;
    color: var(--dim);
  }
</style>
