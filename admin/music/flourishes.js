// The two hit cuts in the plumber edits divide the story. Other shots and
// user markers are navigation points inside it, independent of the score.
const reactions = { 1: 1.55, 2: 0.25, 3: 2.8, 4: 2.8 };
export function storySections(ad) {
  const hits = ad?.markers.filter(([, , hit]) => hit);
  if (hits?.length !== 2) return null;
  const call = hits[0][0], relief = hits[1][0];
  // PhoneTap contact keyframes are relative to the start of the phone shot.
  return [
    { name:'Trouble', a:0, b:call, at:reactions[ad.n] ?? 0, cue:'startle' },
    { name:'Call & repair', a:call, b:relief, at:call + (ad.n === 3 ? 1.62 : 1.12), cue:'tap' },
    { name:'Relief', a:relief, b:ad.length, at:relief + 0.2, cue:'sparkle' }
  ];
}

// [onset in seconds, duration, MIDI pitch, velocity]. Keep gestures in real
// time across both tempos so their accents stay synced to the picture.
export const flourishes = {
  startle: { name:'Surprise & apprehension', sound:'strings', vol:-6, notes:[
    [0,.12,79,114], [0,.13,73,97], [.08,.12,78,93],
    [.17,.62,48,90], [.18,.55,54,80], [.21,.49,63,79], [.42,.28,62,66]
  ] },
  dread: { name:'Low suspense', sound:'piano', vol:-8, notes:[
    [0,.45,43,109], [.03,.37,49,90], [.2,.28,55,81], [.36,.42,56,64], [.49,.5,43,65]
  ] },
  question: { name:'Nervous double take', sound:'winds', vol:-6, notes:[
    [0,.09,62,102], [.13,.16,68,102], [.44,.12,67,86], [.59,.26,61,82]
  ] },
  tap: { name:'Call for help', sound:'pluck', vol:-3, notes:[
    [0,.09,74,111], [.07,.11,67,75], [.18,.14,74,90], [.29,.24,79,92]
  ] },
  fix: { name:'Quick fix', sound:'pluck', vol:-8, notes:[
    [0,.09,55,104], [.1,.09,62,83], [.21,.1,67,90], [.42,.19,74,98], [.43,.18,67,74]
  ] },
  sparkle: { name:'Sparkling relief', sound:'bell', vol:-2, notes:[
    [0,.17,67,92], [.11,.13,74,85], [.21,.17,79,91], [.32,.16,83,78], [.47,.42,86,83], [.49,.44,79,59]
  ] },
  sigh: { name:'Gentle exhale', sound:'winds', vol:-8, notes:[
    [0,.23,74,89], [.21,.22,71,78], [.42,.46,67,83], [.45,.43,62,51]
  ] }
};
