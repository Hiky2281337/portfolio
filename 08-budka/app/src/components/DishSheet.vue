<script setup>
import { computed, ref, watch } from 'vue';
import Sheet from './Sheet.vue';
import Icon from './Icon.vue';
import Stepper from './Stepper.vue';
import QueueBadge from './QueueBadge.vue';
import { state, addToBag, unitPrice } from '../store.js';
import { stallById, dishOf, money } from '../data.js';
import { fly } from '../fly.js';

// Keep the last dish on screen while the sheet slides away.
const cur = ref(null);
const opts = ref({});
const qty = ref(1);

watch(
  () => state.sheet,
  (s) => {
    if (!s) return;
    cur.value = s;
    const o = {};
    for (const g of dishOf(s.stall, s.dish).options || []) o[g.id] = g.type === 'one' ? g.choices[0].id : [];
    opts.value = o;
    qty.value = 1;
  },
  { immediate: true },
);

const stall = computed(() => cur.value && stallById[cur.value.stall]);
const dish = computed(() => cur.value && dishOf(cur.value.stall, cur.value.dish));
const total = computed(() => (dish.value ? unitPrice(stall.value.id, dish.value.id, opts.value) * qty.value : 0));
const clean = (label) => label.replace(/\s*\(.*\)/, '');

function add(e) {
  const o = {};
  for (const [k, v] of Object.entries(opts.value)) o[k] = Array.isArray(v) ? [...v].sort() : v;
  addToBag(stall.value.id, dish.value.id, o, qty.value);
  fly(e.currentTarget, dish.value.img);
  state.sheet = null;
}
</script>

<template>
  <Sheet :open="!!state.sheet" :label="dish ? dish.name : 'Dish'" @close="state.sheet = null">
    <template #top>
      <div v-if="dish" class="hero">
        <img :src="`media/${dish.img}.webp`" alt="" width="560" height="560" />
        <button type="button" class="icon-btn close" aria-label="Close" @click="state.sheet = null"><Icon name="close" /></button>
      </div>
    </template>

    <div v-if="dish" class="info">
      <p class="from">
        <span>{{ stall.name }} · stall {{ stall.no }}</span>
        <QueueBadge :mins="state.queue[stall.id]" />
      </p>
      <h2>{{ dish.name }}</h2>
      <p class="desc">{{ dish.desc }}</p>
      <p class="flags">
        <span class="price">{{ money(dish.price) }}</span>
        <span v-if="dish.hot" class="flag hot"><Icon name="fire" />Popular</span>
        <span v-if="dish.veg" class="flag veg"><Icon name="leaf" />Vegetarian</span>
      </p>

      <fieldset v-for="g in dish.options" :key="g.id" class="opt">
        <legend>
          {{ g.label }}
          <small>{{ g.type === 'one' ? 'Pick one' : 'Optional, pick any' }}</small>
        </legend>
        <div class="chips">
          <label v-for="c in g.choices" :key="c.id" class="chip">
            <input :type="g.type === 'one' ? 'radio' : 'checkbox'" :name="g.id" :value="c.id" v-model="opts[g.id]" />
            <span>
              {{ clean(c.label) }}
              <b v-if="c.add">+{{ money(c.add) }}</b>
            </span>
          </label>
        </div>
      </fieldset>
    </div>

    <template #foot>
      <Stepper v-if="dish" v-model="qty" :label="dish.name" />
      <button type="button" class="pill-btn pill-btn--tomato add" @click="add">
        Add to bag <span class="sum">{{ money(total) }}</span>
      </button>
    </template>
  </Sheet>
</template>

<style scoped>
.hero {
  position: relative;
  height: 220px;
  background: var(--cream);
}
.hero img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
}
.close {
  position: absolute;
  top: 14px;
  right: 14px;
}
.info {
  padding: 16px 18px 8px;
}
.from {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 10px;
  margin: 0 0 8px;
  font: 600 14px/1.3 var(--body);
  color: var(--muted);
}
h2 {
  font: 800 28px/1.05 var(--display);
  letter-spacing: -0.02em;
  margin: 0 0 6px;
}
.desc {
  margin: 0 0 12px;
  color: var(--muted);
}
.flags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 0 0 6px;
}
.price {
  font: 800 22px/1 var(--display);
  margin-right: 4px;
}
.flag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 9px;
  border-radius: 999px;
  font: 700 12px/1 var(--body);
}
.flag svg {
  width: 13px;
  height: 13px;
}
.hot {
  background: #ffd8cc;
  color: #8a1f06;
}
.veg {
  background: var(--pickle-soft);
  color: #13532e;
}
.opt {
  border: 0;
  margin: 18px 0 0;
  padding: 0;
  min-width: 0;
}
legend {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding: 0;
  margin-bottom: 10px;
  font: 800 17px/1.2 var(--display);
}
legend small {
  font: 500 13px/1 var(--body);
  color: var(--muted);
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.chip {
  position: relative;
}
.chip input {
  position: absolute;
  opacity: 0;
  inset: 0;
  margin: 0;
  cursor: pointer;
}
.chip span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 16px;
  border-radius: 999px;
  background: var(--card);
  box-shadow: inset 0 0 0 2px var(--line);
  font-weight: 600;
  transition: background-color 0.15s, box-shadow 0.15s;
}
.chip b {
  font-weight: 700;
  color: var(--muted);
}
.chip input:checked + span {
  background: var(--mustard);
  box-shadow: inset 0 0 0 2px var(--ink);
}
.chip input:checked + span b {
  color: var(--ink);
}
.chip input:focus-visible + span {
  outline: 3px solid var(--tomato);
  outline-offset: 2px;
}
.add {
  flex: 1;
  justify-content: space-between;
  min-width: 0;
}
.sum {
  font-variant-numeric: tabular-nums;
}

@media (orientation: landscape) and (max-height: 500px) {
  .hero {
    height: 56px;
    background: var(--paper);
  }
  .hero img {
    display: none;
  }
  .close {
    top: 8px;
  }
  .info {
    padding-top: 0;
    padding-right: 72px;
  }
}
</style>
