<script setup>
import Icon from './Icon.vue';
import { state, go } from '../store.js';
function open() {
  state.toast = null;
  go('#/order');
}
</script>

<template>
  <div class="toast-zone" role="status" aria-live="polite">
    <Transition name="toast">
      <div v-if="state.toast" :key="state.toast.id" class="toast">
        <button type="button" class="body" @click="open">
          <span class="tick"><Icon name="check" /></span>
          <span class="txt">
            <b>{{ state.toast.title }}</b>
            <span>{{ state.toast.text }}</span>
          </span>
        </button>
        <button type="button" class="x" aria-label="Dismiss" @click="state.toast = null"><Icon name="close" /></button>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.toast-zone {
  position: absolute;
  z-index: 60;
  top: calc(var(--sat) + 8px);
  left: 10px;
  right: 10px;
  pointer-events: none;
}
.toast {
  display: flex;
  align-items: stretch;
  max-width: 460px;
  margin: 0 auto;
  background: var(--card);
  border-radius: 20px;
  box-shadow: 0 0 0 2px var(--ink), 0 4px 0 var(--ink), 0 14px 30px rgba(0, 0, 0, 0.18);
  pointer-events: auto;
}
.body {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 4px 12px 12px;
  text-align: left;
  min-width: 0;
}
.tick {
  display: grid;
  place-items: center;
  flex: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--pickle);
  color: #fff;
}
.tick svg {
  width: 22px;
  height: 22px;
}
.txt {
  display: grid;
  gap: 2px;
  font-size: 14px;
  line-height: 1.3;
  color: var(--muted);
}
.txt b {
  color: var(--ink);
  font: 800 16px/1.2 var(--display);
}
.x {
  flex: none;
  display: grid;
  place-items: center;
  width: 44px;
}
.x svg {
  width: 18px;
  height: 18px;
}
.toast-enter-active,
.toast-leave-active {
  transition: transform 0.4s var(--ease), opacity 0.3s;
}
.toast-enter-from,
.toast-leave-to {
  transform: translateY(-130%);
  opacity: 0;
}
</style>
