// Four built or building projects, each with its own page under /work/<slug>/.
// "plan" is a schematic drawing in a 400 x 260 box: walls are solid, "light" lines are
// thin, "dash" lines are new work, "dots" are columns or trees.
export default [
  {
    slug: "tannery-offices",
    title: "Tannery Offices",
    place: "Pidzamche, Lviv",
    year: "2024",
    type: "Reuse · offices",
    area: "3,400 m²",
    client: "A software company",
    status: "Finished",
    hero: "tannery-hall",
    heroAlt: "Inside the old tannery hall: a timber desk and two chairs in a glass room under a steel frame",
    card: "wide",
    summary:
      "A 1928 tannery hall turned into offices for 180 people. The steel frame and the roof lights stay; the new rooms are glass boxes that do not touch the old walls.",
    sections: [
      {
        h: "Brief",
        p: [
          "The client wanted one floor for everyone and quiet rooms that still felt part of the hall. The building had stood empty for eleven years. The roof leaked, but the frame was sound.",
        ],
      },
      {
        h: "What we did",
        p: [
          "We repaired the roof in its own shape, cleaned the steel and left the rivets showing. Meeting rooms are freestanding glass boxes on a raised floor, so cables and air run underneath and the old floor stays as it was.",
          "If the company moves out, the boxes come apart in a week and the hall is a hall again.",
        ],
      },
    ],
    images: [
      { src: "tannery-room", alt: "A meeting room with a long timber table, a curved desk lamp and a band of high windows", layout: "offset" },
      { src: "tannery-dusk", alt: "The same rooms at dusk, lit from inside, with blue light through the glass walls", layout: "full" },
    ],
    figures: [
      ["82%", "of the old structure kept"],
      ["180", "desks on one floor"],
      ["7", "glass rooms, all demountable"],
    ],
    plan: {
      label: "Ground floor",
      walls: "M20 30H380V230H20Z",
      light: "M20 130H380",
      dash: "M210 60H350V120H210Z M210 145H290V205H210Z M300 145H350V205H300Z",
      dots: [[60, 30], [100, 30], [140, 30], [180, 30], [220, 30], [260, 30], [300, 30], [340, 30], [60, 230], [100, 230], [140, 230], [180, 230], [220, 230], [260, 230], [300, 230], [340, 230], [60, 130], [140, 130], [220, 130], [300, 130]],
    },
  },
  {
    slug: "stair-house",
    title: "Stair House",
    place: "Levandivka, Lviv",
    year: "2023",
    type: "New build · housing",
    area: "1,150 m², 9 flats",
    client: "A housing cooperative",
    status: "Finished",
    hero: "stair-core",
    heroAlt: "The concrete stair core with a steel lift door and black railings against a tall window",
    card: "tall",
    summary:
      "Nine flats around one concrete stair. The stair is wide enough to stop and talk on, and it is the only place where the building shows its concrete.",
    sections: [
      {
        h: "Brief",
        p: [
          "Nine families who had bought the plot together. They asked for flats that face two ways, and for a stair that people would use instead of the lift.",
        ],
      },
      {
        h: "What we did",
        p: [
          "The stair sits in the middle with daylight from the top and from one tall window on each landing. Every flat touches it once and then opens to two sides of the house.",
          "Inside the flats we used plaster, oak and very little else, so the families could finish them their own way.",
        ],
      },
    ],
    images: [
      { src: "stair-living", alt: "A living room with a grey sofa, a floor lamp and framed photographs", layout: "pair" },
      { src: "stair-bed", alt: "A bedroom with a timber headboard, two lamps and a window to the trees", layout: "pair" },
      { src: "stair-window", alt: "A bedroom in the evening with a tall window and the street lights outside", layout: "full" },
    ],
    figures: [
      ["9", "flats, each facing two ways"],
      ["1.6 m", "wide stair landings"],
      ["14", "months on site"],
    ],
    plan: {
      label: "Typical floor",
      walls: "M60 20H340V240H60Z M170 90H230V170H170Z",
      light: "M200 20V90 M200 170V240 M60 130H170 M230 130H340 M178 100H222 M178 112H222 M178 124H222 M178 136H222 M178 148H222 M178 160H222",
      dash: "",
      dots: [],
    },
  },
  {
    slug: "block-7",
    title: "Block 7 Retrofit",
    place: "Sykhiv, Lviv",
    year: "2024–",
    type: "Retrofit · housing",
    area: "7,800 m², 108 flats",
    client: "The Block 7 residents' association",
    status: "On site",
    hero: "block-site",
    heroAlt: "A concrete panel block on site, with two tower cranes above it and a row of trees beside it",
    card: "wide",
    summary:
      "A 1979 panel block, nine storeys, six stairs, 108 flats. We are wrapping it in insulation, adding a new layer of balconies and replacing the lifts while people keep living in it.",
    sections: [
      {
        h: "Brief",
        p: [
          "The residents' association came to us with heating bills, cold corners and two lifts that broke every winter. Moving out was never an option.",
        ],
      },
      {
        h: "What we are doing",
        p: [
          "The new balconies stand on their own steel frame in front of the old façade, so no one has to leave while they go up. Behind them the walls get 15 cm of mineral wool and new windows.",
          "Work goes one stair at a time and started in spring 2024. The first two stairs were finished in autumn 2025; the last one is planned for 2027.",
        ],
      },
    ],
    images: [
      { src: "block-estate", alt: "An aerial view of panel blocks and the green courtyards between them", layout: "full" },
      { src: "block-balconies", alt: "Old balconies on a panel block, with washing hung out to dry", layout: "offset" },
    ],
    figures: [
      ["108", "flats, all lived in during works"],
      ["2 of 6", "stairs finished"],
      ["−55%", "heat demand, design target"],
    ],
    plan: {
      label: "Typical floor, one stair",
      walls: "M30 80H370V170H30Z",
      light: "M115 80V170 M200 80V170 M285 80V170 M185 80V120H215V80",
      dash: "M30 170H370V205H30Z M30 80V70H370V80",
      dots: [],
    },
  },
  {
    slug: "garden-house",
    title: "Garden House",
    place: "Split, Croatia",
    year: "2022",
    type: "New build · house",
    area: "240 m²",
    client: "A family of five",
    status: "Finished",
    hero: "garden-lawn",
    heroAlt: "A white house behind a long pergola, with a pool, palms and a wide lawn in front",
    card: "tall",
    summary:
      "A house for a family of five on an old olive plot. The rooms sit low behind a long pergola, and the garden got the best part of the site.",
    sections: [
      {
        h: "Brief",
        p: [
          "The family spends summers outside and winters abroad. They wanted a house that is easy to close up and a garden that does not need them.",
        ],
      },
      {
        h: "What we did",
        p: [
          "We kept every olive tree we could and put the house on the north edge of the plot. The pergola runs the full length of the house and shades the rooms in July without blocking the low winter sun.",
        ],
      },
    ],
    images: [
      { src: "garden-pool", alt: "The pool and two loungers under an umbrella, with the house and palms behind", layout: "full" },
      { src: "garden-sunset", alt: "The plot at sunset during construction, with the frame of the house and a crane against the sky", layout: "offset" },
    ],
    figures: [
      ["31", "olive trees kept"],
      ["22 m", "pergola"],
      ["0", "air conditioners"],
    ],
    plan: {
      label: "Ground floor and garden",
      walls: "M40 40H230V110H150V200H40Z",
      light: "M100 40V110 M150 40V110 M40 110H150",
      dash: "M40 30H240 M240 30V120 M260 150H370V200H260Z",
      dots: [[300, 50], [340, 70], [370, 40], [290, 100], [330, 115], [200, 170], [220, 225], [110, 230]],
    },
  },
];
