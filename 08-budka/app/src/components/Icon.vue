<script setup>
// Small line icons drawn on a 24px grid.
defineProps({ name: String });
const P = {
  home: 'M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z',
  map: 'M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6zM9 4v14M15 6v14',
  bag: 'M5 8h14l-1 12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1zM9 8V6.5a3 3 0 0 1 6 0V8',
  receipt: 'M6 3h12v18l-2.5-1.5L13 21l-2.5-1.5L8 21l-2-1.2zM9 8h6M9 12h6M9 16h3',
  back: 'M15 5 8 12l7 7',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  info: 'M12 11v6M12 7.5v.5M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  star: 'M12 3.5l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.8l6-.7z',
  clock: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  pin: 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  close: 'M6 6l12 12M18 6 6 18',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  fire: 'M12 21c4 0 7-2.8 7-6.8 0-3.2-2-5.3-3.6-7.2-.3 2-1.2 3.2-2.4 3.7.3-3.4-1.6-6.2-4-7.7.2 3.3-1.3 5.2-2.8 7C5.2 11.6 5 13 5 14.2 5 18.2 8 21 12 21z',
  leaf: 'M5 19C5 10 11 5 20 5c0 9-5 15-14 15M5 19l8-8',
  trash: 'M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13',
  arrow: 'M5 12h14M13 6l6 6-6 6',
};
</script>

<template>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path :d="P[name]" />
  </svg>
</template>
