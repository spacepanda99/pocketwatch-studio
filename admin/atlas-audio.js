// Seconds in the stereo bank rendered by tools/score.py. Each clip has a guard gap.
const clips = {
  atlas: [0, .68], charisma: [.78, 1.18], persuasion: [2.06, 1.28],
  magic: [3.44, 1.53], insight: [5.07, 1.07], scout: [6.24, .73],
  spring: [7.07, 1.04], mill: [8.21, 1.07], bridge: [9.38, 1.46],
  forge: [10.94, 1.56], citadel: [12.6, 2.42], quest: [15.12, .98],
  character: [16.2, .96], resume: [17.26, 1.62],
  spellbound: [18.98, .94], sunstones: [20.02, .91]
};

let bytes, bank, latest = 0, voice;
function preload() {
  return bytes ??= fetch(new URL('./sounds/atlas.mp3?v=3', import.meta.url))
    .then(response => {
      if (!response.ok) throw new Error('Sound bank unavailable');
      return response.arrayBuffer();
    })
    .catch(() => { bytes = null; });
}

function load(context) {
  return bank ??= preload().then(data => context.decodeAudioData(data))
    .catch(() => { bank = null; });
}

// Keep the shared mute and volume bus. Only a gesture can create a context.
// Skip delayed taps and crossfade between cues when exploring quickly.
export function soundtrack(el, audioBus) {
  // Warm the small local MP3 while the player reads the page.
  if (!bank) preload();
  function prepare() {
    const bus = audioBus();
    if (bus) load(bus.context);
  }
  el.addEventListener('pointerdown', prepare, { passive: true });
  el.addEventListener('keydown', prepare);
  return async (name, preview = false, destination = '') => {
    const id = ++latest, time = performance.now();
    try {
      const bus = audioBus();
      if (!bus || document.hidden) return;
      const { context, output } = bus;
      const buffer = await load(context);
      // First navigation can coincide with both audio decoding and map painting.
      // Allow one extra beat for that tap, still dropping stale or superseded cues.
      const deadline = destination || name === 'quest' || name === 'character' ? 650 : 300;
      if (!buffer || id !== latest || performance.now() - time > deadline || document.hidden) return;
      // A shortcut can replace Home while Android finishes decoding its first tap.
      if ((!el.isConnected || !el.getClientRects().length) &&
          !(destination && location.hash === destination)) return;
      const [offset, duration] = clips[name];
      const now = context.currentTime;
      if (voice) {
        voice.gain.gain.setTargetAtTime(0, now, .018);
        voice.source.stop(now + .1);
      }
      const gain = context.createGain(), source = context.createBufferSource();
      source.buffer = buffer;
      // Distant, subdued echoes for unvisited landmarks. Save the fanfare for 50.
      if (preview) {
        const filter = context.createBiquadFilter();
        filter.frequency.value = 1550;
        gain.gain.value = .57;
        source.connect(filter).connect(gain);
      } else {
        source.connect(gain);
      }
      gain.connect(output);
      source.onended = () => {
        if (voice?.source === source) voice = null;
        gain.disconnect();
      };
      source.start(now, offset, duration);
      voice = { source, gain };
    } catch {} // Never block navigation when audio is unavailable.
  };
}
