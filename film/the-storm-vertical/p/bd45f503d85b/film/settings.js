// Everything that changes from client to client, besides client/client.json (name, phone, website, words, times) and client/logo.png.
// Truck, sleeve and sign colours that can be picked in the admin (Creative > Production > Details). "green" is the film as made.
const COLOURS = {
  green: { truck: '#2f6a48', base: '#1d4a38', accent: '#d9563a' },
  blue: { truck: '#2d5688', base: '#1f3a5f', accent: '#d9563a' },
  red: { truck: '#a83a2e', base: '#7a2a22', accent: '#2f6a48' },
  charcoal: { truck: '#4a4f55', base: '#2f3338', accent: '#d9563a' },
};
const paint = COLOURS[new URLSearchParams(location.search).get('colour')] || COLOURS.green;
// The view out of the window, by kind of country (picked in the admin, Creative > Production, or ?region= on this page). "mountains" is the film as made.
// The other views live in film/regions/<id>/ (index.json and one picture per layer), shared by every film that looks out over the land.
// snow: false turns the winter beats brown and grey instead of white.
const REGIONS = { mountains: {}, leafy: { dir: '../../../regions/leafy/' }, plains: { dir: '../../../regions/plains/' }, south: { dir: '../../../regions/south/', snow: false }, desert: { dir: '../../../regions/desert/', snow: false },
  coast: { dir: '../../../regions/coast/', snow: false }, ocean: { dir: '../../../regions/ocean/', snow: false } };
const asked = new URLSearchParams(location.search).get('region'), region = REGIONS[asked] ? asked : 'mountains';
export default {
  client: 'client/client.json',
  logoFolder: 'client/',
  truck: { body: paint.truck, cab: paint.truck, door: '#fbf4e2', letters: '#fff6df', phone: '#ffd45e' },
  crew: { helmet: ['#f3efe2', '#f08a2c', '#f3d04a'], sleeve: paint.truck },
  plate: { base: paint.base, band: '#e9b44a', paper: '#fbf4e2', ink: '#1d3b30', accent: paint.accent },
  region: { id: region, snow: true, ...REGIONS[region] },
  // The distant view: swap these files (same size, same horizon) for a sea, a desert, a city...
  view: { sky: 'sky', far: 'mountains_far', mid: 'mountains_mid', trees2: 'forest_back', trees1: 'forest_mid', water: 'lake' },
  tree: 'tree-view.json',      // The View's own tree: here the little tree by the stone path the family walks up at the end (age .098, as on The View's move-in day)
  treeSize: 1.38,
  maple: 'tree-maple.json',    // the old maple by the house, grown by ../tree-system (node gen/grow.mjs maple)
  mapleSize: .5, brokenLimb: 0, // which of the maple's limbs (counted up the trunk) the storm brings down
  oak: 'tree-oak.json',        // the second tree of the yard, an oak, grown the same way (node gen/grow.mjs oak); the storm takes a limb off it too
  oakX: 1470, oakSize: .46,
  pathFrom: 1160, pathTo: 975,  // the stone path across the lawn: where it starts near us and where it ends by the little tree
  famFrom: 20.6, famTo: 29.6,  // how near the family starts and how far up the path they walk (depth)
  truckX: 2000,                // where the truck parks: far enough right that the window never shows part of its lettering
};
