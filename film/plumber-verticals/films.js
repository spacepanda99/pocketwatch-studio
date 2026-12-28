// The words and shot plans of the four plumbing verticals, copied from the kit (plumbers.py and client.json).
// A newer kit goes in here: nothing in player.js needs to change for new words, clips, cut points or bell times.
// Times are seconds in the 30 s film. Positions in player.js are the kit's 1080x1920.

export const MEDIA_BASE = 'https://storage.googleapis.com/skillsprouts-f2787.firebasestorage.app/timelines/shared/plumber-verticals/';
export const RECORDS = 'https://storage.googleapis.com/skillsprouts-f2787.firebasestorage.app/records/';
export const SOUND = 'mix-3.m4a'; // music only: no announcer, no tones on the phone digits
// other tracks the admin's Details can pick for a video (music-<id>.m4a beside SOUND)
export const MUSIC = ['playful', 'breezy-guitar', 'country-porch', 'sunny-whistle', 'happy-handclaps'];
export const LENGTH = 30;

// Shown when the address names no client (&c=). These are the kit's own words and colours.
export const SAMPLE = {
  name: 'Capeway Plumbing & Heating', short: 'Capeway', descriptor: 'Plumbing & Heating',
  brand: '#145185', dark: '#083456', accent: '#fbb638',
  facts: [['Since', '2007'], ['Serving', 'Plymouth']],
  phone: '508-888-3882', website: 'CapewayPlumbingAndHeating.com', cta: 'Call us today.', logo: null,
};

// One hopping phone digit at each of these (silent).
export const BELLS = [23.49, 23.79, 24.09, 24.414, 24.666, 24.852, 25.14, 25.53, 25.74, 25.95];

// A shot: at = when it starts, clip = file name without .mp4, lo..hi = the seconds of the clip it plays,
// cx = centre of the tall crop as a share of the clip's width, pan = that centre moving:
// { by, from, over } eases by "by" starting at share "from" of the shot; { sway } leans out and back.
const shot = (at, clip, lo, hi, cx, pan) => ({ at, clip, lo, hi, cx, pan });

// The fifth and sixth shots' start times are shared. The last shot is the van for Capeway and the tool bag for everyone else.
export const END_CARD = { van: shot(18.35, 'van', 0, 5, 0.66), other: shot(18.35, 'clip7', 0, 3, 0.5) };

export const FILMS = [
  {
    name: 'Ignoring Problems',
    said: [1.63, 2.2, 2.95, 3.27, 3.56, 3.85, 3.99], // when each word is spoken in the wide ad's opening line, from 1.63 s
    headline: ['IGNORING', 'PROBLEMS', 'DOESN’T', 'MAKE', 'THEM', 'GO', 'AWAY.'],
    services: ['Drain cleaning', '& water', 'heaters'],
    payoff: 'Now that’s a relief!',
    // Opens on Ross's eyes as he opens the cupboard, as the wide cut does. The old towel shot is not used.
    peek: true, safe: true,
    shots: [shot(0, 'clip2', 0.08, 2.78, 0.45), shot(5.85, 'clip3', 0.8, 2.45, 0.373), shot(8.55, 'clip3', 2.45, 3.98, 0.373),
      shot(11, 'clip4', 0, 5.85, 0.515), shot(15.3, 'clip6', 0.1, 3.95, 0.505)],
  },
  {
    name: 'Scary Noises',
    said: [1.63, 1.91, 2.5, 2.95, 3.23], // when each word is spoken in the wide ad's opening line, from 1.63 s
    safe: true,
    closeBadges: [[250, 1080, 155], [750, 1090, 145], [500, 1125, 100]], payoffZoom: 1.15,
    headline: ['NEED', 'SAVING', 'FROM', 'SCARY', 'NOISES?'],
    services: ['Water heater', 'making', 'noise?'],
    payoff: 'Cue the laughter!',
    badges: [[244, 1510, 211], [850, 1448, 174], [574, 1711, 161]],
    shots: [shot(0, 'p20', 0.25, 4.8, 0.31), shot(5.85, 'p21', 0.35, 2.73, 0.38), shot(8.55, 'p21', 2.73, 4.98, 0.44),
      shot(11, 'p22', 0, 4.65, 0.546), shot(15.3, 'p24', 0.5, 4.86, 0.49, { sway: 0.067 })],
  },
  {
    name: 'Lose Sleep',
    said: [1.63, 2.13, 2.67, 2.82, 3.29, 3.63, 4.02], // when each word is spoken in the wide ad's opening line, from 1.63 s
    safe: true,
    closeBadges: [[250, 1080, 155], [750, 1090, 145], [500, 1125, 100]],
    headline: ['PLUMBING', 'PROBLEMS', 'ARE', 'NOTHING', 'TO LOSE', 'SLEEP', 'OVER.'],
    services: ['Running toilet', 'keeping', 'you up?'],
    payoff: 'Sweet dreams.',
    badges: [[244, 1510, 211], [850, 1448, 174], [574, 1711, 161]],
    shots: [shot(0, 'p30', 0.22, 4.72, 0.43), shot(5.85, 'p31', 0.22, 3.7, 0.48, { by: -0.085, from: 0.34, over: 0.46 }),
      shot(8.55, 'p32', 1.1, 4.94, 0.58), shot(11, 'p33', 0, 4.9, 0.555), shot(15.3, 'p34', 0.15, 3.98, 0.49, { by: -0.184, from: 0.25, over: 0.66 })],
  },
  {
    name: 'Cold Shoulder',
    said: [1.63, 1.97, 2.27, 2.7, 3.29, 3.59], // when each word is spoken in the wide ad's opening line, from 1.63 s
    safe: true,
    headline: ['IS YOUR', 'WATER', 'HEATER', 'GIVING YOU', 'THE COLD', 'SHOULDER?'],
    services: ['Time for a', 'new water', 'heater?'],
    payoff: 'Hot water’s back!',
    shots: [shot(0, 'p40', 0.1, 4.95, 0.395), shot(5.85, 'p41', 0, 0.74, 0.46), shot(6.81, 'p42', 0.56, 3.85, 0.514, { sway: -0.047 }),
      shot(11, 'p43', 0, 4.22, 0.515), shot(15.3, 'p45', 0.35, 4.9, 0.505)],
  },
  // Inactive (the user, 2026-12-27): the old cut of video 1, which opens on the towel.
  {
    name: 'Ignoring Problems',
    headline: ['IGNORING', 'PROBLEMS', 'DOESN’T', 'MAKE', 'THEM', 'GO', 'AWAY.'],
    services: ['Drain cleaning', '& water', 'heaters'],
    payoff: 'Now that’s a relief!',
    shots: [shot(0, 'drip', 0, 3.97, 0.34), shot(5.85, 'clip2', 0.08, 2.78, 0.512), shot(8.55, 'clip3', 1.18, 3.98, 0.373),
      shot(11, 'clip4', 0, 5.85, 0.515), shot(15.3, 'clip6', 0.1, 3.95, 0.505)],
  },
];
