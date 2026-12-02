<script setup>
import { computed, ref, nextTick } from 'vue';
import Icon from './Icon.vue';
import Stepper from './Stepper.vue';
import QueueBadge from './QueueBadge.vue';
import SwipeRow from './SwipeRow.vue';
import { state, go, setQty, bagCount, bagTotal, bagByStall, unitPrice, optionText, placeOrder } from '../store.js';
import { stallById, dishOf, money } from '../data.js';

const PICKUP = [
  { id: 'asap', label: 'ASAP' },
  { id: '30', label: 'In 30 min' },
  { id: '60', label: 'In 60 min' },
];
const pickup = ref('asap');
const name = ref(state.order?.name || '');
const err = ref(false);
const busy = ref(false);
const nameInput = ref(null);

const longest = computed(() => Math.max(0, ...bagByStall.value.map((g) => state.queue[g.stall])));
const eta = computed(() => (pickup.value === 'asap' ? `First part ready in about ${Math.max(2, Math.min(...bagByStall.value.map((g) => state.queue[g.stall])))} min, all of it in about ${Math.max(2, longest.value)} min.` : `Every stall times your food for ${pickup.value} minutes from now.`));

async function pay() {
  if (!name.value.trim()) {
    err.value = true;
    await nextTick();
    nameInput.value.focus();
    nameInput.value.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return;
  }
  busy.value = true;
  await new Promise((r) => setTimeout(r, 700));
  placeOrder(name.value.trim(), pickup.value);
  busy.value = false;
  go('#/order');
}
</script>

<template>
  <div class="screen bag">
    <div class="scroll" data-scroller>
      <div class="wrap">
        <header class="top">
          <h1 class="h-screen">Your bag</h1>
          <p v-if="bagCount" class="sub">{{ bagCount }} {{ bagCount === 1 ? 'item' : 'items' }} from {{ bagByStall.length }} {{ bagByStall.length === 1 ? 'stall' : 'stalls' }}, one payment</p>
        </header>

        <div v-if="!bagCount" class="empty">
          <span class="empty-icon"><Icon name="bag" /></span>
          <h2>Nothing here yet</h2>
          <p>Add dishes from any stall. They all go in this one bag and you pay once.</p>
          <button type="button" class="pill-btn" @click="go('#/')">Browse the stalls</button>
        </div>

        <template v-else>
          <section v-for="g in bagByStall" :key="g.stall" class="group card" :aria-label="stallById[g.stall].name">
            <header class="g-head">
              <img :src="`media/${stallById[g.stall].cover}.webp`" alt="" width="960" height="540" />
              <span class="g-txt">
                <span class="g-name">{{ stallById[g.stall].name }}</span>
                <span class="g-meta">Stall {{ stallById[g.stall].no }} <QueueBadge :mins="state.queue[g.stall]" /></span>
              </span>
              <a :href="`#/stall/${g.stall}`" class="more" @click.prevent="go(`#/stall/${g.stall}`)">Add more</a>
            </header>
            <TransitionGroup tag="ul" name="line" class="lines">
              <SwipeRow v-for="l in g.lines" :key="l.key" @remove="setQty(l.key, 0)">
                <div class="line">
                  <img :src="`media/${dishOf(l.stall, l.dish).img}.webp`" alt="" width="560" height="560" />
                  <span class="l-txt">
                    <span class="l-name">{{ dishOf(l.stall, l.dish).name }}</span>
                    <span v-if="optionText(l.stall, l.dish, l.opts)" class="l-opts">{{ optionText(l.stall, l.dish, l.opts) }}</span>
                    <span class="l-price">{{ money(unitPrice(l.stall, l.dish, l.opts) * l.qty) }}</span>
                  </span>
                  <Stepper small :min="0" :model-value="l.qty" :label="dishOf(l.stall, l.dish).name" @update:model-value="setQty(l.key, $event)" />
                </div>
              </SwipeRow>
            </TransitionGroup>
          </section>
          <p class="hint">Swipe a line to the left to remove it.</p>

          <section class="card block" aria-labelledby="pick-h">
            <h2 id="pick-h" class="b-h">Pickup</h2>
            <div class="seg" role="radiogroup" aria-labelledby="pick-h">
              <label v-for="p in PICKUP" :key="p.id" class="chip">
                <input v-model="pickup" type="radio" name="pickup" :value="p.id" />
                <span>{{ p.label }}</span>
              </label>
            </div>
            <p class="eta"><Icon name="clock" />{{ eta }}</p>
          </section>

          <section class="card block">
            <label for="order-name" class="b-h">Name for the order</label>
            <p class="b-sub">Stalls call this name with your number.</p>
            <input
              id="order-name"
              ref="nameInput"
              v-model="name"
              class="field"
              :class="{ bad: err && !name.trim() }"
              type="text"
              autocomplete="given-name"
              autocapitalize="words"
              enterkeyhint="done"
              maxlength="24"
              placeholder="First name"
              :aria-invalid="err && !name.trim()"
              aria-describedby="name-err"
              @input="err = false"
              @keydown.enter="$event.target.blur()"
            />
            <p id="name-err" class="err" :hidden="!(err && !name.trim())">Add a name so the stalls know who to call.</p>
          </section>

          <dl class="sum">
            <div class="total"><dt>Total</dt><dd>{{ money(bagTotal) }}</dd></div>
          </dl>
        </template>
      </div>

      <div v-if="bagCount" class="paybar">
        <div class="wrap pay-in">
          <button type="button" class="pill-btn pill-btn--tomato pay" :disabled="busy" @click="pay">
            <span>{{ busy ? 'Paying…' : 'Pay' }}</span>
            <span>{{ money(bagTotal) }}</span>
          </button>
          <p class="demo">Demo: nothing is charged.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.top {
  padding: calc(var(--sat) + 22px) 16px 8px;
}
.sub {
  margin: 6px 0 0;
  color: var(--muted);
  font-weight: 600;
}
.group {
  margin: 14px 16px 0;
  overflow: hidden;
}
.g-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-bottom: 2px solid var(--ink);
  background: var(--paper);
}
.g-head img {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  object-fit: cover;
  box-shadow: 0 0 0 2px var(--ink);
}
.g-txt {
  flex: 1;
  display: grid;
  gap: 5px;
  min-width: 0;
}
.g-name {
  font: 800 18px/1.1 var(--display);
}
.g-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font: 600 13px/1 var(--body);
  color: var(--muted);
}
.more {
  display: grid;
  place-items: center;
  min-height: 40px;
  padding: 0 14px;
  border-radius: 999px;
  box-shadow: inset 0 0 0 2px var(--ink);
  font: 700 14px/1 var(--body);
  text-decoration: none;
  white-space: nowrap;
}
.more:active {
  background: var(--cream);
}
.lines {
  position: relative;
  list-style: none;
  margin: 0;
  padding: 0;
}
.lines > li + li {
  border-top: 2px dashed var(--line);
}
.line {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
}
.line img {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  object-fit: cover;
  flex: none;
}
.l-txt {
  flex: 1;
  display: grid;
  gap: 3px;
  min-width: 0;
}
.l-name {
  font: 700 16px/1.2 var(--body);
}
.l-opts {
  font-size: 13px;
  color: var(--muted);
}
.l-price {
  font: 800 16px/1 var(--display);
  font-variant-numeric: tabular-nums;
}
.line-move,
.line-leave-active {
  transition: transform 0.3s var(--ease), opacity 0.25s;
}
.line-leave-active {
  position: absolute;
  left: 0;
  right: 0;
}
.line-leave-to {
  opacity: 0;
}
.hint {
  margin: 10px 16px 0;
  font-size: 13px;
  color: var(--muted);
}
.block {
  margin: 18px 16px 0;
  padding: 16px;
}
.b-h {
  display: block;
  margin: 0 0 10px;
  font: 800 19px/1.1 var(--display);
}
.b-sub {
  margin: -4px 0 10px;
  font-size: 14px;
  color: var(--muted);
}
.seg {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  padding: 4px;
  gap: 4px;
  border-radius: 999px;
  background: var(--cream);
  box-shadow: inset 0 0 0 2px var(--ink);
}
.chip {
  position: relative;
  display: grid;
}
.chip input {
  position: absolute;
  inset: 0;
  opacity: 0;
  margin: 0;
  cursor: pointer;
}
.chip span {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 6px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 15px;
  white-space: nowrap;
}
.chip input:checked + span {
  background: var(--mustard);
  box-shadow: inset 0 0 0 2px var(--ink);
}
.chip input:focus-visible + span {
  outline: 3px solid var(--tomato);
  outline-offset: 2px;
}
.eta {
  display: flex;
  gap: 8px;
  margin: 12px 0 0;
  font-size: 14px;
  color: var(--muted);
}
.eta svg {
  width: 18px;
  height: 18px;
  flex: none;
  margin-top: 1px;
}
.field {
  width: 100%;
  min-height: 52px;
  padding: 0 16px;
  border: 0;
  border-radius: 16px;
  background: var(--cream);
  box-shadow: inset 0 0 0 2px var(--ink);
  font-size: 16px;
}
.field::placeholder {
  color: #8d8273;
}
.field:focus {
  outline: none;
  box-shadow: inset 0 0 0 3px var(--tomato);
}
.field.bad {
  box-shadow: inset 0 0 0 3px var(--tomato);
  background: #fff0ea;
}
.err {
  margin: 8px 0 0;
  font: 700 14px/1.3 var(--body);
  color: var(--tomato-ink);
}
.sum {
  margin: 18px 16px 0;
  padding: 0 4px;
}
.sum div {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
}
.sum dt {
  color: var(--muted);
}
.sum dd {
  margin: 0;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.sum .total {
  padding-top: 4px;
}
.sum .total dt,
.sum .total dd {
  color: var(--ink);
  font: 800 20px/1 var(--display);
}
.bag .scroll {
  padding-bottom: 0;
}
.paybar {
  position: sticky;
  bottom: 0;
  z-index: 4;
  margin-top: 16px;
  padding: 14px 16px 10px;
  background: linear-gradient(transparent, var(--cream) 22%);
}
.pay-in {
  display: grid;
  gap: 6px;
}
.pay {
  width: 100%;
  justify-content: space-between;
  min-height: 56px;
  font-size: 17px;
}
.pay:disabled {
  opacity: 0.7;
}
.demo {
  margin: 0;
  text-align: center;
  font-size: 13px;
  color: var(--muted);
}

@media (orientation: landscape) and (max-height: 500px) {
  .top {
    padding-top: 14px;
  }
  .paybar {
    position: static;
    padding-top: 8px;
    background: none;
  }
  .pay-in {
    display: flex;
    flex-direction: row-reverse;
    align-items: center;
    gap: 16px;
  }
  .pay {
    width: auto;
    flex: 0 1 320px;
    min-height: 48px;
    gap: 24px;
  }
  .demo {
    flex: 1;
    text-align: left;
  }
}
</style>
