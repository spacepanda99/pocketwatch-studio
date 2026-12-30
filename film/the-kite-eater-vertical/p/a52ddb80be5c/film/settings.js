// Everything that changes from client to client, besides client/client.json (name, phone, website, words, times) and client/logo.png.
export default {
  client: 'client/client.json',
  logoFolder: 'client/',
  truck: { body: '#2f6a48', cab: '#2f6a48', door: '#fbf4e2', letters: '#fff6df', phone: '#ffd45e' },
  crew: { helmet: ['#f3efe2', '#f08a2c', '#f3d04a'], sleeve: '#2f6a48' },
  plate: { base: '#1d4a38', band: '#e9b44a', paper: '#fbf4e2', ink: '#1d3b30', accent: '#d9563a' },
  // The distant view: swap these files (same size, same horizon) for a sea, a desert, a city...
  view: { sky: 'sky', far: 'mountains_far', mid: 'mountains_mid', trees2: 'forest_back', trees1: 'forest_mid' },
  oak: 'tree-oak.json',        // the Kite Eater: a big shaggy park oak grown by ../tree-system (node gen/grow.mjs oak)
  oakSize: .9,
  spray: 'tree-spray.json',    // the overgrown leafy branches the climber thins out (and the crown's front sprays)
  // the kites: [colour, second colour]. The first is the hero, the red one we ride with.
  kites: [['#d9443a', '#f6c445'], ['#f3c13a', '#2f8fbf'], ['#2f8fbf', '#fbf4e2'], ['#7bb653', '#f6c445'], ['#ee8a2c', '#7b4fb0'], ['#e05a8a', '#fbf4e2'], ['#fbf4e2', '#d9443a'], ['#7b4fb0', '#f3c13a']],
  truckX: 2600,                // where the truck parks for the end card, well to the right of the park
};
