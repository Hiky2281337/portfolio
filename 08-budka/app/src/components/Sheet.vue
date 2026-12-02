<script setup>
// Bottom sheet. Drag the top part down to close it (past 120px or with a quick
// flick), tap the dimmed backdrop, or press Escape. Focus stays inside while it
// is open and goes back to the button that opened it.
import { ref, watch, nextTick, onBeforeUnmount } from 'vue';

const props = defineProps({ open: Boolean, label: String, wide: Boolean });
const emit = defineEmits(['close']);

const panel = ref(null);
const dy = ref(0);
const dragging = ref(false);
let startY = 0, lastY = 0, lastT = 0, speed = 0, k = 1, returnTo = null;

// An open sheet adds a history entry, so the phone's back gesture closes the
// sheet instead of leaving the screen.
let pushed = false, openHref = '';
function onPop() {
  if (!pushed) return;
  pushed = false;
  emit('close');
}

function onKey(e) {
  if (e.key === 'Escape') {
    e.preventDefault();
    emit('close');
  } else if (e.key === 'Tab' && panel.value) {
    const f = [...panel.value.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href], [tabindex="0"]')];
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.value)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
}

watch(
  () => props.open,
  async (open) => {
    if (open) {
      returnTo = document.activeElement;
      dy.value = 0;
      history.pushState({ sheet: true }, '');
      openHref = location.href;
      pushed = true;
      addEventListener('popstate', onPop);
      document.addEventListener('keydown', onKey);
      await nextTick();
      panel.value?.focus({ preventScroll: true });
    } else {
      document.removeEventListener('keydown', onKey);
      removeEventListener('popstate', onPop);
      // Closed by a button or a drag: drop the entry we added, unless the app
      // has already moved to another screen.
      if (pushed && location.href === openHref) history.back();
      pushed = false;
      await nextTick();
      if (returnTo && returnTo.isConnected) returnTo.focus({ preventScroll: true });
      returnTo = null;
    }
  },
);
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey);
  removeEventListener('popstate', onPop);
});

function down(e) {
  if (e.button > 0 || e.target.closest('button, a, input')) return;
  dragging.value = true;
  startY = lastY = e.clientY;
  lastT = e.timeStamp;
  speed = 0;
  // The phone frame on desktop is scaled; convert screen pixels to frame pixels.
  k = panel.value.getBoundingClientRect().height / panel.value.offsetHeight || 1;
  e.currentTarget.setPointerCapture(e.pointerId);
}
function move(e) {
  if (!dragging.value) return;
  const d = (e.clientY - startY) / k;
  dy.value = d > 0 ? d : d * 0.15;
  const dt = e.timeStamp - lastT;
  if (dt > 0) {
    speed = (e.clientY - lastY) / k / dt;
    lastY = e.clientY;
    lastT = e.timeStamp;
  }
}
function up() {
  if (!dragging.value) return;
  dragging.value = false;
  if (dy.value > 120 || (speed > 0.6 && dy.value > 20)) emit('close');
  else dy.value = 0;
}
</script>

<template>
  <Transition name="sheet">
    <div v-if="open" class="sheet-wrap" @click.self="emit('close')">
      <div
        ref="panel"
        class="sheet"
        :class="{ wide, dragging }"
        role="dialog"
        aria-modal="true"
        :aria-label="label"
        tabindex="-1"
        :style="dy ? { transform: `translateY(${dy}px)` } : null"
      >
        <div class="grip-zone" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up">
          <span class="grip" aria-hidden="true"></span>
          <slot name="top" />
        </div>
        <div class="sheet-body"><slot /></div>
        <div v-if="$slots.foot" class="sheet-foot"><slot name="foot" /></div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.sheet-wrap {
  position: absolute;
  inset: 0;
  z-index: 40;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(31, 26, 20, 0.5);
  transition: opacity 0.34s var(--ease);
}
.sheet {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 560px;
  max-height: calc(100% - var(--sat) - 16px);
  background: var(--paper);
  border-radius: 28px 28px 0 0;
  box-shadow: 0 -2px 0 2px var(--ink);
  transition: transform 0.34s var(--ease);
  outline: none;
  overflow: hidden;
}
.sheet.dragging {
  transition: none;
}
.grip-zone {
  position: relative;
  flex: none;
  touch-action: none;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
}
.grip {
  position: absolute;
  z-index: 2;
  top: 8px;
  left: 50%;
  width: 44px;
  height: 5px;
  margin-left: -22px;
  border-radius: 9px;
  background: rgba(31, 26, 20, 0.35);
}
.sheet-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.sheet-foot {
  flex: none;
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 12px 16px calc(12px + var(--sab));
  background: var(--paper);
  border-top: 2px solid var(--line);
}
.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
}
.sheet-enter-from .sheet {
  transform: translateY(100%);
}
.sheet-leave-to .sheet {
  transform: translateY(100%) !important;
}

@media (orientation: landscape) and (max-height: 500px) {
  .sheet {
    max-height: calc(100% - 8px);
    max-width: 600px;
  }
}
</style>
