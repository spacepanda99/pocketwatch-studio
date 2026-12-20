// Both cuts use the same pair of 24 fps shots. Ross holds his pose for the
// first 10 frames after the cut. Drive the camera from elapsed time so even
// a repeated source frame moves when stepping, playing, or scrubbing.
function smooth(x) {
  const u = Math.max(0, Math.min(1, x));
  return u*u*(3-2*u);
}

export function wakeMotion(seconds, portrait) {
  // Carry a gentle push across the join. Release it slowly once Ross moves.
  const settle = 1 - smooth((seconds - .62) / 1.22);
  const push = smooth((seconds + .36) / .98) * settle;
  if (portrait) {
    return {scale: 1 + .018*push, x: .005*push, y: -.003*push};
  }
  // The wide cut changes angles before the vertical dissolve has finished.
  // Match Ross's face at that earlier frame, easing the offset away as he wakes.
  const align = seconds < 0 ? 0 : 1 - smooth(seconds / .53);
  return {
    scale: 1 + .010*smooth((seconds + .75) / .75)*settle + .014*push,
    x: -.0056*align,
    y: .004*align
  };
}
