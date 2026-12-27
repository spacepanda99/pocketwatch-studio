// Everything that changes from client to client, besides client/client.json (name, phone, website, words, times) and client/logo.png.
// The view out of the window, by kind of country (picked in the admin, Creative > Production, or ?region= on this page). "mountains" is the film as made.
// The other views live in film/regions/<id>/ (index.json and one picture per layer), shared by every film that looks out over the land.
// snow: false turns the winter beats brown and grey instead of white.
const REGIONS = { mountains: {}, leafy: { dir: '../../../regions/leafy/' }, plains: { dir: '../../../regions/plains/' }, south: { dir: '../../../regions/south/', snow: false }, desert: { dir: '../../../regions/desert/', snow: false },
  coast: { dir: '../../../regions/coast/', snow: false }, ocean: { dir: '../../../regions/ocean/', snow: false } };
const asked = new URLSearchParams(location.search).get('region'), region = REGIONS[asked] ? asked : 'mountains';
export default {
  client: 'client/client.json',
  logoFolder: 'client/',
  truck: { body: '#2f6a48', cab: '#2f6a48', door: '#fbf4e2', letters: '#fff6df', phone: '#ffd45e' },
  crew: { helmet: ['#f3efe2', '#f08a2c', '#f3d04a'], sleeve: '#2f6a48' },
  plate: { base: '#1d4a38', band: '#e9b44a', paper: '#fbf4e2', ink: '#1d3b30', accent: '#d9563a' },
  region: { id: region, snow: true, ...REGIONS[region] },
  // The distant view: swap these files (same size, same horizon) for a sea, a desert, a city...
  view: { sky: 'sky', far: 'mountains_far', mid: 'mountains_mid', trees2: 'forest_back', trees1: 'forest_mid', water: 'lake' },
  tree: 'tree-view.json',      // The View's own tree: the sapling planted in The Storm, six winters on
  treeSize: 1.38, saplingAge: .27,
  maple: 'tree-maple6.json',   // the old maple, six winters after The Storm, grown by ../tree-system (node gen/grow.mjs maple6)
  mapleSize: .5,
  houseLimbs: [0, 3],          // the maple's limbs (counted up the trunk) that have grown across to her window: 0 is the one The Storm broke
  cuts: [[0, .86], [0, .68], [0, .47], [3, .8], [3, .62]],   // the pole saw's cuts, in order: [limb, share of the limb left after the cut]
  cuttings: 'tree-cuttings.json',   // the bare sections that drop to the lawn, and the twig spray at her window
  stage: { mapleX: 560, mapleDepth: 32, mapleSize: .52 },   // the side of the house, where the work is done
  season: ['a', 'b', .55],    // late autumn: the tree maker's leaves, about half of them already down
  openingCard: false,          // the opening line is scratched into her window (opening.js), not a caption card
  truckX: 2000,                // where the truck parks: far enough right that the window never shows part of its lettering
};
