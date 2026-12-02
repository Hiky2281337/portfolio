<script setup>
import Icon from './Icon.vue';
// Quantity control. With min 0 the minus turns into a bin at 1, so the
// last tap removes the line and the button says so.
const props = defineProps({ modelValue: Number, min: { type: Number, default: 1 }, max: { type: Number, default: 20 }, label: String, small: Boolean });
const emit = defineEmits(['update:modelValue']);
const set = (v) => emit('update:modelValue', Math.min(props.max, Math.max(props.min, v)));
</script>

<template>
  <div class="stepper" :class="{ small }" role="group" :aria-label="`Quantity of ${label}`">
    <button
      type="button"
      :aria-label="min === 0 && modelValue === 1 ? `Remove ${label}` : `One less ${label}`"
      :disabled="modelValue <= min"
      @click="set(modelValue - 1)"
    >
      <Icon :name="min === 0 && modelValue === 1 ? 'trash' : 'minus'" />
    </button>
    <output aria-live="polite">{{ modelValue }}</output>
    <button type="button" :aria-label="`One more ${label}`" :disabled="modelValue >= max" @click="set(modelValue + 1)">
      <Icon name="plus" />
    </button>
  </div>
</template>

<style scoped>
.stepper {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  background: var(--card);
  box-shadow: inset 0 0 0 2px var(--ink);
  height: 52px;
  flex: none;
}
.stepper button {
  display: grid;
  place-items: center;
  width: 48px;
  height: 100%;
  border-radius: 999px;
}
.stepper button:disabled {
  opacity: 0.3;
  cursor: default;
}
.stepper button:not(:disabled):active {
  background: var(--cream);
}
.stepper svg {
  width: 18px;
  height: 18px;
}
output {
  min-width: 22px;
  text-align: center;
  font: 800 18px/1 var(--display);
  font-variant-numeric: tabular-nums;
}
.small {
  height: 44px;
}
.small button {
  width: 44px;
}
.small output {
  font-size: 16px;
  min-width: 16px;
}
</style>
