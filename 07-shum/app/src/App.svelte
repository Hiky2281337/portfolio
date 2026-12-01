<script>
  import Header from './components/Header.svelte';
  import Hero from './components/Hero.svelte';
  import Marquee from './components/Marquee.svelte';
  import Lineup from './components/Lineup.svelte';
  import Timetable from './components/Timetable.svelte';
  import Venue from './components/Venue.svelte';
  import Tickets from './components/Tickets.svelte';
  import Faq from './components/Faq.svelte';
  import Footer from './components/Footer.svelte';
  import NowPlaying from './components/NowPlaying.svelte';
  import { player } from './lib/player.svelte.js';

  // Leave room at the bottom of the page for the now-playing bar.
  $effect(() => {
    document.body.classList.toggle('has-bar', player.on);
  });
</script>

<a class="skip" href="#lineup">Skip to the line-up</a>
<Header />
<main>
  <Hero />
  <Marquee />
  <Lineup />
  <Timetable />
  <Venue />
  <Tickets />
  <Faq />
</main>
<Footer />
<NowPlaying />

<style>
  .skip {
    position: fixed;
    top: 8px;
    left: 8px;
    z-index: 50;
    padding: 10px 14px;
    background: var(--lime);
    color: var(--on-lime);
    transform: translateY(-200%);
  }
  .skip:focus {
    transform: none;
  }
</style>
