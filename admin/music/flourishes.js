// These are score sections. Shot markers and caption changes are independent.
export function storySections(ad) {
  if (!ad) return null;
  return [
    { name:'Optimistic & dreamy', a:0, b:2.3, at:.12, cue:'dream' },
    { name:'Uh-oh! Startled & anxious', a:2.3, b:7.5, at:2.3, cue:'anxious' },
    { name:'Work in progress', a:7.5, b:16.6, at:7.5, cue:'fix' },
    { name:'Romantic happy ending', a:16.6, b:20, at:16.6, cue:'romance' }
  ];
}

// [onset in seconds, duration, MIDI pitch, velocity]. Keep gestures in real
// time across both tempos so their accents stay synced to the picture.
export const flourishes = {
  // Ad 4: Ross reacts at 2.80 and the handle shot cuts away at 4.25.
  handle: { name:'Trombone · through jiggle', sound:'slide', vol:-3, notes:[[0,1.45,58,108]] },
  slide: { name:'Quick trombone slide', sound:'slide', vol:-3, notes:[[0,.22,58,108]] },
  dream: { name:'Dreamy bells', sound:'bell', vol:-13, notes:[
    [0,.36,74,70],[.19,.33,81,58],[.4,.43,86,60],[.83,.5,93,37]
  ] },
  anxious: { name:'Uh-oh · anxious strings', sound:'strings', vol:-5, notes:[
    [0,.1,79,112],[0,.13,73,98],[.07,.16,78,82],
    [.13,.66,43,99],[.14,.56,50,88],[.19,.46,58,81],[.3,.4,61,62],
    [.96,.14,43,85],[1.13,.1,50,68],[1.52,.42,55,69],[1.54,.4,58,70],
    [2,.15,43,91],[2.17,.09,50,76],[2.59,.45,58,70],[2.61,.39,61,61],
    [3.04,.16,43,91],[3.21,.11,50,71],[3.62,.12,55,85],[3.87,.14,58,86],
    [4.14,.16,61,90],[4.39,.22,62,82]
  ] },
  romance: { name:'Love theme · harp', sound:'pluck', vol:-5, notes:[
    [0,.21,55,84],[.12,.22,62,81],[.26,.24,71,91],[.4,.36,74,90],
    [.58,.53,79,98],[1.14,.35,78,74],[1.42,.38,74,79],
    [1.7,.45,71,77],[2.16,.61,67,92],[2.18,.52,74,64],[2.21,.49,79,53]
  ] },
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
