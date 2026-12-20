// Only the English horizontal Capeway edit. The source timeline supplies the
// client's live narration, end card, effects and music choices.
export const plumberOne = 'lead-capewayplumbingandheating-com';

export function editShots(shots) {
  const [rag, peek, ross, , pete] = shots;
  if (!rag?.label.includes('towel') || !peek?.label.includes('peeks in') ||
      !ross?.label.includes('the leak, the phone') || !pete?.label.includes('under the sink')) return 0;
  shots.shift();
  peek.label = 'Shot 1: Ross slowly opens the cupboard';
  peek.speed = .8;
  peek.duration /= peek.speed;
  for (const zone of peek.faceZones || []) zone.t /= peek.speed;
  // End before source frame 96 (4 s at 24 fps), once Ross has raised the phone.
  // At 1.25x with a 1.156 s in-point, this removes 0.83 s of the hold.
  const trim = .83;
  ross.duration -= trim;
  // Return to the original timeline at the handshake, including all voice cues.
  const saved = rag.duration + peek.duration * peek.speed - peek.duration + trim;
  pete.duration += saved;
  if (pete.src) {
    // 145 frames at 24 fps followed by frames 143..92 in reverse. Stop
    // partway through the last frame to land exactly on the handshake.
    pete.src = 'pete-sink.mp4';
    delete pete.hd;
    delete pete.hdKey;
  }
  return saved;
}

export function editTimeline(tl) {
  const saved = editShots(tl.segments);
  if (!saved) return;
  for (const a of tl.audio) {
    a.anchor.shot = tl.segments[0].label;
    if (a.src === 'audio/door-squeak-short.wav') {
      // Door settles at source frame 43, or 2.083 s after trim and slowdown.
      a.src = 'audio/cupboard-stop.wav';
      a.label = 'Slow cupboard hinge';
      a.anchor.at = .32;
      a.volume = .27;
    }
  }
  // Keep the title off the phone screen. Later graphics follow the voiceover.
  const title = tl.graphics?.find(g => g.template === 'lower-third');
  if (title) {
    title.start -= saved;
    // Mirror the original margins and slide the opening plate in from the right.
    title.doc += `<style>
      .pl { left: auto; bottom: auto; right: 3.2vw; top: 2.6vw; }
      @keyframes plIn { from { transform: translateX(14vw); opacity: 0 } to { transform: none; opacity: 1 } }
      @keyframes plOut { to { transform: translateX(12vw); opacity: 0 } }
    </style>`;
  }
}
