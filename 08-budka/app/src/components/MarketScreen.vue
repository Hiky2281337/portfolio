<script setup>
import { computed, ref, onActivated, onMounted } from 'vue';
import Icon from './Icon.vue';
import QueueBadge from './QueueBadge.vue';
import { state, go, readyCount, orderDone } from '../store.js';
import { MARKET, CATEGORIES, STALLS, stallById, dishOf, money } from '../data.js';

defineOptions({ name: 'MarketScreen' });

const scroller = ref(null);
const video = ref(null);
const cats = ref(null);
const stuck = ref(false);
let y = 0;
// The chip row sticks below the notch / status bar; once stuck it gets a
// cream band above it so list content never shows behind the clock.
function onScroll(e) {
  y = e.target.scrollTop;
  const c = cats.value;
  if (!c) return;
  stuck.value = c.getBoundingClientRect().top - e.target.getBoundingClientRect().top <= parseFloat(getComputedStyle(c).top) + 1;
}
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
onActivated(() => {
  if (scroller.value) scroller.value.scrollTop = y;
  if (!calm()) video.value?.play().catch(() => {});
});
onMounted(() => {
  const v = video.value;
  if (!v) return;
  v.muted = true;
  if (!calm()) v.play().catch(() => {});
});

const h = new Date().getHours();
const greeting = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
// The real market trades Sat–Sun 12:00–22:00; the demo takes orders any time.
const day = new Date().getDay();
const openNow = (day === 0 || day === 6) && h >= 12 && h < 22;

const POPULAR = [
  ['smash', 'double'],
  ['taco', 'beef'],
  ['forno', 'pepperoni'],
  ['grill', 'pork'],
  ['wok', 'bowl'],
  ['kava', 'flat'],
].map(([s, d]) => ({ stall: stallById[s], dish: dishOf(s, d) }));

const stalls = computed(() => (state.cat === 'all' ? STALLS : STALLS.filter((s) => s.cat === state.cat)));
const catLabel = computed(() => CATEGORIES.find((c) => c.id === state.cat).label);
const parts = computed(() => state.order?.parts.length || 0);

const openDish = (stall, dish) => (state.sheet = { stall, dish });
</script>

<template>
  <div class="screen market">
    <div ref="scroller" class="scroll" data-scroller @scroll.passive="onScroll">
      <header class="top">
        <div class="wrap">
          <div class="top-row">
            <p class="where"><Icon name="pin" />{{ MARKET.name }} · {{ MARKET.where }}</p>
            <button type="button" class="icon-btn" aria-label="About this demo" @click="state.about = true"><Icon name="info" /></button>
          </div>
          <h1 class="h-screen">{{ greeting }}. What are you having?</h1>
          <p class="open"><span class="dot" :class="{ shut: !openNow }" aria-hidden="true"></span>{{ openNow ? `Open now · ${STALLS.length} stalls · till ${MARKET.closes}` : `Opens Sat 12:00 · demo orders work any day` }}</p>
          <button v-if="state.order && !orderDone" type="button" class="live-order" @click="go('#/order')">
            <span class="lo-no">{{ state.order.no }}</span>
            <span class="lo-txt">{{ readyCount ? `${readyCount} of ${parts} ready to collect` : 'Your order is cooking' }}</span>
            <Icon name="arrow" />
          </button>
        </div>
      </header>

      <div class="wrap">
        <a class="live" href="#/stall/grill" @click.prevent="go('#/stall/grill')">
          <video ref="video" muted loop playsinline preload="metadata" poster="media/c-grill.webp" aria-hidden="true">
            <source src="media/live-grill.mp4" type="video/mp4" />
          </video>
          <span class="live-badge"><i aria-hidden="true"></i>Live</span>
          <span class="live-text">
            <span><b>Mangal Yard</b> is on the coals now</span>
            <QueueBadge :mins="state.queue.grill" />
          </span>
        </a>
      </div>

      <nav ref="cats" class="cats" :class="{ stuck }" aria-label="Filter stalls by food">
        <div class="wrap cats-row">
          <button
            v-for="c in CATEGORIES"
            :key="c.id"
            type="button"
            class="cat"
            :aria-pressed="state.cat === c.id"
            @click="state.cat = c.id"
          >
            {{ c.label }}
          </button>
        </div>
      </nav>

      <section v-if="state.cat === 'all'" class="wrap popular" aria-labelledby="pop-h">
        <h2 id="pop-h" class="sec-h">Popular right now</h2>
        <ul class="pop-row">
          <li v-for="p in POPULAR" :key="p.stall.id + p.dish.id">
            <button type="button" class="pop" @click="openDish(p.stall.id, p.dish.id)">
              <img :src="`media/${p.dish.img}.webp`" alt="" width="560" height="560" loading="lazy" />
              <span class="pop-name">{{ p.dish.name }}</span>
              <span class="pop-meta">{{ money(p.dish.price) }} · {{ p.stall.name }}</span>
            </button>
          </li>
        </ul>
      </section>

      <section class="wrap stalls" aria-labelledby="st-h">
        <h2 id="st-h" class="sec-h">
          {{ state.cat === 'all' ? 'All stalls' : catLabel }}
          <span class="count">{{ stalls.length }} {{ stalls.length === 1 ? 'stall' : 'stalls' }}</span>
        </h2>
        <ul class="stall-list">
          <li v-for="s in stalls" :key="s.id">
            <a class="stall-card" :href="`#/stall/${s.id}`" @click.prevent="go(`#/stall/${s.id}`)">
              <span class="cover">
                <img :src="`media/${s.cover}.webp`" alt="" width="960" height="540" loading="lazy" />
                <span class="no">{{ s.no }}</span>
              </span>
              <span class="meta">
                <span class="name-row">
                  <span class="name">{{ s.name }}</span>
                  <span class="rating"><Icon name="star" />{{ s.rating }}</span>
                </span>
                <span class="tag">{{ s.tag }}</span>
                <span class="row">
                  <QueueBadge :mins="state.queue[s.id]" />
                  <span class="from">from {{ money(Math.min(...s.dishes.map((d) => d.price))) }}</span>
                </span>
              </span>
            </a>
          </li>
        </ul>
        <p class="note">
          Open {{ MARKET.hours }}. Queue times update every 15 seconds. BUDKA, the market and its stalls are made up for a demo.
        </p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.top {
  background: var(--mustard);
  padding: calc(var(--sat) + 12px) 16px 22px;
  border-radius: 0 0 30px 30px;
  box-shadow: 0 2px 0 var(--ink);
}
.top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}
.where {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  font: 700 14px/1.2 var(--body);
  min-width: 0;
}
.where svg {
  width: 18px;
  height: 18px;
  flex: none;
}
.top .h-screen {
  font-size: clamp(28px, 8.4vw, 34px);
  max-width: 14ch;
}
.open {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 10px 0 0;
  font: 600 14px/1.2 var(--body);
}
.dot.shut {
  background: var(--muted);
  box-shadow: 0 0 0 3px rgba(107, 97, 83, 0.25);
}
.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--pickle);
  box-shadow: 0 0 0 3px rgba(35, 130, 74, 0.25);
}
.live-order {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 52px;
  margin-top: 16px;
  padding: 6px 14px 6px 6px;
  border-radius: 999px;
  background: var(--ink);
  color: var(--paper);
  text-align: left;
}
.lo-no {
  padding: 8px 12px;
  border-radius: 999px;
  background: var(--paper);
  color: var(--ink);
  font: 800 16px/1 var(--display);
}
.lo-txt {
  flex: 1;
  font-weight: 700;
}
.live-order svg {
  width: 20px;
  height: 20px;
}

.live {
  position: relative;
  display: block;
  margin: 18px 16px 0;
  aspect-ratio: 2 / 1;
  border-radius: var(--r);
  overflow: hidden;
  background: #2a211a;
  box-shadow: 0 0 0 2px var(--ink), 0 4px 0 var(--ink);
  color: #fff;
  text-decoration: none;
}
.live video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.live::after {
  content: '';
  position: absolute;
  inset: 40% 0 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.72));
}
.live-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--tomato);
  font: 800 12px/1 var(--body);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.live-badge i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #fff;
  animation: blink 1.2s steps(2) infinite;
}
@keyframes blink {
  50% {
    opacity: 0.2;
  }
}
.live-text {
  position: absolute;
  z-index: 1;
  left: 14px;
  right: 12px;
  bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 15px;
}
.live-text b {
  font: 800 17px/1 var(--display);
}

.cats {
  position: sticky;
  top: var(--sat);
  z-index: 5;
  margin-top: 18px;
  background: var(--cream);
}
.cats.stuck {
  box-shadow: 0 2px 0 var(--line);
}
.cats.stuck::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 100%;
  height: calc(var(--sat) + 1px);
  background: var(--cream);
}
.cats-row {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 10px 16px;
  scrollbar-width: none;
  overscroll-behavior-x: contain;
}
.cats-row::-webkit-scrollbar {
  display: none;
}
.cat {
  flex: none;
  min-height: 44px;
  padding: 0 16px;
  border-radius: 999px;
  background: var(--card);
  box-shadow: inset 0 0 0 2px var(--ink);
  font: 700 15px/1 var(--body);
}
.cat[aria-pressed='true'] {
  background: var(--ink);
  color: var(--paper);
}

.sec-h {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin: 18px 16px 12px;
  font: 800 22px/1.1 var(--display);
  letter-spacing: -0.01em;
}
.count {
  font: 600 14px/1 var(--body);
  color: var(--muted);
}

.pop-row {
  list-style: none;
  display: flex;
  gap: 12px;
  margin: 0;
  padding: 2px 16px 10px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: 16px;
  scrollbar-width: none;
  overscroll-behavior-x: contain;
}
.pop-row::-webkit-scrollbar {
  display: none;
}
.pop-row li {
  flex: none;
  width: 148px;
  scroll-snap-align: start;
}
.pop {
  display: grid;
  gap: 4px;
  width: 100%;
  text-align: left;
}
.pop img {
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 18px;
  box-shadow: 0 0 0 2px var(--ink);
  margin-bottom: 4px;
  transition: transform 0.2s var(--ease);
}
.pop:active img {
  transform: scale(0.97);
}
.pop-name {
  font: 700 15px/1.2 var(--body);
}
.pop-meta {
  font-size: 13px;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stall-list {
  list-style: none;
  display: grid;
  gap: 16px;
  margin: 0;
  padding: 0 16px;
}
.stall-card {
  display: block;
  border-radius: var(--r);
  background: var(--card);
  box-shadow: 0 0 0 2px var(--ink), 0 4px 0 var(--ink);
  overflow: hidden;
  text-decoration: none;
  transition: transform 0.15s var(--ease), box-shadow 0.15s;
}
.stall-card:active {
  transform: translateY(3px);
  box-shadow: 0 0 0 2px var(--ink), 0 1px 0 var(--ink);
}
.cover {
  position: relative;
  display: block;
  aspect-ratio: 16 / 8;
  background: var(--cream);
  border-bottom: 2px solid var(--ink);
}
.cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.no {
  position: absolute;
  top: 10px;
  left: 10px;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--mustard);
  box-shadow: inset 0 0 0 2px var(--ink);
  font: 800 17px/1 var(--display);
}
.meta {
  display: grid;
  gap: 4px;
  padding: 12px 14px 14px;
}
.name-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.name {
  font: 800 20px/1.1 var(--display);
  letter-spacing: -0.01em;
}
.rating {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font: 700 14px/1 var(--body);
}
.rating svg {
  width: 15px;
  height: 15px;
  fill: var(--mustard);
}
.tag {
  color: var(--muted);
  font-size: 15px;
}
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 6px;
}
.from {
  font: 600 14px/1 var(--body);
  color: var(--muted);
}
.note {
  margin: 20px 16px 0;
  font-size: 13px;
  color: var(--muted);
}

@container app (min-width: 600px) {
  .stall-list {
    grid-template-columns: 1fr 1fr;
  }
}
@media (orientation: landscape) and (max-height: 500px) {
  .top {
    padding-bottom: 16px;
  }
  .top .h-screen {
    font-size: 30px;
    max-width: none;
  }
  .live {
    aspect-ratio: 21 / 8;
  }
}
</style>
