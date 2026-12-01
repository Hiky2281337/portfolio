# SHUM 2027 (portfolio site 07)

A landing page for a made-up techno festival in a former tram depot in Kyiv.

- Svelte 5 (runes) + Vite 8, no UI libraries
- Sound is synthesised live with the Web Audio API (`src/lib/synth.js`): kick, hats, clap, bass, chord stabs and a sliding 303-style acid line on a lookahead scheduler. Each act has its own 16-step pattern (`src/lib/data.js`).
- Hero: grayscale loop with a canvas glitch that lands on the beat, plus an oscilloscope from the AnalyserNode
- Line-up accordion with a live step sequencer, a timetable with a personal plan saved in localStorage, a demo ticket checkout

```bash
npm install
npm run dev
npm run build   # writes the site into ../ (served by GitHub Pages at /portfolio/07-shum/)
```

Footage and stills: Mixkit (free licence). Fonts: Unbounded, Martian Mono (OFL).
