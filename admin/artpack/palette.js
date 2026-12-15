export function hexToRgb(hex) {
  const clean = hex.charCodeAt(0) === 35 ? hex.slice(1) : hex;
  const n = parseInt(clean, 16);
  return {
    r: (n >> 16) & 255,
    g: (n >> 8) & 255,
    b: n & 255,
  };
}

export function mixRgb(a, b, t) {
  return {
    r: Math.round(a.r + (b.r - a.r) * t),
    g: Math.round(a.g + (b.g - a.g) * t),
    b: Math.round(a.b + (b.b - a.b) * t),
  };
}

function makeRamp(topHex, topHiHex, leftHex, rightHex, outlineHex = '#281a16') {
  return {
    top: hexToRgb(topHex),
    topHi: hexToRgb(topHiHex),
    left: hexToRgb(leftHex),
    right: hexToRgb(rightHex),
    outline: hexToRgb(outlineHex),
  };
}

export const PALETTE = {
  bgDeep: hexToRgb('#130e0c'),
  bgWarm: hexToRgb('#1d1511'),
  outline: hexToRgb('#261814'),
  outlineSoft: hexToRgb('#462f25'),
  shadow: hexToRgb('#160c09'),
  warmAo: hexToRgb('#2e1a13'),

  // Warm lighting & glow colors
  lampGlow: hexToRgb('#ffbe66'),
  lampCore: hexToRgb('#fff2ba'),
  sconceGlow: hexToRgb('#ffd082'),
  fairyWarm: hexToRgb('#ffdf8e'),

  // Wood & Architectural Floors
  oakPlankA: hexToRgb('#cc955c'),
  oakPlankB: hexToRgb('#bf884f'),
  oakPlankC: hexToRgb('#b37b44'),
  oakPlankD: hexToRgb('#c58e56'),
  oakSeam: hexToRgb('#87552b'),
  oakHighlight: hexToRgb('#e8b882'),

  corridorA: hexToRgb('#dac7a8'),
  corridorB: hexToRgb('#cdb896'),
  corridorTrim: hexToRgb('#998061'),

  lobbyStoneA: hexToRgb('#ebdfc9'),
  lobbyStoneB: hexToRgb('#d8c7ad'),
  lobbyInlay: hexToRgb('#b86d49'),

  recordsWoodA: hexToRgb('#aa713f'),
  recordsWoodB: hexToRgb('#996234'),

  mgmtHerringA: hexToRgb('#945735'),
  mgmtHerringB: hexToRgb('#80482a'),

  shippingSlabA: hexToRgb('#888d96'),
  shippingSlabB: hexToRgb('#777c85'),
  shippingStripe: hexToRgb('#e8ad38'),

  cafeTileA: hexToRgb('#f2e6d2'),
  cafeTileB: hexToRgb('#cb694e'),

  // Cutaway slab & walls
  slab: makeRamp('#5e4132', '#755340', '#4a3226', '#332018', '#22140f'),
  wallPlasterTop: hexToRgb('#f2e2c7'),
  wallPlasterLeft: hexToRgb('#e8d2b2'),
  wallPlasterRight: hexToRgb('#cbb08b'),
  wallTrim: makeRamp('#b87d4b', '#d4a472', '#996236', '#734624', '#281a15'),
  wainscotLeft: hexToRgb('#a66b3d'),
  wainscotRight: hexToRgb('#824f2a'),
  wainscotBeadLeft: hexToRgb('#c48854'),
  wainscotBeadRight: hexToRgb('#996238'),
  brickA: hexToRgb('#ba5f47'),
  brickB: hexToRgb('#9e4833'),
  brickC: hexToRgb('#c76c52'),
  brickMortar: hexToRgb('#d9c0a5'),
  glassPane: hexToRgb('#9ec9d9'),
  glassHighlight: hexToRgb('#dbf2fa'),

  // Rugs
  rugTerra: hexToRgb('#c95840'),
  rugTerraDark: hexToRgb('#9e3d2b'),
  rugCream: hexToRgb('#f0dec0'),
  rugGold: hexToRgb('#e2a246'),
  rugTeal: hexToRgb('#4a8582'),
  rugNavy: hexToRgb('#324866'),
  rugSage: hexToRgb('#678c6e'),

  // Furniture ramps
  deskOak: makeRamp('#d6a066', '#eebc82', '#b87f48', '#8c5a30', '#291a14'),
  deskWalnut: makeRamp('#9e6742', '#ba8159', '#825032', '#5e3620', '#241510'),
  deskBirch: makeRamp('#e9c99c', '#f8dfb8', '#cca878', '#a17e52', '#2a1d15'),
  deskSlate: makeRamp('#68707d', '#868f9e', '#505763', '#383d47', '#1c1e24'),
  charcoalMetal: makeRamp('#5c606b', '#7a7f8f', '#444852', '#2d3038', '#1a1b21'),
  creamMetal: makeRamp('#ece4d5', '#fcf7ed', '#cfc4b2', '#a69a88', '#2e251f'),
  brass: makeRamp('#e6b753', '#fce286', '#c79333', '#96671a', '#36230d'),
  sofaMustard: makeRamp('#e3a03e', '#f7bf5e', '#c48025', '#965a14', '#301d0c'),
  sofaTeal: makeRamp('#4f918d', '#6eb3ae', '#3c7470', '#285452', '#172b2b'),
  cushionCoral: makeRamp('#e36e59', '#f58d78', '#bf503d', '#8f3728', '#301410'),
  cardboard: makeRamp('#cc9f68', '#e3b882', '#ad804b', '#876034', '#362312'),
  blotterFelt: makeRamp('#3b544d', '#4c6b62', '#2d423c', '#20302c', '#151f1c'),

  // Electronics & glowing screens
  screenBezel: makeRamp('#393c46', '#545866', '#2b2d36', '#1e1f26', '#14141a'),
  screenGlowA: hexToRgb('#5cd2ff'),
  screenGlowB: hexToRgb('#a6f2ff'),
  screenCoral: hexToRgb('#ff7b6b'),
  screenAmber: hexToRgb('#ffd166'),
  screenMint: hexToRgb('#6ee7b7'),
  screenViolet: hexToRgb('#c084fc'),
  screenDark: hexToRgb('#1a2438'),

  // Foliage
  leafLight: hexToRgb('#84c960'),
  leafMid: hexToRgb('#549e46'),
  leafDark: hexToRgb('#336e33'),
  leafDeep: hexToRgb('#214a25'),
  potTerra: makeRamp('#cc6c4c', '#e68666', '#ab5236', '#803822', '#2e1610'),
  potCream: makeRamp('#ede2ce', '#fcf5e8', '#cfc1a9', '#a69780', '#2e251e'),

  // Props & drinks
  paperWhite: hexToRgb('#faf3e6'),
  paperShade: hexToRgb('#dfd3bf'),
  stickyYellow: hexToRgb('#fde047'),
  stickyPink: hexToRgb('#fb7185'),
  stickyCyan: hexToRgb('#67e8f9'),
  coffeeDark: hexToRgb('#4a291a'),
  coffeeSteam: hexToRgb('#faf5ed'),
  mugTeal: hexToRgb('#4ea8a1'),
  mugCoral: hexToRgb('#e26b56'),
  mugYellow: hexToRgb('#ebb03d'),

  // Cat
  catOrange: hexToRgb('#e8903e'),
  catStripe: hexToRgb('#b5591c'),
  catCream: hexToRgb('#fce3ba'),
  catNose: hexToRgb('#ed8a8e'),

  // Skin tones
  skinLightTop: hexToRgb('#f8ccb0'),
  skinLightShade: hexToRgb('#dba282'),
  skinMediumTop: hexToRgb('#e3a77d'),
  skinMediumShade: hexToRgb('#bd7d54'),
  skinWarmTop: hexToRgb('#b8784e'),
  skinWarmShade: hexToRgb('#8f5633'),
  skinDeepTop: hexToRgb('#8b5438'),
  skinDeepShade: hexToRgb('#633822'),
  cheekRosy: hexToRgb('#eb7d78'),
};

export function getWeatherColors(weather) {
  switch (weather) {
    case 'golden':
      return {
        skyTop: hexToRgb('#f2924b'),
        skyBottom: hexToRgb('#ffe49e'),
        cloud: hexToRgb('#ffebd0'),
        sunGlow: hexToRgb('#fff6cf'),
        buildingFar: hexToRgb('#9c6359'),
        buildingNear: hexToRgb('#734240'),
        windowLit: hexToRgb('#ffe58f'),
        ambientTint: hexToRgb('#ff9b42'),
        ambientStrength: 0.14,
        sunbeamAlpha: 0.28,
        lampBoost: 1.15,
        isNight: false,
        isRain: false,
      };
    case 'rain':
      return {
        skyTop: hexToRgb('#50667d'),
        skyBottom: hexToRgb('#8399ad'),
        cloud: hexToRgb('#677d94'),
        sunGlow: hexToRgb('#b0c4d4'),
        buildingFar: hexToRgb('#415366'),
        buildingNear: hexToRgb('#2f3d4d'),
        windowLit: hexToRgb('#ffd87a'),
        ambientTint: hexToRgb('#3d577a'),
        ambientStrength: 0.24,
        sunbeamAlpha: 0.05,
        lampBoost: 1.45,
        isNight: false,
        isRain: true,
      };
    case 'night':
      return {
        skyTop: hexToRgb('#151c36'),
        skyBottom: hexToRgb('#283359'),
        cloud: hexToRgb('#384470'),
        sunGlow: hexToRgb('#e8f1ff'),
        buildingFar: hexToRgb('#1d243d'),
        buildingNear: hexToRgb('#13182b'),
        windowLit: hexToRgb('#ffcf6b'),
        ambientTint: hexToRgb('#141c38'),
        ambientStrength: 0.44,
        sunbeamAlpha: 0.0,
        lampBoost: 1.95,
        isNight: true,
        isRain: false,
      };
    case 'sunny':
    default:
      return {
        skyTop: hexToRgb('#72bbe8'),
        skyBottom: hexToRgb('#d1effa'),
        cloud: hexToRgb('#fffdf7'),
        sunGlow: hexToRgb('#fff9d6'),
        buildingFar: hexToRgb('#85a1b8'),
        buildingNear: hexToRgb('#627b91'),
        windowLit: hexToRgb('#fff1b8'),
        ambientTint: hexToRgb('#ffeac2'),
        ambientStrength: 0.05,
        sunbeamAlpha: 0.22,
        lampBoost: 0.95,
        isNight: false,
        isRain: false,
      };
  }
}
