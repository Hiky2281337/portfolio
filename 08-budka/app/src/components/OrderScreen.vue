<script setup>
import { computed, reactive } from 'vue';
import Icon from './Icon.vue';
import { state, go, elapsed, partStatus, orderDone, optionText, SPEED } from '../store.js';
import { stallById, dishOf, money } from '../data.js';

const STEPS = ['received', 'cooking', 'ready'];
const LABEL = { received: 'Received', cooking: 'Cooking', ready: 'Ready', collected: 'Collected' };
const stars = reactive({});

const parts = computed(() =>
  (state.order?.parts || []).map((p) => {
    const status = partStatus(p);
    const left = Math.max(1, Math.ceil(p.mins - elapsed.value));
    return { p, s: stallById[p.stall], status, left, progress: Math.min(1, elapsed.value / p.mins) };
  }),
);

function eta(x) {
  if (x.status === 'received') return 'Sent to the stall';
  if (x.status === 'cooking') return state.order.delay && elapsed.value < state.order.delay ? `Timed for your pickup, about ${x.left} min` : `Ready in about ${x.left} min`;
  if (x.status === 'ready') return `Waiting at stall ${x.s.no}. Show your number.`;
  return 'Collected. Enjoy!';
}
const stepIndex = (status) => (status === 'collected' ? 3 : STEPS.indexOf(status));

function showOnMap(id) {
  state.focus = id;
  go('#/map');
}
function newOrder() {
  state.order = null;
  go('#/');
}
</script>

<template>
  <div class="screen order">
    <div class="scroll" data-scroller>
      <div class="wrap">
        <div v-if="!state.order" class="empty">
          <span class="empty-icon"><Icon name="receipt" /></span>
          <h2>No order yet</h2>
          <p>When you pay for your bag, your pickup number and each stall’s progress show up here.</p>
          <button type="button" class="pill-btn" @click="go('#/')">Browse the stalls</button>
        </div>

        <template v-else>
          <header class="top">
            <h1 class="h-screen">{{ orderDone ? 'All collected' : 'Your order' }}</h1>
          </header>

          <div class="ticket">
            <p class="t-label">Your number</p>
            <p class="t-no">{{ state.order.no }}</p>
            <p class="t-meta">{{ state.order.name }} · {{ money(state.order.total) }} · paid (demo)</p>
            <p class="t-hint">Show this number at each stall when your part is ready.</p>
          </div>

          <p v-if="!orderDone" class="demo-note">
            <Icon name="clock" /> <span>Demo clock runs {{ SPEED }}× faster, so a 7-minute queue takes about 21 seconds.</span>
          </p>

          <ul class="parts">
            <li v-for="x in parts" :key="x.p.stall" class="part card" :class="x.status">
              <div class="p-head">
                <img :src="`media/${x.s.cover}.webp`" alt="" width="960" height="540" />
                <span class="p-txt">
                  <span class="p-name">{{ x.s.name }}</span>
                  <span class="p-no">Stall {{ x.s.no }}</span>
                </span>
              </div>

              <ol class="steps" :aria-label="`${x.s.name}: ${LABEL[x.status]}`">
                <li v-for="(st, i) in STEPS" :key="st" :class="{ done: stepIndex(x.status) > i, now: stepIndex(x.status) === i }">
                  <span class="dot" aria-hidden="true"><Icon v-if="stepIndex(x.status) > i || x.status === 'ready' && i === 2" name="check" /></span>
                  <span class="st-label">{{ LABEL[st] }}</span>
                </li>
              </ol>
              <div v-if="x.status === 'cooking'" class="bar" aria-hidden="true"><span :style="{ transform: `scaleX(${x.progress})` }"></span></div>

              <p class="eta" aria-live="polite">{{ eta(x) }}</p>

              <ul class="items">
                <li v-for="(l, i) in x.p.lines" :key="i">
                  <b>{{ l.qty }}×</b> {{ dishOf(x.p.stall, l.dish).name }}<span v-if="optionText(x.p.stall, l.dish, l.opts)" class="o"> · {{ optionText(x.p.stall, l.dish, l.opts) }}</span>
                </li>
              </ul>

              <div v-if="x.status !== 'collected'" class="actions">
                <button type="button" class="pill-btn pill-btn--ghost sm" @click="showOnMap(x.p.stall)"><Icon name="pin" />Show on map</button>
                <button v-if="x.status === 'ready'" type="button" class="pill-btn sm got" @click="x.p.collected = true"><Icon name="check" />Collected</button>
              </div>

              <div v-if="orderDone" class="rate" role="group" :aria-label="`Rate ${x.s.name}`">
                <button
                  v-for="n in 5"
                  :key="n"
                  type="button"
                  :aria-label="`${n} of 5`"
                  :aria-pressed="stars[x.p.stall] === n"
                  :class="{ on: (stars[x.p.stall] || 0) >= n }"
                  @click="stars[x.p.stall] = n"
                >
                  <Icon name="star" />
                </button>
              </div>
            </li>
          </ul>

          <div v-if="orderDone" class="finish">
            <p>{{ Object.keys(stars).length ? 'Thanks, the stalls will see your stars.' : 'How was it? Tap the stars to rate each stall.' }}</p>
            <button type="button" class="pill-btn pill-btn--tomato" @click="newOrder">Start a new order</button>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.top {
  padding: calc(var(--sat) + 22px) 16px 4px;
}
.ticket {
  position: relative;
  margin: 14px 16px 0;
  padding: 14px 18px 16px;
  border-radius: var(--r);
  background: var(--mustard);
  box-shadow: 0 0 0 2px var(--ink), 0 4px 0 var(--ink);
  text-align: center;
}
.ticket::before,
.ticket::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 22px;
  height: 22px;
  margin-top: -11px;
  border-radius: 50%;
  background: var(--cream);
  box-shadow: inset 0 0 0 2px var(--ink);
}
.ticket::before {
  left: -11px;
  clip-path: inset(0 0 0 50%);
}
.ticket::after {
  right: -11px;
  clip-path: inset(0 50% 0 0);
}
.t-label {
  margin: 0;
  font: 800 13px/1 var(--body);
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.t-no {
  margin: 4px 0 6px;
  font: 800 64px/0.95 var(--display);
  letter-spacing: -0.03em;
}
.t-meta {
  margin: 0;
  font-weight: 700;
}
.t-hint {
  margin: 10px auto 0;
  max-width: 28ch;
  font-size: 14px;
}
.demo-note {
  display: flex;
  gap: 8px;
  margin: 14px 16px 0;
  padding: 10px 12px;
  border-radius: 14px;
  background: var(--paper);
  box-shadow: inset 0 0 0 1.5px var(--line);
  font-size: 14px;
  color: var(--muted);
}
.demo-note svg {
  width: 18px;
  height: 18px;
  flex: none;
  margin-top: 1px;
}
.parts {
  list-style: none;
  display: grid;
  gap: 16px;
  margin: 16px 0 0;
  padding: 0 16px;
}
.part {
  padding: 14px;
}
.part.ready {
  box-shadow: 0 0 0 3px var(--pickle), 0 4px 0 var(--pickle);
}
.p-head {
  display: flex;
  align-items: center;
  gap: 12px;
}
.p-head img {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  object-fit: cover;
  box-shadow: 0 0 0 2px var(--ink);
}
.p-txt {
  flex: 1;
  display: grid;
  gap: 3px;
  min-width: 0;
}
.p-name {
  font: 800 18px/1.1 var(--display);
}
.p-no {
  font-size: 13px;
  color: var(--muted);
  font-weight: 600;
}
.p-status {
  padding: 6px 10px;
  border-radius: 999px;
  font: 800 13px/1 var(--body);
  background: var(--cream);
  box-shadow: inset 0 0 0 1.5px var(--ink);
}
.cooking .p-status {
  background: #ffeab0;
}
.ready .p-status {
  background: var(--pickle);
  color: #fff;
  box-shadow: none;
}
.collected .p-status {
  background: var(--paper);
  color: var(--muted);
}
.steps {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  margin: 16px 0 0;
  padding: 0;
}
.steps li {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 6px;
  font: 600 12px/1 var(--body);
  color: var(--muted);
}
.steps li + li::before {
  content: '';
  position: absolute;
  top: 11px;
  right: 50%;
  width: 100%;
  height: 3px;
  background: var(--line);
  z-index: 0;
}
.steps li.done + li::before,
.steps li.done + li.now::before {
  background: var(--ink);
}
.steps .dot {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--card);
  box-shadow: inset 0 0 0 2px var(--line);
}
.steps .dot svg {
  width: 14px;
  height: 14px;
}
.steps .done .dot {
  background: var(--ink);
  color: var(--paper);
  box-shadow: none;
}
.steps .now {
  color: var(--ink);
  font-weight: 800;
}
.steps .now .dot {
  background: var(--mustard);
  box-shadow: inset 0 0 0 2px var(--ink);
}
.ready .steps .now .dot {
  background: var(--pickle);
  color: #fff;
  box-shadow: none;
}
.cooking .steps .now .dot {
  animation: cook 1.2s ease-in-out infinite;
}
@keyframes cook {
  50% {
    transform: scale(1.18);
  }
}
.bar {
  height: 6px;
  margin: 12px 0 0;
  border-radius: 9px;
  background: var(--cream);
  overflow: hidden;
}
.bar span {
  display: block;
  height: 100%;
  background: var(--tomato);
  transform-origin: left;
  transition: transform 1s linear;
}
.eta {
  margin: 12px 0 0;
  font: 700 16px/1.3 var(--body);
}
.ready .eta {
  color: #13532e;
}
.items {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
  font-size: 14px;
  color: var(--muted);
}
.items b {
  color: var(--ink);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}
.sm {
  min-height: 44px;
  padding: 0 16px;
  font-size: 15px;
}
.sm svg {
  width: 18px;
  height: 18px;
}
.got {
  background: var(--pickle);
  color: #fff;
}
.rate {
  display: flex;
  gap: 2px;
  margin-top: 10px;
}
.rate button {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  color: var(--ink);
}
.rate svg {
  width: 28px;
  height: 28px;
}
.rate .on svg {
  fill: var(--mustard);
}
.finish {
  display: grid;
  gap: 12px;
  margin: 20px 16px 0;
  text-align: center;
}
.finish p {
  margin: 0;
  color: var(--muted);
}

@container app (min-width: 600px) {
  .parts {
    grid-template-columns: 1fr 1fr;
  }
}
@media (orientation: landscape) and (max-height: 500px) {
  .top {
    padding-top: 14px;
  }
  .t-no {
    font-size: 56px;
  }
}
</style>
