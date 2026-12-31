// Each route leaves the chair sideways, then joins the central aisle at j=14.5.
// Intermediate turns skirt the second row of desks.
const exits = {
  contact: [5.5], website: [9.4], summary: [12.7],
  archive: [20.1], disk: [20.5], stock: [23.2],
  opus: [30.2], manager: [35], account: [35.4],
  copy: [5], name: [8.8], voice: [12.4],
  fact: [5.8, 22.8, 5], sound: [10.9, 22.8, 12.4],
  logo: [14.5], graphics: [19.1], editor: [25.1],
  pipeline: [19.1], ready: [25.1], foreman: [28.4], ship: [28.8],
  laptop: [30.6], pool: [34.9, 18.5, 30.6],
};

// Stops beside the next station, without occupying its chair.
const handoffs = {
  contact: [7.8, 5.4], website: [11, 5.4], summary: [17.9, 6.8],
  archive: [22, 6.8], disk: [24.8, 8.3], stock: [28.5, 20.4],
  opus: [35.8, 5.6], manager: [36.8, 10.4], account: [32.2, 5.6],
  copy: [7.1, 17], name: [10.8, 17], voice: [14.5, 20.4],
  fact: [9.5, 22.8], sound: [14.5, 22.8], logo: [20.6, 20.4],
  graphics: [23.8, 20.4], editor: [25.1, 24.4], pipeline: [23.6, 24],
  ready: [26.6, 22.6], foreman: [26.6, 22.6], ship: [28.8, 19],
  laptop: [36.5, 18.4], pool: [33, 18.4],
};

const breaks = [[32, 22.4], [33.4, 22.3], [34.6, 24.4], [32.4, 24.9], [33.5, 18.3], [35, 18.3]];

function path(w, destination, coffee) {
  const [side, turn, lane = side] = exits[w.id];
  const route = [[w.deskI + w.deskW / 2, w.deskJ - 0.34]];
  const add = (i, j) => {
    const [x, y] = route.at(-1);
    if (x !== i || y !== j) route.push([i, j]);
  };
  add(side, route[0][1]);
  if (turn) { add(side, turn); add(lane, turn); }
  const [i, j] = destination;
  if (coffee) {
    add(lane, 14.5);
    add(30.6, 14.5);
    add(30.6, j);
  } else if (w.id === 'stock' || w.id === 'voice') {
    add(lane, 14.5);
    add(i, 14.5);
  } else {
    add(lane, j);
  }
  add(i, j);
  return route;
}

export function createFloorMotion(workers) {
  const people = workers.map((w, index) => ({
    w, index, due: 0, trips: 0, slot: -1, route: null,
  }));
  let last;
  return function advance(t, state) {
    const dt = Math.min(0.2, Math.max(0, t - (last ?? t)));
    last = t;
    const poses = {};
    // Give the longest waiting worker the next available break spot.
    people.sort((a, b) => a.due - b.due);
    for (const p of people) {
      const { w, index } = p;
      const mode = state[w.id];
      const active = mode === 'working';
      if (mode !== p.mode) {
        p.mode = mode;
        p.due = t + (active ? 2 + index % 7 : (index * 7 % 23) * 2);
        if (p.route && p.outbound) {
          p.outbound = false;
          p.target--;
          p.pause = 0;
        }
      }
      if (mode === 'asleep') { p.route = null; p.slot = -1; continue; }
      if (!p.route && t >= p.due) {
        if (!active) {
          // Reserve a distinct place until the visitor returns home.
          p.slot = breaks.findIndex((_, n) => !people.some(other => other.slot === n));
          if (p.slot < 0) continue;
        }
        p.route = path(w, active ? handoffs[w.id] : breaks[p.slot], !active);
        [p.i, p.j] = p.route[0];
        p.target = 1;
        p.outbound = true;
        p.pause = 0;
        p.trips++;
      }
      if (!p.route) continue;
      const [i, j] = p.route[p.target];
      const x = i - p.i, y = j - p.j;
      const distance = Math.hypot(x, y);
      const step = dt * (1.65 + index % 5 * 0.13);
      if (p.pause > 0) {
        p.pause -= dt;
      } else {
        p.facing = x ? (x > 0 ? 'frontLeft' : 'backLeft') : (y > 0 ? 'frontRight' : 'backRight');
        if (distance > step) {
          p.i += x * step / distance;
          p.j += y * step / distance;
        } else {
          p.i = i;
          p.j = j;
          if (p.target === 0) {
            p.route = null;
            p.slot = -1;
            p.due = t + (active ? 9 : 24) + (index * 7 + p.trips * 5) % 13;
            continue;
          }
          if (p.target === p.route.length - 1) {
            p.outbound = false;
            p.pause = active ? 2 : 12 + index % 9;
            if (!active) p.facing = p.slot < 2 ? 'frontRight' : 'backRight';
          }
          p.target += p.outbound ? 1 : -1;
        }
      }
      poses[w.id] = {
        pos: { i: p.i, j: p.j }, facing: p.facing,
        state: p.pause > 0 ? 'idle' : active && p.outbound ? 'carrying' : 'walking',
      };
    }
    return poses;
  };
}
