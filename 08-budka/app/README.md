# BUDKA: street-food ordering app (demo)

A phone app for a made-up street-food market in Kyiv. Seven stalls share one bag, one payment and one pickup number; each stall shows its live queue, and the order screen follows every part from "received" to "ready".

Live: https://hiky2281337.github.io/portfolio/08-budka/

## What it shows

- Vue 3 (`<script setup>`, `reactive` store, `KeepAlive`, `Transition`, `TransitionGroup`) with no router library: a small hash router drives push/pop and tab transitions.
- App shell that fills a phone screen (safe areas, `100dvh`, own scroll containers, sticky filters under the notch) and, on a desktop, runs inside a phone frame next to a short pitch.
- Draggable bottom sheets with focus trap, Escape and return focus; swipe-to-remove bag lines that leave vertical scrolling to the browser.
- A demo order clock (20× speed) with toasts, vibration and a yard map in SVG that turns sideways when the phone does.
- Container queries, so the layout follows the app's width, not the window's.

## Run

```bash
cd app
npm install
npm run dev
npm run build   # writes the site to ../ (index.html, build/, media/)
```

Photos and video: Mixkit (free licence). BUDKA, Yard Market, the stalls and the prices are made up.
