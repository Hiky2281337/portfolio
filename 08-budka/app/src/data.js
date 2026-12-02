// The market: seven stalls in one courtyard, each with a short menu.
// BUDKA, the stalls and the prices are made up for a portfolio demo.

export const MARKET = {
  name: 'Yard Market',
  where: 'Zoloti Vorota, Kyiv',
  hours: 'Sat–Sun, 12:00–22:00',
  closes: '22:00',
};

export const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'burgers', label: 'Burgers' },
  { id: 'tacos', label: 'Tacos' },
  { id: 'pizza', label: 'Pizza' },
  { id: 'noodles', label: 'Noodles' },
  { id: 'grill', label: 'Grill' },
  { id: 'hotdogs', label: 'Hot dogs' },
  { id: 'coffee', label: 'Coffee' },
];

const sizes = (add) => ({
  id: 'size', label: 'Size', type: 'one',
  choices: [
    { id: 'reg', label: 'Half, 4 slices', add: 0 },
    { id: 'big', label: 'Whole, 8 slices', add },
  ],
});

export const STALLS = [
  {
    id: 'smash', no: 3, name: 'Smash Brothers', cat: 'burgers', tag: 'Smashed beef, potato buns',
    cover: 'c-burger', queue: 7, rating: 4.8, tint: '#ffc22e',
    about: 'Two brothers, one flat-top. Patties are pressed thin until the edges go crisp.',
    dishes: [
      { id: 'double', name: 'Double smash', desc: 'Two beef patties, cheddar, pickles, house sauce', price: 290, img: 'd-double', hot: true,
        options: [{ id: 'extra', label: 'Extras', type: 'many', choices: [{ id: 'bacon', label: 'Bacon', add: 45 }, { id: 'jalapeno', label: 'Jalapeños', add: 20 }, { id: 'cheese', label: 'Extra cheese', add: 30 }] }] },
      { id: 'chicken', name: 'Crispy chicken', desc: 'Buttermilk thigh, slaw, chipotle mayo', price: 260, img: 'd-chicken',
        options: [{ id: 'spice', label: 'Heat', type: 'one', choices: [{ id: 'mild', label: 'Mild', add: 0 }, { id: 'hot', label: 'Hot', add: 0 }, { id: 'very', label: 'Very hot', add: 0 }] }] },
      { id: 'classic', name: 'Yard classic', desc: 'One patty, onion, tomato, crisps on the side', price: 220, img: 'd-classic' },
      { id: 'fries', name: 'Fries in a cone', desc: 'Skin-on, sea salt, one dip of your choice', price: 95, img: 'd-fries',
        options: [{ id: 'dip', label: 'Dip', type: 'one', choices: [{ id: 'ketchup', label: 'Ketchup', add: 0 }, { id: 'garlic', label: 'Garlic mayo', add: 0 }, { id: 'cheese', label: 'Cheese sauce', add: 15 }] }] },
    ],
  },
  {
    id: 'taco', no: 5, name: 'Taco Pani', cat: 'tacos', tag: 'Corn tortillas pressed to order',
    cover: 'c-taco', queue: 5, rating: 4.9, tint: '#b8e07a',
    about: 'Masa from blue and yellow corn, pressed and cooked while you wait.',
    dishes: [
      { id: 'beef', name: 'Beef & avocado tacos (2)', desc: 'Slow-cooked brisket, avocado, pickled onion', price: 210, img: 'd-beef-taco', hot: true },
      { id: 'trio', name: 'Blue corn trio', desc: 'Pork, chicken and mushroom, one of each', price: 260, img: 'd-trio' },
      { id: 'chicken', name: 'Chicken tinga tacos (2)', desc: 'Smoky tomato chicken, crema, coriander', price: 190, img: 'd-chicken-taco' },
      { id: 'veg', name: 'Veggie tacos (2)', desc: 'Grilled peppers, black beans, salsa verde', price: 170, img: 'd-veg-taco', veg: true },
    ],
  },
  {
    id: 'forno', no: 1, name: 'Forno 900', cat: 'pizza', tag: 'Wood oven, 90 seconds a pizza',
    cover: 'c-pizza', queue: 9, rating: 4.7, tint: '#ff9a7a',
    about: 'A wood oven on a trailer. It runs at 450°C, so a pizza takes about a minute and a half.',
    dishes: [
      { id: 'pepperoni', name: 'Pepperoni', desc: 'Tomato, mozzarella, spicy pepperoni', price: 240, img: 'd-pepperoni', hot: true, options: [sizes(110)] },
      { id: 'ham', name: 'Ham & jalapeño', desc: 'Cooked ham, jalapeños, olives', price: 250, img: 'd-ham', options: [sizes(110)] },
      { id: 'slice', name: 'Slice of the day', desc: 'One big slice, ask the stall what it is', price: 95, img: 'd-slice' },
    ],
  },
  {
    id: 'wok', no: 6, name: 'Wok Station', cat: 'noodles', tag: 'Hand-pulled noodles, big flame',
    cover: 'c-wok', queue: 6, rating: 4.6, tint: '#ffd9a0',
    about: 'Noodles pulled in the morning, tossed over a flame you can feel from the queue.',
    dishes: [
      { id: 'noodles', name: 'Wok noodles', desc: 'Egg noodles, tofu, peppers, soy-chilli', price: 210, img: 'd-noodles', veg: true,
        options: [{ id: 'protein', label: 'Add', type: 'one', choices: [{ id: 'tofu', label: 'Tofu', add: 0 }, { id: 'chicken', label: 'Chicken', add: 40 }, { id: 'prawns', label: 'Prawns', add: 70 }] }] },
      { id: 'box', name: 'Noodle box to go', desc: 'The same, packed hot for the walk home', price: 220, img: 'd-noodle-box' },
      { id: 'bowl', name: 'Crispy pork bowl', desc: 'Pork belly, soft egg, pickled onion, greens', price: 245, img: 'd-bowl', hot: true },
    ],
  },
  {
    id: 'grill', no: 2, name: 'Mangal Yard', cat: 'grill', tag: 'Charcoal skewers and flatbread',
    cover: 'c-grill', queue: 11, rating: 4.8, tint: '#ffb48a',
    about: 'Pork neck and chicken on long skewers over charcoal, with flatbread from the same grill.',
    dishes: [
      { id: 'pork', name: 'Pork neck skewer', desc: '250 g, onion, flatbread, adjika', price: 260, img: 'd-skewers', hot: true },
      { id: 'mixed', name: 'Mixed grill for two', desc: 'Pork, chicken, sausages, two flatbreads', price: 540, img: 'd-mixed-grill' },
    ],
  },
  {
    id: 'dog', no: 4, name: 'Dog & Pickle', cat: 'hotdogs', tag: 'Smoked sausages, crunchy pickles',
    cover: 'c-dog', queue: 3, rating: 4.5, tint: '#ffe58a',
    about: 'Smoked sausages from a farm near Bila Tserkva and pickles from the owner’s grandmother.',
    dishes: [
      { id: 'classic', name: 'The classic', desc: 'Smoked sausage, mustard, ketchup, crisps', price: 140, img: 'd-hotdog', hot: true,
        options: [{ id: 'top', label: 'Toppings', type: 'many', choices: [{ id: 'onion', label: 'Crispy onion', add: 15 }, { id: 'pickle', label: 'Extra pickles', add: 10 }, { id: 'kraut', label: 'Sauerkraut', add: 15 }] }] },
    ],
  },
  {
    id: 'kava', no: 7, name: 'Kava Budka', cat: 'coffee', tag: 'Coffee from a roaster in Podil',
    cover: 'c-coffee', queue: 2, rating: 4.9, tint: '#e9c9a8',
    about: 'A window in the old gatehouse. Beans from a small roaster across the river.',
    dishes: [
      { id: 'flat', name: 'Flat white', desc: 'Double shot, whole or oat milk', price: 75, img: 'd-flat-white',
        options: [{ id: 'milk', label: 'Milk', type: 'one', choices: [{ id: 'whole', label: 'Whole', add: 0 }, { id: 'oat', label: 'Oat', add: 15 }] }] },
      { id: 'beans', name: 'Beans to take home', desc: '250 g, this week’s Ethiopia', price: 390, img: 'd-beans' },
    ],
  },
];

export const stallById = Object.fromEntries(STALLS.map((s) => [s.id, s]));

export const dishOf = (stallId, dishId) => stallById[stallId].dishes.find((d) => d.id === dishId);

export const money = (n) => '₴' + Math.round(n).toLocaleString('en-US');

// The yard as seen from above, in a 360 x 520 box. Numbers match the stall numbers.
export const MAP = {
  stalls: {
    forno: { x: 24, y: 60, w: 96, h: 70 },
    grill: { x: 132, y: 60, w: 96, h: 70 },
    smash: { x: 240, y: 60, w: 96, h: 70 },
    dog: { x: 24, y: 318, w: 96, h: 64 },
    taco: { x: 240, y: 318, w: 96, h: 64 },
    wok: { x: 240, y: 396, w: 96, h: 64 },
    kava: { x: 24, y: 396, w: 96, h: 64 },
  },
  tables: [
    [132, 180], [196, 180], [132, 236], [196, 236], [132, 292], [196, 292],
  ],
  gate: { x: 150, y: 488, w: 60, h: 24 },
  water: { x: 168, y: 380 },
  wc: { x: 168, y: 430 },
};
