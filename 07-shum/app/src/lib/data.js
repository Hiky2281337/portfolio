// Everything on the page that is content: the acts, their patterns, the timetable,
// ticket prices and the FAQ. SHUM, the acts and the dates are made up.

// Drum lanes are 16 characters: x hit, o open hat, - rest.
// Note lanes are 16 tokens: a semitone offset from the root, "." a rest,
// "!" an accent, "~" a slide into the note.
const notes = (s) =>
  s
    .trim()
    .split(/\s+/)
    .map((t) => (t === '.' ? null : { n: parseInt(t, 10), acc: t.includes('!'), slide: t.includes('~') }));

const p = (o) => ({
  ...o,
  bass: o.bass ? notes(o.bass) : null,
  acid: o.acid ? notes(o.acid) : null,
  stab: o.stab ? notes(o.stab) : null,
});

export const DAYS = [
  { id: 'fri', short: 'Fri', date: '17 July', name: 'Friday' },
  { id: 'sat', short: 'Sat', date: '18 July', name: 'Saturday' },
  { id: 'sun', short: 'Sun', date: '19 July', name: 'Sunday' },
];

export const STAGES = {
  hall: { name: 'Hall', note: 'The old tram shed, under the roof' },
  yard: { name: 'Yard', note: 'Outside, between the rails' },
};

export const ARTISTS = [
  {
    id: 'iskra-303',
    name: 'Iskra 303',
    from: 'Kharkiv',
    style: 'Acid, live',
    day: 'fri', stage: 'hall', start: '00:30', end: '03:30',
    img: 'dj-smoke',
    bio: 'Two silver boxes and no laptop. Iskra builds every set from one bassline and lets it bend for three hours.',
    pattern: p({
      bpm: 136, root: 36, swing: 0.06, cutoff: 420, reso: 15, echo: 0.22,
      kick: 'x---x---x---x---',
      hat: '--x---x---x---x-',
      clap: '----x-------x---',
      acid: '0 0! 12~ 0 . 3 0 10! . 0 7~ 0 12 . 3! 0',
    }),
  },
  {
    id: 'halyna-ferro',
    name: 'Halyna Ferro',
    from: 'Odesa',
    style: 'Industrial',
    day: 'sat', stage: 'hall', start: '00:30', end: '03:00',
    img: 'knobs',
    bio: 'Port cranes recorded at night, run through distortion until they keep time. Loud, slow-burning and very physical.',
    pattern: p({
      bpm: 138, root: 31, cutoff: 260, reso: 9, echo: 0.3, acidWave: 'square', kickDecay: 0.5,
      kick: 'x---x---x---x-x-',
      hat: '--x---x---x---x-',
      clap: '----x--x----x---',
      bass: '. . 0 . . . 0 . . . 0 . . . 0 .',
      acid: '0 . . 1 . . 0 . . . 1! . . 0 . .',
    }),
  },
  {
    id: 'pult',
    name: 'Pult',
    from: 'Dnipro',
    style: 'Hard techno',
    day: 'sat', stage: 'hall', start: '03:00', end: '05:30',
    img: 'decks',
    bio: 'The last set on Saturday and the fastest one of the weekend. A rolling low end that the whole hall leans into.',
    pattern: p({
      bpm: 142, root: 29, bassCut: 180, bassLen: 1.1, kickDecay: 0.36,
      kick: 'x---x---x---x---',
      hat: 'x-o-x-o-x-o-x-o-',
      clap: '----x-------x---',
      bass: '. 0 0 . . 0 0 . . 0 0 . . 0 0 .',
    }),
  },
  {
    id: 'mira-kontakt',
    name: 'Mira Kontakt',
    from: 'Vilnius',
    style: 'Peak-time',
    day: 'sat', stage: 'hall', start: '22:00', end: '00:30',
    img: 'stage',
    bio: 'Plays the hour when the hall fills up. Arpeggios that climb, then a drop that sends everyone back to the floor.',
    pattern: p({
      bpm: 134, root: 38, cutoff: 700, reso: 10, echo: 0.3, acidWave: 'square',
      kick: 'x---x---x---x---',
      hat: '--o---o---o---o-',
      clap: '----x-------x---',
      bass: '. . 0 . . . 0 . . . 0 . . . 0 .',
      acid: '0 3 7 0 3 7 0 3 7 0 3 7 0 3 10! 12!',
    }),
  },
  {
    id: 'nichna-zmina',
    name: 'Nichna Zmina',
    from: 'Kyiv',
    style: 'Electro',
    day: 'fri', stage: 'hall', start: '22:00', end: '00:30',
    img: 'hands',
    bio: 'The name means "night shift". Broken kicks, a bassline that answers itself, and the odd vocal from an old tram announcer.',
    pattern: p({
      bpm: 130, root: 36, bassCut: 420,
      kick: 'x-----x---x-----',
      hat: 'x-x-xxx-x-x-xx-x',
      clap: '----x-------x---',
      bass: '0 . 0 . . . 3 . 0 . . 0 . . 5 .',
    }),
  },
  {
    id: 'vapno',
    name: 'Vapno',
    from: 'Lviv',
    style: 'Minimal',
    day: 'fri', stage: 'yard', start: '21:00', end: '23:00',
    img: 'beams',
    bio: 'Small sounds with a lot of room around them. Vapno plays the Yard at sunset, when nobody is in a hurry yet.',
    pattern: p({
      bpm: 128, root: 38, cutoff: 1100, reso: 3, echo: 0.4, acidWave: 'square',
      kick: 'x---x---x---x---',
      hat: '-x-x-x-x-x-x-x-x',
      clap: '----x-------x--x',
      bass: '. . 0 . . . 0 . . . 0 . . 0 . .',
      acid: '12 . . . . . 15 . . . . . 12 . . .',
    }),
  },
  {
    id: 'tram-nine',
    name: 'Tram Nine',
    from: 'Kyiv',
    style: 'Deep, warm-up',
    day: 'fri', stage: 'yard', start: '19:00', end: '21:00',
    img: 'hall',
    bio: 'Opens the festival as the gates open. Long blends, round basslines and a chord that keeps coming back.',
    pattern: p({
      bpm: 124, root: 40, echo: 0.35, swing: 0.1, chord: [0, 3, 7, 10],
      kick: 'x---x---x---x---',
      hat: '--o---o---o---o-',
      clap: '----x-------x---',
      bass: '. . 0 . . 0 . . . . 0 . . 7 . .',
      stab: '. . . . . . . . . . 0 . . . . .',
    }),
  },
  {
    id: 'sub-dnipro',
    name: 'Sub Dnipro',
    from: 'Zaporizhzhia',
    style: 'Dub techno',
    day: 'sat', stage: 'yard', start: '19:00', end: '21:30',
    img: 'beams',
    bio: 'Chords that drift like river fog, a lot of echo and a kick you feel more than hear.',
    pattern: p({
      bpm: 122, root: 41, echo: 0.55, chord: [0, 3, 7, 10, 14], bassCut: 200,
      kick: 'x---x---x---x---',
      hat: '--x---x---x-x-x-',
      clap: '----------------',
      bass: '0 . . . . . . . 0 . . . . . . .',
      stab: '. . . 0 . . . . . . 0 . . . . .',
    }),
  },
  {
    id: 'loop-brigade',
    name: 'Loop Brigade',
    from: 'Berlin',
    style: 'Hypnotic',
    day: 'sun', stage: 'yard', start: '18:00', end: '21:00',
    img: 'knobs',
    bio: 'Three people, one long loop that changes so slowly you only notice when it is gone.',
    pattern: p({
      bpm: 130, root: 36, cutoff: 900, reso: 6, echo: 0.45,
      kick: 'x---x---x---x---',
      hat: 'xxxxxxxxxxxxxxxx',
      clap: '----x-------x---',
      bass: '. . 0 . . . 0 . . . 0 . . . 0 .',
      acid: '7 . . . . . . . . . 10 . . . . .',
    }),
  },
  {
    id: 'depot-choir',
    name: 'Depot Choir',
    from: 'Kyiv',
    style: 'Closing set',
    day: 'sun', stage: 'hall', start: '21:00', end: '00:00',
    img: 'dj-smoke',
    bio: 'The last three hours of SHUM. It gets slower, then softer, and ends in time for the last metro.',
    pattern: p({
      bpm: 118, root: 38, echo: 0.6, chord: [0, 4, 7, 11], bassCut: 220,
      kick: 'x-------x-------',
      hat: '----x-------x---',
      clap: '----------------',
      bass: '0 . . . . . . . . . . . . . . .',
      stab: '0 . . . . . . . 5 . . . . . . .',
    }),
  },
];

export const byId = Object.fromEntries(ARTISTS.map((a) => [a.id, a]));

export const PRICES = {
  weekend: 2900,
  day: 1200,
  nextWeekend: 3400,
};

export const FAQ = [
  {
    q: 'How old do I need to be?',
    a: '18 or over. Bring an ID card or a passport; we check at the gate every night, not only the first one.',
  },
  {
    q: 'Can I take photos?',
    a: 'In the Yard, yes. In the Hall we put a sticker over phone cameras at the door, so people can dance without being filmed.',
  },
  {
    q: 'How do I get home?',
    a: 'Night trams run along the river until 06:00 on Friday and Saturday. On Sunday the music stops at midnight, in time for the last metro.',
  },
  {
    q: 'Is there water?',
    a: 'Free water taps at both stages and by the gate. Bring an empty bottle or buy one of ours at the bar.',
  },
  {
    q: 'Can I change the name on a ticket?',
    a: 'Yes, once, up to 48 hours before the gates open. The link is in the email that came with the ticket.',
  },
  {
    q: 'What about my ears?',
    a: 'Earplugs are free at every bar. The Hall is loud on purpose; the Yard is where you go for a break.',
  },
];
