<script setup>
// Swipe a bag line to the left to remove it. Vertical moves are left to the
// browser (touch-action: pan-y), so the list still scrolls normally.
import { ref } from 'vue';
import Icon from './Icon.vue';

const emit = defineEmits(['remove']);
const row = ref(null);
const x = ref(0);
const dragging = ref(false);
let sx = 0, sy = 0, mode = null, k = 1, w = 1, active = false;

function down(e) {
  if (e.button > 0 || e.target.closest('button, a, input')) return;
  active = true;
  mode = null;
  sx = e.clientX;
  sy = e.clientY;
  w = row.value.offsetWidth;
  k = row.value.getBoundingClientRect().width / w || 1;
}
function move(e) {
  if (!active) return;
  const dx = (e.clientX - sx) / k, dy = (e.clientY - sy) / k;
  if (!mode) {
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      mode = 'x';
      dragging.value = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    } else if (Math.abs(dy) > 8) {
      active = false;
      return;
    } else return;
  }
  x.value = dx < 0 ? dx : dx * 0.15;
}
function up() {
  if (!active) return;
  active = false;
  dragging.value = false;
  if (mode === 'x' && x.value < -w * 0.35) {
    x.value = -w;
    setTimeout(() => emit('remove'), 200);
  } else x.value = 0;
}
</script>

<template>
  <li class="swipe">
    <span class="under" aria-hidden="true" :style="{ opacity: Math.min(1, -x / 60) }"><Icon name="trash" />Remove</span>
    <div
      ref="row"
      class="row"
      :class="{ dragging }"
      :style="x ? { transform: `translateX(${x}px)` } : null"
      @pointerdown="down"
      @pointermove="move"
      @pointerup="up"
      @pointercancel="up"
    >
      <slot />
    </div>
  </li>
</template>

<style scoped>
.swipe {
  position: relative;
  overflow: hidden;
}
.under {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  padding-right: 18px;
  background: var(--tomato);
  color: #fff;
  font: 800 15px/1 var(--body);
}
.under svg {
  width: 20px;
  height: 20px;
}
.row {
  position: relative;
  background: var(--card);
  touch-action: pan-y;
  transition: transform 0.28s var(--ease);
}
.row.dragging {
  transition: none;
}
</style>
