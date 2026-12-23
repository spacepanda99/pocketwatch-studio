// Everything that changes from client to client, besides client/client.json (name, phone, website, words, times) and client/logo.png.
export default {
  client: 'client/client.json',
  logoFolder: 'client/',
  truck: { body: '#2f6a48', cab: '#2f6a48', door: '#fbf4e2', letters: '#fff6df', phone: '#ffd45e' },
  crew: { helmet: ['#f3efe2', '#f08a2c', '#f3d04a'], sleeve: '#2f6a48' },
  plate: { base: '#1d4a38', band: '#e9b44a', paper: '#fbf4e2', ink: '#1d3b30', accent: '#d9563a' },
  // The distant view: swap these files (same size, same horizon) for a sea, a desert, a city...
  view: { sky: 'sky', far: 'mountains_far', mid: 'mountains_mid', trees2: 'forest_back', trees1: 'forest_mid', water: 'lake' },
  tree: 'tree-view.json',      // grown by ../tree-system (node gen/grow.mjs view), then copied here
  treeSize: 1.38,
  limbs: [0, 1, 2, 3, 4, 5, 6, 7],   // the limbs the crew takes down, in order, counted up the trunk
  spring: {},                  // limbs that lift a little (radians) once the ones below are off, e.g. { 8: .1 }
  cuttings: 'tree-cuttings.json', little: 'tree-little.json',   // the cut branches on the truck, and the young tree by the old stump
};
