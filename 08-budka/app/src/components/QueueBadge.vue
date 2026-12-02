<script setup>
import { computed } from 'vue';
import Icon from './Icon.vue';
const props = defineProps({ mins: Number });
const level = computed(() => (props.mins <= 4 ? 'short' : props.mins <= 8 ? 'mid' : 'long'));
</script>

<template>
  <span class="q" :class="level" :title="`About ${mins} minutes in the queue`">
    <Icon name="clock" />
    <Transition name="tick" mode="out-in"><span :key="mins">~{{ mins }} min</span></Transition>
  </span>
</template>

<style scoped>
.q {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px 5px 8px;
  border-radius: 999px;
  font: 700 13px/1 var(--body);
  font-variant-numeric: tabular-nums;
  box-shadow: inset 0 0 0 1.5px var(--ink);
  white-space: nowrap;
}
.q svg {
  width: 14px;
  height: 14px;
}
.short {
  background: var(--pickle-soft);
  color: #13532e;
}
.mid {
  background: #ffeab0;
  color: var(--ink);
}
.long {
  background: #ffd8cc;
  color: #8a1f06;
}
.tick-enter-active,
.tick-leave-active {
  transition: transform 0.25s var(--ease), opacity 0.25s;
}
.tick-enter-from {
  transform: translateY(60%);
  opacity: 0;
}
.tick-leave-to {
  transform: translateY(-60%);
  opacity: 0;
}
</style>
