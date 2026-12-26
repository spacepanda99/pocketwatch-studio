// Everything that changes from client to client, besides client/client.json (name, phone, website, words, times) and client/logo.png.
// Truck, sleeve and sign colours that can be picked in the admin (Creative > Production > Details). "green" is the film as made.
const COLOURS = {
  green: { truck: '#2f6a48', base: '#1d4a38', accent: '#d9563a' },
  blue: { truck: '#2d5688', base: '#1f3a5f', accent: '#d9563a' },
  red: { truck: '#a83a2e', base: '#7a2a22', accent: '#2f6a48' },
  charcoal: { truck: '#4a4f55', base: '#2f3338', accent: '#d9563a' },
};
const Q = new URLSearchParams(location.search), paint = COLOURS[Q.get('colour')] || COLOURS.green;
// The view out of the window, by kind of country (picked in the admin, Creative > Production, or ?region= on this page). "mountains" is the film as made.
// The other views live in film/regions/<id>/ (index.json and one picture per layer), shared by every film that looks out over the land.
// snow: false turns the winter beats brown and grey instead of white (no falling snow, no snow on the sill, the tree or the opening word).
const REGIONS = { mountains: {}, leafy: { dir: '../../../regions/leafy/' }, plains: { dir: '../../../regions/plains/' }, south: { dir: '../../../regions/south/', snow: false }, desert: { dir: '../../../regions/desert/', snow: false },
  coast: { dir: '../../../regions/coast/', snow: false }, ocean: { dir: '../../../regions/ocean/', snow: false } };
const region = REGIONS[Q.get('region')] ? Q.get('region') : 'mountains';
export default {
  client: 'client/client.json',
  logoFolder: 'client/',
  truck: { body: paint.truck, cab: paint.truck, door: '#fbf4e2', letters: '#fff6df', phone: '#ffd45e' },
  crew: { helmet: ['#f3efe2', '#f08a2c', '#f3d04a'], sleeve: paint.truck },
  plate: { base: paint.base, band: '#e9b44a', paper: '#fbf4e2', ink: '#1d3b30', accent: paint.accent },
  // The distant view: swap these files (same size, same horizon) for a sea, a desert, a city...
  region: { id: region, snow: true, ...REGIONS[region] },
  view: { sky: 'sky', far: 'mountains_far', mid: 'mountains_mid', trees2: 'forest_back', trees1: 'forest_mid', water: 'lake' },
  tree: 'tree-view.json',      // grown by ../tree-system (node gen/grow.mjs view), then copied here
  treeSize: 1.38,
  limbs: [0, 1, 2, 3, 4, 5, 6, 7],   // the limbs the crew takes down, in order, counted up the trunk
  spring: {},                  // limbs that lift a little (radians) once the ones below are off, e.g. { 8: .1 }
  cuttings: 'tree-cuttings.json', little: 'tree-little.json',   // the cut branches on the truck, and the young tree by the old stump
};
