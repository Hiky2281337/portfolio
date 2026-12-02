<script setup>
import Sheet from './Sheet.vue';
import Icon from './Icon.vue';
import { state } from '../store.js';

function reset() {
  state.bag.splice(0);
  state.order = null;
  state.about = false;
}
</script>

<template>
  <Sheet :open="state.about" label="About this demo" @close="state.about = false">
    <template #top>
      <div class="head">
        <h2>About this demo</h2>
        <button type="button" class="icon-btn" aria-label="Close" @click="state.about = false"><Icon name="close" /></button>
      </div>
    </template>
    <div class="txt">
      <p>
        BUDKA is a portfolio project: a phone app for a street-food market where seven stalls share one bag, one payment and one
        pickup number.
      </p>
      <ul>
        <li>Nothing is charged and no order leaves this browser.</li>
        <li>The order clock runs 20 times faster, so you can watch a whole order go from the grill to “ready”.</li>
        <li>Your bag and order are kept in this browser’s local storage.</li>
        <li>Yard Market, the stalls and the prices are made up.</li>
      </ul>
      <p class="small">Built with Vue 3 and Vite. Photos and video: Mixkit, free licence.</p>
    </div>
    <template #foot>
      <button type="button" class="pill-btn pill-btn--ghost reset" @click="reset">Clear bag and order</button>
    </template>
  </Sheet>
</template>

<style scoped>
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 26px 18px 4px;
}
h2 {
  margin: 0;
  font: 800 26px/1.05 var(--display);
  letter-spacing: -0.02em;
}
.txt {
  padding: 4px 18px 16px;
}
ul {
  padding-left: 20px;
  margin: 0 0 14px;
}
li {
  margin-bottom: 6px;
}
.small {
  font-size: 14px;
  color: var(--muted);
  margin: 0;
}
.reset {
  flex: 1;
}
</style>
