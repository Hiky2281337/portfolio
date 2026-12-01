// Shared playback state. Components read `player` and call play/stop/toggle;
// the synth itself lives outside Svelte and is created on the first click,
// because browsers only allow audio after a user gesture.
import { Synth } from './synth.js';
import { ARTISTS, byId } from './data.js';

export const player = $state({
  on: false,
  artist: ARTISTS[0].id,
  step: -1,
  supported: typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext),
});

export const synth = new Synth();
let raf = 0;

function follow() {
  player.step = synth.currentStep();
  raf = requestAnimationFrame(follow);
}

export async function play(id = player.artist) {
  if (!player.supported) return;
  player.artist = id;
  synth.setPattern(byId[id].pattern);
  if (!player.on) {
    player.on = true;
    await synth.start();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(follow);
  }
}

export function stop() {
  player.on = false;
  synth.stop();
  cancelAnimationFrame(raf);
  player.step = -1;
}

export function toggle() {
  if (player.on) stop();
  else play();
}

export function next(dir = 1) {
  const i = ARTISTS.findIndex((a) => a.id === player.artist);
  play(ARTISTS[(i + dir + ARTISTS.length) % ARTISTS.length].id);
}
