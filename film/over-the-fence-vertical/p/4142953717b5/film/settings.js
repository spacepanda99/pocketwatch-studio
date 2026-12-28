// Everything that changes from client to client, besides client/client.json (name, phone, website, words, times) and client/logo.png.
// Truck, sleeve and sign colours that can be picked in the admin (Creative > Production > Details). "green" is the film as made.
const COLOURS = {
  green: { truck: '#2f6a48', base: '#1d4a38', accent: '#d9563a' },
  blue: { truck: '#2d5688', base: '#1f3a5f', accent: '#d9563a' },
  red: { truck: '#a83a2e', base: '#7a2a22', accent: '#2f6a48' },
  charcoal: { truck: '#4a4f55', base: '#2f3338', accent: '#d9563a' },
};
const paint = COLOURS[new URLSearchParams(location.search).get('colour')] || COLOURS.green;
export default {
  client: 'client/client.json',
  logoFolder: 'client/',
  truck: { body: paint.truck, cab: paint.truck, door: '#fbf4e2', letters: '#fff6df', phone: '#ffd45e' },
  crew: { helmet: ['#f3efe2', '#f08a2c', '#f3d04a'], sleeve: paint.truck },
  plate: { base: paint.base, band: '#e9b44a', paper: '#fbf4e2', ink: '#1d3b30', accent: paint.accent },
  // The distant view behind the back of the two yards: swap these files (same size, same horizon) for a sea, a desert, a city...
  view: { sky: 'sky', far: 'mountains_far', mid: 'mountains_mid', trees2: 'forest_back', trees1: 'forest_mid' },
  oak: 'tree-oak.json',        // our oak, grown by ../tree-system (node gen/grow.mjs fenceoak): limb 0 is the dead limb over the fence, limb 1 the dead branch the climber thins out
  oakSize: 1.2,
  cutAt: [.66, .34, 0],        // where the climber cuts the dead limb, from its tip back to the trunk (0 = at the branch collar)
  car: '#c8352c',              // the neighbour's car is baked red; change the pictures to change it
};
