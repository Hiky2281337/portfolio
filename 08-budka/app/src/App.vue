<script setup>
// On a phone the app fills the screen. On a desktop it runs inside a phone
// frame next to a short pitch, scaled down when the window is short.
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue';
import { state } from './store.js';
import { MARKET, STALLS } from './data.js';
import Icon from './components/Icon.vue';
import MarketScreen from './components/MarketScreen.vue';
import StallScreen from './components/StallScreen.vue';
import MapScreen from './components/MapScreen.vue';
import BagScreen from './components/BagScreen.vue';
import OrderScreen from './components/OrderScreen.vue';
import TabBar from './components/TabBar.vue';
import DishSheet from './components/DishSheet.vue';
import AboutSheet from './components/AboutSheet.vue';
import Toast from './components/Toast.vue';

const SCREENS = { market: MarketScreen, stall: StallScreen, map: MapScreen, bag: BagScreen, order: OrderScreen };
const current = computed(() => SCREENS[state.route.name]);
const key = computed(() => (state.route.name === 'stall' ? 'stall-' + state.route.id : state.route.name));
const props = computed(() => (state.route.name === 'stall' ? { id: state.route.id } : {}));
const overlay = computed(() => !!state.sheet || state.about);
function onEnter(el) {
  const a = document.activeElement;
  if (a && a !== document.body && a.isConnected) return;
  const h = el.querySelector('h1');
  if (!h) return;
  h.setAttribute('tabindex', '-1');
  h.focus({ preventScroll: true });
}
const dishCount = STALLS.reduce((n, s) => n + s.dishes.length, 0);

const framed = ref(false);
const k = ref(1);
const mq = matchMedia('(min-width: 960px) and (min-height: 640px)');
function fit() {
  framed.value = mq.matches;
  // leave room for the frame's offset shadow below it
  k.value = framed.value ? Math.min(1, (innerHeight - 64) / 864) : 1;
}
fit();
onMounted(() => addEventListener('resize', fit));
onBeforeUnmount(() => removeEventListener('resize', fit));

// The browser bar matches the top of the current screen on phones.
const meta = document.querySelector('meta[name="theme-color"]');
watch(
  () => [state.route.name, framed.value],
  ([r, f]) => meta?.setAttribute('content', f || r === 'market' ? '#ffc22e' : '#fff3df'),
  { immediate: true },
);
</script>

<template>
  <div class="stage" :class="{ 'is-framed': framed }" :style="{ '--k': k }">
    <section v-if="framed" class="pitch" aria-labelledby="pitch-h">
      <p class="logo"><span class="logo-mark" aria-hidden="true"></span>BUDKA</p>
      <h1 id="pitch-h">Order from every stall at {{ MARKET.name }}. Pick up when your number shows.</h1>
      <p class="lead">
        One bag for seven street-food stalls. BUDKA splits the order between them, shows each queue live and tells you when your part
        is ready, so nobody stands in three lines at once.
      </p>
      <ul class="feats">
        <li><Icon name="clock" /><span><b>Live queues.</b> Every stall shows how long you would wait right now.</span></li>
        <li><Icon name="receipt" /><span><b>One payment, one number.</b> Burgers from stall 3, coffee from stall 7, one ticket.</span></li>
        <li><Icon name="map" /><span><b>A map of the yard.</b> The stall with your food glows green when it is ready.</span></li>
      </ul>
      <p class="facts">
        <span>{{ STALLS.length }} stalls</span><span>{{ dishCount }} dishes</span><span>{{ MARKET.hours }}</span>
      </p>
      <p class="try"><Icon name="arrow" />Try it in the phone. On a real phone this page opens as the full-screen app.</p>
      <p class="small">A portfolio demo built with Vue 3. Nothing is charged; the market, stalls and prices are made up.</p>
    </section>

    <div class="device-box">
      <div class="device">
        <div v-if="framed" class="statusbar" aria-hidden="true">
          <span>12:41</span>
          <span class="sb-r"><i class="sig"></i><i class="wifi"></i><i class="bat"></i></span>
        </div>
        <div class="app" :inert="overlay">
          <main class="screens">
            <Transition :name="state.dir" @after-enter="onEnter">
              <KeepAlive include="MarketScreen">
                <component :is="current" :key="key" v-bind="props" />
              </KeepAlive>
            </Transition>
          </main>
          <TabBar />
        </div>
        <DishSheet />
        <AboutSheet />
        <Toast />
        <div v-if="framed" class="home-ind" aria-hidden="true"></div>
      </div>
    </div>
  </div>
</template>

<style>
/* ---------- device shell ---------- */
.device {
  --sat: env(safe-area-inset-top, 0px);
  --sab: env(safe-area-inset-bottom, 0px);
  --sal: env(safe-area-inset-left, 0px);
  --sar: env(safe-area-inset-right, 0px);
  position: fixed;
  inset: 0;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  overflow: clip;
  background: var(--cream);
}
.app {
  position: absolute;
  inset: 0 var(--sar) 0 var(--sal);
  container: app / inline-size;
  overflow: hidden;
  overflow: clip;
}
.screens {
  position: absolute;
  inset: 0;
  overflow: hidden;
  overflow: clip;
}
.screen h1:focus {
  outline: none;
}
.screen {
  position: absolute;
  inset: 0;
  overflow: hidden;
  overflow: clip;
  background: var(--cream);
}
.screen .scroll {
  position: absolute;
  inset: 0 0 calc(var(--tab) + var(--sab));
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-bottom: 24px;
}
.screen.stall .scroll {
  bottom: 0;
}
.screen.map .layout {
  bottom: calc(var(--tab) + var(--sab));
}

@media (orientation: landscape) and (max-height: 500px) {
  .device {
    --tab: 52px;
  }
}

/* ---------- screen transitions ---------- */
.push-enter-active,
.push-leave-active,
.pop-enter-active,
.pop-leave-active {
  transition:
    transform 0.42s var(--ease),
    filter 0.42s;
}
.push-enter-active,
.pop-leave-active {
  z-index: 2;
  box-shadow: -10px 0 28px rgba(31, 26, 20, 0.14);
}
.push-enter-from,
.pop-leave-to {
  transform: translateX(100%);
}
.push-leave-to,
.pop-enter-from {
  transform: translateX(-26%);
  filter: brightness(0.9);
}
.left-enter-active,
.left-leave-active,
.right-enter-active,
.right-leave-active,
.fade-enter-active,
.fade-leave-active {
  transition:
    opacity 0.22s,
    transform 0.28s var(--ease);
}
.left-enter-from,
.right-leave-to {
  opacity: 0;
  transform: translateX(28px);
}
.left-leave-to,
.right-enter-from {
  opacity: 0;
  transform: translateX(-28px);
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* ---------- desktop: pitch + phone frame ---------- */
.stage.is-framed {
  min-height: 100vh;
  box-sizing: border-box;
  display: grid;
  grid-template-columns: minmax(0, 560px) auto;
  justify-content: center;
  align-items: center;
  gap: clamp(40px, 7vw, 120px);
  padding: 20px 40px 40px;
}
.is-framed .device-box {
  width: calc(410px * var(--k));
  height: calc(864px * var(--k));
}
.is-framed .device {
  --sat: 46px;
  --sab: 22px;
  --sal: 0px;
  --sar: 0px;
  position: relative;
  inset: auto;
  width: 410px;
  height: 864px;
  border: 10px solid var(--ink);
  border-radius: 58px;
  box-shadow:
    0 0 0 2px #3b3127,
    18px 24px 0 rgba(31, 26, 20, 0.9);
  transform: scale(var(--k));
  transform-origin: 0 0;
  isolation: isolate;
}
.statusbar {
  position: absolute;
  z-index: 70;
  top: 0;
  left: 0;
  right: 0;
  height: 46px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 30px 0 36px;
  font: 700 15px/1 var(--body);
  pointer-events: none;
}
.statusbar::after {
  content: '';
  position: absolute;
  top: 10px;
  left: 50%;
  width: 112px;
  height: 30px;
  margin-left: -56px;
  border-radius: 20px;
  background: var(--ink);
}
.sb-r {
  display: flex;
  align-items: center;
  gap: 6px;
}
.sb-r i {
  display: block;
  background: var(--ink);
}
.sig {
  width: 17px;
  height: 11px;
  clip-path: polygon(0 100%, 100% 0, 100% 100%);
}
.wifi {
  width: 15px;
  height: 11px;
  border-radius: 15px 15px 0 0;
  clip-path: polygon(50% 100%, 0 0, 100% 0);
}
.bat {
  width: 24px;
  height: 12px;
  border-radius: 4px;
}
.home-ind {
  position: absolute;
  z-index: 70;
  bottom: 8px;
  left: 50%;
  width: 134px;
  height: 5px;
  margin-left: -67px;
  border-radius: 5px;
  background: var(--ink);
  pointer-events: none;
}

.pitch {
  max-width: 560px;
}
.pitch .logo {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 36px;
  font: 800 24px/1 var(--display);
  letter-spacing: 0.02em;
}
.pitch .logo-mark {
  width: 36px;
  height: 36px;
  background: url('/media/icon.svg') center / contain no-repeat;
}
.pitch h1 {
  margin: 0;
  font: 800 clamp(40px, 4.2vw, 60px) / 0.98 var(--display);
  letter-spacing: -0.035em;
}
.pitch .lead {
  margin: 22px 0 0;
  font-size: 19px;
  line-height: 1.5;
  max-width: 46ch;
}
.pitch .feats {
  list-style: none;
  display: grid;
  gap: 14px;
  margin: 28px 0 0;
  padding: 0;
}
.pitch .feats li {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  font-size: 16px;
}
.pitch .feats svg {
  flex: none;
  width: 36px;
  height: 36px;
  padding: 7px;
  border-radius: 50%;
  background: var(--paper);
  box-shadow: inset 0 0 0 2px var(--ink);
}
.pitch .feats span {
  padding-top: 7px;
}
.pitch .facts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 28px 0 0;
}
.pitch .facts span {
  padding: 8px 14px;
  border-radius: 999px;
  background: var(--ink);
  color: var(--mustard);
  font: 700 14px/1 var(--body);
}
.pitch .try {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 28px 0 0;
  font-weight: 700;
}
.pitch .try svg {
  width: 20px;
  height: 20px;
  flex: none;
}
.pitch .small {
  margin: 10px 0 0;
  font-size: 14px;
  color: #5a4a2c;
}
@media (max-height: 820px) {
  .pitch .logo {
    margin-bottom: 24px;
  }
  .pitch h1 {
    font-size: clamp(34px, 6vh, 50px);
  }
  .pitch .lead {
    margin-top: 16px;
    font-size: 17px;
  }
  .pitch .feats,
  .pitch .facts,
  .pitch .try {
    margin-top: 18px;
  }
  .pitch .feats {
    gap: 8px;
  }
}
</style>
