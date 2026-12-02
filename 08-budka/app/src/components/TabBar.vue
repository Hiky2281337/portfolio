<script setup>
import { computed } from 'vue';
import Icon from './Icon.vue';
import { state, go, bagCount, readyCount, orderDone } from '../store.js';

const tabs = computed(() => [
  { id: 'market', href: '#/', icon: 'home', label: 'Market' },
  { id: 'map', href: '#/map', icon: 'map', label: 'Map' },
  { id: 'bag', href: '#/bag', icon: 'bag', label: 'Bag' },
  ...(state.order ? [{ id: 'order', href: '#/order', icon: 'receipt', label: 'Order' }] : []),
]);
const hidden = computed(() => state.route.name === 'stall');

function tap(t) {
  if (state.route.name === t.id) {
    document.querySelector('.screen [data-scroller]')?.scrollTo({ top: 0, behavior: 'smooth' });
  } else go(t.href);
}
</script>

<template>
  <nav class="tabbar" :class="{ hidden }" :inert="hidden" aria-label="App sections">
    <a
      v-for="t in tabs"
      :key="t.id"
      :href="t.href"
      class="tab"
      :aria-current="state.route.name === t.id ? 'page' : undefined"
      @click.prevent="tap(t)"
    >
      <span class="ico" :data-bag-target="t.id === 'bag' ? '' : undefined">
        <Icon :name="t.icon" />
        <span v-if="t.id === 'bag' && bagCount" class="count">{{ bagCount }}<span class="sr-only"> items</span></span>
        <span v-if="t.id === 'order' && readyCount" class="ready"><span class="sr-only">, ready to collect</span></span>
        <span v-if="t.id === 'order' && !readyCount && !orderDone" class="cooking"><span class="sr-only">, cooking</span></span>
      </span>
      <span class="label">{{ t.label }}</span>
    </a>
  </nav>
</template>

<style scoped>
.tabbar {
  position: absolute;
  z-index: 20;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: space-around;
  height: calc(var(--tab) + var(--sab));
  padding: 0 8px var(--sab);
  background: var(--paper);
  box-shadow: 0 -2px 0 var(--ink);
  transition: transform 0.38s var(--ease);
}
.tabbar.hidden {
  transform: translateY(calc(100% + 4px));
}
.tab {
  flex: 1;
  max-width: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  text-decoration: none;
  color: var(--muted);
  font: 700 12px/1 var(--body);
  user-select: none;
  -webkit-user-select: none;
}
.ico {
  position: relative;
  display: grid;
  place-items: center;
  width: 52px;
  height: 32px;
  border-radius: 999px;
  transition: background-color 0.2s, box-shadow 0.2s;
}
.ico svg {
  width: 22px;
  height: 22px;
}
.tab[aria-current] {
  color: var(--ink);
}
.tab[aria-current] .ico {
  background: var(--mustard);
  box-shadow: inset 0 0 0 2px var(--ink);
}
.tab:active .ico {
  transform: scale(0.94);
}
.count {
  position: absolute;
  top: -5px;
  right: 2px;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--tomato);
  color: #fff;
  font: 800 12px/20px var(--body);
  text-align: center;
  box-shadow: 0 0 0 2px var(--paper);
}
.ready,
.cooking {
  position: absolute;
  top: -2px;
  right: 6px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  box-shadow: 0 0 0 2px var(--paper);
}
.ready {
  background: var(--pickle);
  animation: pulse 1.4s ease-in-out infinite;
}
.cooking {
  background: var(--mustard);
  box-shadow: 0 0 0 2px var(--paper), inset 0 0 0 2px var(--ink);
}
@keyframes pulse {
  50% {
    transform: scale(1.35);
  }
}

@media (orientation: landscape) and (max-height: 500px) {
  .tab {
    gap: 2px;
    font-size: 11px;
  }
  .ico {
    height: 28px;
  }
  .ico svg {
    width: 20px;
    height: 20px;
  }
}
</style>
