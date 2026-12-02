<script setup>
// The yard from above. On a tall screen it is drawn upright; on a wide one
// (a phone on its side) the same plan is turned so it fills the width.
import { computed, ref, onMounted, onBeforeUnmount } from 'vue';
import Icon from './Icon.vue';
import QueueBadge from './QueueBadge.vue';
import { state, go, partStatus } from '../store.js';
import { STALLS, stallById, MAP } from '../data.js';

const sel = ref(state.focus || null);
state.focus = null;

const box = ref(null);
const wide = ref(false);
let ro;
onMounted(() => {
  ro = new ResizeObserver(([e]) => {
    const r = e.contentRect;
    wide.value = r.width > r.height * 1.1;
  });
  ro.observe(box.value);
});
onBeforeUnmount(() => ro?.disconnect());

// Swap x and y when wide.
const T = (r) => (wide.value ? { x: r.y, y: r.x, w: r.h ?? 0, h: r.w ?? 0 } : { x: r.x, y: r.y, w: r.w ?? 0, h: r.h ?? 0 });
const P = ([x, y]) => (wide.value ? [y, x] : [x, y]);

const statusOf = (id) => {
  const p = state.order?.parts.find((q) => q.stall === id);
  return p ? partStatus(p) : null;
};
const stalls = computed(() =>
  STALLS.map((s) => {
    const r = T(MAP.stalls[s.id]);
    const i = s.name.lastIndexOf(' ');
    return { s, r, cx: r.x + r.w / 2, cy: r.y + r.h / 2, lines: [s.name.slice(0, i), s.name.slice(i + 1)], status: statusOf(s.id) };
  }),
);
const tables = computed(() => MAP.tables.map((t) => T({ x: t[0], y: t[1], w: 50, h: 34 })));
const gate = computed(() => T(MAP.gate));
const water = computed(() => P([MAP.water.x, MAP.water.y]));
const wc = computed(() => P([MAP.wc.x, MAP.wc.y]));
const trees = computed(() => [[66, 196], [66, 266], [294, 196], [294, 266]].map(P));
const here = computed(() => P([MAP.gate.x + MAP.gate.w / 2, MAP.gate.y - 14]));
const hasOrder = computed(() => !!state.order && state.order.parts.some((p) => !p.collected));

const cur = computed(() => sel.value && stallById[sel.value]);
const curStatus = computed(() => sel.value && statusOf(sel.value));
const STATUS_TEXT = {
  received: 'Your order just reached this stall.',
  cooking: 'Your food is cooking here.',
  ready: 'Your food is ready here. Show your number.',
  collected: 'You collected your food here.',
};
</script>

<template>
  <div class="screen map">
    <div class="layout" :class="{ wide }">
      <header class="top">
        <h1 class="h-screen">The yard</h1>
        <p class="sub">Tap a stall to see what it cooks and how long the queue is.</p>
        <ul v-if="hasOrder" class="legend">
          <li><span class="sw ready"></span>Ready for you</li>
          <li><span class="sw cooking"></span>Cooking</li>
        </ul>
      </header>

      <div ref="box" class="map-box">
        <svg :viewBox="wide ? '0 0 520 360' : '0 0 360 520'" :preserveAspectRatio="wide ? 'xMidYMid meet' : 'xMidYMin meet'" role="group" aria-label="Map of Yard Market">
          <defs>
            <pattern id="pave" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="8" cy="8" r="1.2" fill="rgba(31,26,20,.16)" />
            </pattern>
          </defs>
          <rect x="6" y="6" :width="wide ? 508 : 348" :height="wide ? 348 : 508" rx="26" fill="#f7e6c4" stroke="#1f1a14" stroke-width="2.5" />
          <rect x="6" y="6" :width="wide ? 508 : 348" :height="wide ? 348 : 508" rx="26" fill="url(#pave)" />

          <g v-for="(t, i) in trees" :key="'t' + i" aria-hidden="true">
            <circle :cx="t[0]" :cy="t[1]" r="20" fill="#7cc48d" stroke="#1f1a14" stroke-width="2" />
            <circle :cx="t[0] - 5" :cy="t[1] - 5" r="6" fill="#a6dcb2" />
          </g>

          <g aria-hidden="true">
            <rect v-for="(t, i) in tables" :key="'tb' + i" :x="t.x" :y="t.y" :width="t.w" :height="t.h" rx="6" fill="#fffaf2" stroke="#1f1a14" stroke-width="2" />
            <text :x="wide ? 253 : 189" :y="wide ? 266 : 345" class="lbl" text-anchor="middle">Tables</text>
          </g>

          <g aria-hidden="true">
            <circle :cx="water[0]" :cy="water[1]" r="13" fill="#9fd6f2" stroke="#1f1a14" stroke-width="2" />
            <text :x="water[0]" :y="water[1] + 4" class="ico-t" text-anchor="middle">H₂O</text>
            <circle :cx="wc[0]" :cy="wc[1]" r="13" fill="#fffaf2" stroke="#1f1a14" stroke-width="2" />
            <text :x="wc[0]" :y="wc[1] + 4" class="ico-t" text-anchor="middle">WC</text>
          </g>

          <g aria-hidden="true">
            <rect :x="gate.x" :y="gate.y" :width="gate.w" :height="gate.h" rx="6" fill="#1f1a14" />
            <text :x="gate.x + gate.w / 2" :y="gate.y + gate.h / 2 + 4" class="gate-t" text-anchor="middle" :transform="wide ? `rotate(-90 ${gate.x + gate.w / 2} ${gate.y + gate.h / 2})` : null">Gate</text>
          </g>

          <g
            v-for="x in stalls"
            :key="x.s.id"
            class="stall"
            :class="[x.status, { sel: sel === x.s.id }]"
            tabindex="0"
            role="button"
            :aria-label="`${x.s.name}, stall ${x.s.no}${x.status ? ', ' + x.status : ''}`"
            :aria-pressed="sel === x.s.id"
            @click="sel = x.s.id"
            @keydown.enter.prevent="sel = x.s.id"
            @keydown.space.prevent="sel = x.s.id"
          >
            <rect v-if="x.status === 'ready'" class="halo" :x="x.r.x - 6" :y="x.r.y - 6" :width="x.r.w + 12" :height="x.r.h + 12" rx="16" />
            <rect class="box" :x="x.r.x" :y="x.r.y" :width="x.r.w" :height="x.r.h" rx="11" :fill="x.s.tint" />
            <circle :cx="x.r.x + 15" :cy="x.r.y + 15" r="11" class="no-c" />
            <text :x="x.r.x + 15" :y="x.r.y + 19.5" class="no-t" text-anchor="middle">{{ x.s.no }}</text>
            <text :x="x.cx" :y="x.cy + 5" class="name" text-anchor="middle">
              <tspan :x="x.cx">{{ x.lines[0] }}</tspan>
              <tspan :x="x.cx" dy="15">{{ x.lines[1] }}</tspan>
            </text>
          </g>

          <g class="here" aria-hidden="true">
            <circle class="ring" :cx="here[0]" :cy="here[1]" r="9" />
            <circle :cx="here[0]" :cy="here[1]" r="8" fill="#2f6bff" stroke="#fff" stroke-width="3" />
          </g>
          <text :x="wide ? here[0] - 4 : here[0] + 16" :y="wide ? here[1] + 30 : here[1] + 4" :text-anchor="wide ? 'end' : 'start'" class="lbl" aria-hidden="true">You are here</text>
        </svg>
      </div>

      <Transition name="card">
        <div v-if="cur" :key="cur.id" class="map-card card" role="region" :aria-label="cur.name">
          <img :src="`media/${cur.cover}.webp`" alt="" width="960" height="540" />
          <div class="mc-txt">
            <p class="mc-name">{{ cur.name }} <span>· stall {{ cur.no }}</span></p>
            <p class="mc-tag">{{ cur.tag }}</p>
            <p v-if="curStatus" class="mc-status" :class="curStatus">{{ STATUS_TEXT[curStatus] }}</p>
            <div class="mc-row">
              <QueueBadge v-if="curStatus !== 'ready' && curStatus !== 'collected'" :mins="state.queue[cur.id]" />
              <button type="button" class="pill-btn sm" @click="go(`#/stall/${cur.id}`)">Open menu <Icon name="arrow" /></button>
            </div>
          </div>
          <button type="button" class="x" aria-label="Close" @click="sel = null"><Icon name="close" /></button>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.layout {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
}
.top {
  padding: calc(var(--sat) + 22px) 16px 4px;
}
.sub {
  margin: 6px 0 0;
  color: var(--muted);
  font-size: 15px;
}
.legend {
  list-style: none;
  display: flex;
  gap: 16px;
  margin: 10px 0 0;
  padding: 0;
  font: 600 13px/1 var(--body);
}
.legend li {
  display: flex;
  align-items: center;
  gap: 6px;
}
.sw {
  width: 16px;
  height: 16px;
  border-radius: 5px;
  background: var(--card);
}
.sw.ready {
  box-shadow: 0 0 0 3px var(--pickle);
}
.sw.cooking {
  border: 2px dashed var(--tomato);
}
.map-box {
  flex: 1;
  min-height: 0;
  padding: 10px 12px 12px;
}
svg {
  width: 100%;
  height: 100%;
}
.lbl {
  font: 700 12px var(--body);
  fill: var(--ink);
}
.ico-t {
  font: 800 9px var(--body);
  fill: var(--ink);
}
.gate-t {
  font: 800 11px var(--body);
  fill: #fff;
  letter-spacing: 0.05em;
}
.stall {
  cursor: pointer;
  outline: none;
}
.box {
  stroke: var(--ink);
  stroke-width: 2.5;
  transition: stroke-width 0.15s;
}
.stall:hover .box {
  stroke-width: 3.5;
}
.stall:focus-visible .box {
  stroke: var(--tomato);
  stroke-width: 4;
}
.stall.sel .box {
  stroke-width: 4.5;
}
.no-c {
  fill: #fffaf2;
  stroke: var(--ink);
  stroke-width: 2;
}
.no-t {
  font: 800 12px var(--display);
  fill: var(--ink);
}
.name {
  font: 800 12.5px var(--body);
  fill: var(--ink);
  pointer-events: none;
}
.stall.cooking .box {
  stroke: var(--tomato);
  stroke-dasharray: 7 5;
  animation: march 1s linear infinite;
}
@keyframes march {
  to {
    stroke-dashoffset: -24;
  }
}
.halo {
  fill: none;
  stroke: var(--pickle);
  stroke-width: 4;
  animation: halo 1.4s ease-in-out infinite;
}
@keyframes halo {
  50% {
    opacity: 0.25;
  }
}
.ring {
  fill: rgba(47, 107, 255, 0.25);
  transform-box: fill-box;
  transform-origin: center;
  animation: ping 1.8s ease-out infinite;
}
@keyframes ping {
  from {
    transform: scale(1);
    opacity: 1;
  }
  to {
    transform: scale(3);
    opacity: 0;
  }
}

.map-card {
  position: absolute;
  z-index: 3;
  left: 12px;
  right: 12px;
  bottom: 12px;
  display: flex;
  gap: 12px;
  max-width: 520px;
  margin: 0 auto;
  padding: 12px 8px 12px 12px;
}
.map-card img {
  width: 72px;
  height: 72px;
  border-radius: 14px;
  object-fit: cover;
  box-shadow: 0 0 0 2px var(--ink);
  flex: none;
}
.mc-txt {
  flex: 1;
  min-width: 0;
}
.mc-name {
  margin: 2px 0 2px;
  font: 800 18px/1.1 var(--display);
}
.mc-name span {
  font: 600 13px/1 var(--body);
  color: var(--muted);
}
.mc-tag {
  margin: 0;
  font-size: 14px;
  color: var(--muted);
}
.mc-status {
  margin: 6px 0 0;
  font: 700 14px/1.3 var(--body);
}
.mc-status.ready {
  color: #13532e;
}
.mc-status.cooking {
  color: var(--tomato-ink);
}
.mc-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 10px;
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
.x {
  display: grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  margin-top: -6px;
}
.x svg {
  width: 18px;
  height: 18px;
}
.card-enter-active,
.card-leave-active {
  transition: transform 0.3s var(--ease), opacity 0.2s;
}
.card-enter-from,
.card-leave-to {
  transform: translateY(24px);
  opacity: 0;
}

@media (orientation: landscape) and (max-height: 500px) {
  .layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(260px, 36%);
    grid-template-rows: auto 1fr;
  }
  .map-box {
    grid-column: 1;
    grid-row: 1 / 3;
    padding: 8px;
  }
  .top {
    grid-column: 2;
    padding: 14px 16px 0 4px;
  }
  .top .h-screen {
    font-size: 26px;
  }
  .map-card {
    left: auto;
    right: 12px;
    width: calc(36% - 12px);
    min-width: 248px;
    flex-direction: column;
  }
  .map-card img {
    display: none;
  }
  .x {
    position: absolute;
    top: 6px;
    right: 4px;
  }
}
</style>
