<script setup>
import { computed, ref } from 'vue';
import Icon from './Icon.vue';
import QueueBadge from './QueueBadge.vue';
import { state, go, back, bagCount, bagTotal } from '../store.js';
import { stallById, money } from '../data.js';

const props = defineProps({ id: String });
const s = computed(() => stallById[props.id]);
const compact = ref(false);
const cover = ref(null);

function onScroll(e) {
  compact.value = e.target.scrollTop > (cover.value?.offsetHeight || 200) - 70;
}
const inBag = (dish) => state.bag.filter((l) => l.stall === props.id && l.dish === dish).reduce((n, l) => n + l.qty, 0);
const openDish = (dish) => (state.sheet = { stall: props.id, dish });
</script>

<template>
  <div class="screen stall" :style="{ '--tint': s.tint }">
    <header class="bar" :class="{ on: compact }">
      <button type="button" class="icon-btn" aria-label="Back to the market" @click="back"><Icon name="back" /></button>
      <p class="bar-title" :aria-hidden="!compact">{{ s.name }}</p>
      <button type="button" class="icon-btn bag-btn" :aria-label="`Bag, ${bagCount} items`" data-bag-target @click="go('#/bag')">
        <Icon name="bag" />
        <span v-if="bagCount" class="n" aria-hidden="true">{{ bagCount }}</span>
      </button>
    </header>

    <div class="scroll" data-scroller @scroll.passive="onScroll">
      <div ref="cover" class="cover">
        <img :src="`media/${s.cover}.webp`" alt="" width="960" height="540" />
      </div>

      <div class="wrap">
        <div class="head">
          <p class="no">Stall {{ s.no }}</p>
          <h1 class="h-screen">{{ s.name }}</h1>
          <p class="tag">{{ s.tag }}</p>
          <p class="facts">
            <QueueBadge :mins="state.queue[s.id]" />
            <span class="rating"><Icon name="star" />{{ s.rating }}</span>
          </p>
          <p class="about">{{ s.about }}</p>
        </div>

        <h2 class="menu-h">Menu</h2>
        <ul class="menu">
          <li v-for="d in s.dishes" :key="d.id">
            <button type="button" class="dish" @click="openDish(d.id)">
              <span class="txt">
                <span class="d-name">{{ d.name }}<span v-if="inBag(d.id)" class="sr-only">, {{ inBag(d.id) }} in your bag</span></span>
                <span class="d-desc">{{ d.desc }}</span>
                <span class="d-row">
                  <span class="d-price">{{ money(d.price) }}</span>
                  <span v-if="d.hot" class="flag hot"><Icon name="fire" />Popular</span>
                  <span v-if="d.veg" class="flag veg"><Icon name="leaf" />Veg</span>
                </span>
              </span>
              <span class="pic">
                <img :src="`media/${d.img}.webp`" alt="" width="560" height="560" loading="lazy" />
                <span class="plus" :class="{ has: inBag(d.id) }" aria-hidden="true"><b v-if="inBag(d.id)">{{ inBag(d.id) }}</b><Icon v-else name="plus" /></span>
              </span>
            </button>
          </li>
        </ul>
      </div>
    </div>

    <Transition name="bagbar">
      <div v-if="bagCount" class="bagbar-zone">
        <button type="button" class="bagbar" @click="go('#/bag')">
          <span class="bb-n">{{ bagCount }}</span>
          <span class="bb-label">View bag</span>
          <span class="bb-sum">{{ money(bagTotal) }}</span>
        </button>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.bar {
  position: absolute;
  z-index: 10;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: calc(var(--sat) + 8px) 14px 8px;
  transition: background-color 0.2s, box-shadow 0.2s;
}
.bar.on {
  background: var(--paper);
  box-shadow: 0 2px 0 var(--ink);
}
.bar-title {
  flex: 1;
  margin: 0;
  min-width: 0;
  font: 800 18px/1.1 var(--display);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  opacity: 0;
  transform: translateY(6px);
  transition: opacity 0.2s, transform 0.2s var(--ease);
}
.bar.on .bar-title {
  opacity: 1;
  transform: none;
}
.bag-btn {
  position: relative;
}
.bag-btn .n {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--tomato);
  color: #fff;
  font: 800 12px/20px var(--body);
  text-align: center;
}
.stall .scroll {
  padding-bottom: calc(96px + var(--sab));
  scroll-padding-bottom: calc(96px + var(--sab));
}
.cover {
  position: relative;
  height: calc(230px + var(--sat));
  background: var(--tint);
  border-bottom: 2px solid var(--ink);
}
.cover::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: calc(var(--sat) + 40px);
  background: linear-gradient(rgba(255, 250, 242, 0.75), rgba(255, 250, 242, 0));
  pointer-events: none;
}
.cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.head {
  padding: 18px 16px 6px;
}
.no {
  display: inline-block;
  margin: 0 0 8px;
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--tint);
  box-shadow: inset 0 0 0 2px var(--ink);
  font: 800 13px/1 var(--body);
}
.tag {
  margin: 6px 0 0;
  font-weight: 600;
}
.facts {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 12px 0 0;
}
.rating {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font: 700 14px/1 var(--body);
}
.rating svg {
  width: 16px;
  height: 16px;
  fill: var(--mustard);
}
.about {
  margin: 12px 0 0;
  color: var(--muted);
}
.menu-h {
  margin: 20px 16px 4px;
  font: 800 22px/1.1 var(--display);
}
.menu {
  list-style: none;
  margin: 0;
  padding: 0 16px;
}
.menu li + li {
  border-top: 2px dashed var(--line);
}
.dish {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 16px 0;
  text-align: left;
}
.txt {
  flex: 1;
  display: grid;
  gap: 4px;
  min-width: 0;
}
.d-name {
  font: 800 18px/1.15 var(--display);
}
.d-desc {
  font-size: 14px;
  line-height: 1.35;
  color: var(--muted);
}
.d-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
}
.d-price {
  font: 800 17px/1 var(--display);
  margin-right: 2px;
}
.flag {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 4px 8px;
  border-radius: 999px;
  font: 700 12px/1 var(--body);
}
.flag svg {
  width: 12px;
  height: 12px;
}
.hot {
  background: #ffd8cc;
  color: #8a1f06;
}
.veg {
  background: var(--pickle-soft);
  color: #13532e;
}
.got {
  background: var(--ink);
  color: var(--paper);
}
.pic {
  position: relative;
  flex: none;
  width: 104px;
  height: 104px;
}
.pic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 18px;
  box-shadow: 0 0 0 2px var(--ink);
}
.plus {
  position: absolute;
  right: -6px;
  bottom: -6px;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--mustard);
  box-shadow: inset 0 0 0 2px var(--ink), 0 2px 0 var(--ink);
  transition: transform 0.15s var(--ease);
}
.plus svg {
  width: 20px;
  height: 20px;
}
.plus.has {
  background: var(--ink);
  color: var(--mustard);
  font: 800 17px/1 var(--display);
  box-shadow: 0 0 0 2px var(--paper);
}
.dish:active .plus {
  transform: scale(0.9);
}
.dish:active .pic img {
  filter: brightness(0.95);
}

.bagbar-zone {
  position: absolute;
  z-index: 12;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px 14px calc(12px + var(--sab));
  background: linear-gradient(transparent, var(--cream) 35%);
  pointer-events: none;
}
.bagbar {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  min-height: 58px;
  padding: 0 20px 0 8px;
  border-radius: 999px;
  background: var(--ink);
  color: var(--paper);
  font: 700 17px/1 var(--body);
  pointer-events: auto;
  transition: transform 0.15s var(--ease);
}
.bagbar:active {
  transform: scale(0.98);
}
.bb-n {
  display: grid;
  place-items: center;
  min-width: 42px;
  height: 42px;
  padding: 0 8px;
  border-radius: 999px;
  background: var(--mustard);
  color: var(--ink);
  font: 800 17px/1 var(--display);
}
.bb-label {
  flex: 1;
  text-align: left;
}
.bb-sum {
  font-variant-numeric: tabular-nums;
}
.bagbar-enter-active,
.bagbar-leave-active {
  transition: transform 0.35s var(--ease), opacity 0.25s;
}
.bagbar-enter-from,
.bagbar-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

@container app (min-width: 600px) {
  .menu {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 24px;
  }
  .menu li + li {
    border-top: 0;
  }
  .menu li {
    border-bottom: 2px dashed var(--line);
  }
}
@media (orientation: landscape) and (max-height: 500px) {
  .cover {
    height: 150px;
  }
  .bar {
    padding-top: 8px;
  }
  .bagbar {
    min-height: 50px;
  }
  .bagbar-zone {
    padding-top: 8px;
    padding-bottom: calc(8px + var(--sab));
  }
}
</style>
