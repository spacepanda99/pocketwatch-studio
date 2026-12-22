// One mage for both admins (the user, 2026-12-22: "as your charisma and experience and stuff goes up on one website,
// it also goes up on the other one. So it's going to be a mage on both of them"). The same file is in the Pocket Watch
// admin (pocketwatch-studio/admin/mage-core.js) and the ProfilePilot admin (ProfilePilot/admin-new/mage-core.js):
// change both together.
//
// Firestore mage/{uid}: sites.pocketwatch and sites.profilepilot = { counts, points, xp, at }. Each admin rewrites
// only its own entry, from its own records, and the character sheet adds the entries up. Rewriting (not adding to a
// running total) means a correction or an undo on either site never double counts.
// Quests stay separate: Sunstones on Pocket Watch, Starstones on ProfilePilot. Their progress is not in here.

export const SITES = { pocketwatch: 'Pocket Watch', profilepilot: 'ProfilePilot' };

// [count key, label, XP each, skill]
export const SITE_REWARDS = {
  pocketwatch: [
    ['reviews', 'Reviews', 1, 'wisdom'], ['videos', 'Commercials', 5, 'magic'], ['pitches', 'First pitches', 10, 'charisma'],
    ['interest', 'Interested replies', 50, 'charisma'], ['sales', 'Paid orders', 500, 'persuasion']
  ],
  profilepilot: [
    ['replies', 'Review replies', 5, 'wisdom'], ['posts', 'Google posts', 5, 'magic'],
    ['pitches', 'Pitch emails', 10, 'charisma'], ['clients', 'Paying clients', 500, 'persuasion']
  ]
};

export const SKILLS = [
  { key: 'charisma', name: 'Charisma', color: '#ff9bb6', step: 100, path: 'M12 21C-6 10 5 0 12 7C19 0 30 10 12 21ZM5 12h4l2-3 2 6 2-3h4' },
  { key: 'persuasion', name: 'Persuasion', color: '#ffc46a', step: 500, path: 'M2 6l5 5 5-8 5 8 5-5-3 11H5ZM6 20h12M11 13h2' },
  { key: 'magic', name: 'Magic', color: '#82e8ff', step: 50, path: 'M10 4l2 7 7 2-7 2-2 7-2-7-7-2 7-2ZM18 1v7M15 4.5h6M19 18v4M17 20h4' },
  { key: 'wisdom', name: 'Wisdom', color: '#9de6ae', step: 100, path: 'M12 3l2.4 5 5.6.8-4 3.9.9 5.6L12 15.6 7.1 18.3l.9-5.6-4-3.9 5.6-.8ZM4 21h16' }
];

// The mage's title follows its overall level (1 level per 1,000 XP from both sites).
export const LEVEL_TITLES = [[1, 'Initiate'], [5, 'Conjurer'], [10, 'Enchanter'], [20, 'Sorcerer'], [35, 'Magus'], [50, 'Archmage']];

const whole = n => (Number.isFinite(+n) && +n > 0 ? Math.floor(+n) : 0);

// This site's entry, from its own counts.
export function siteEntry(site, counts) {
  const clean = {}, points = { charisma: 0, persuasion: 0, magic: 0, wisdom: 0 };
  let xp = 0;
  for (const [key, , rate, skill] of SITE_REWARDS[site]) {
    clean[key] = whole(counts[key]);
    points[skill] += clean[key] * rate;
    xp += clean[key] * rate;
  }
  return { counts: clean, points, xp };
}

export function sameEntry(a, b) {
  return !!a && !!b && a.xp === b.xp && Object.keys(b.counts).every(k => (a.counts || {})[k] === b.counts[k]);
}

// The whole mage: every site's entry added up. `sites` is { pocketwatch: entry, profilepilot: entry }.
export function mageFrom(sites) {
  const known = Object.keys(SITES).filter(s => sites[s] && sites[s].counts);
  const xp = known.reduce((n, s) => n + whole(sites[s].xp), 0);
  const level = 1 + Math.floor(xp / 1000);
  const index = LEVEL_TITLES.filter(([at]) => level >= at).length - 1;
  const next = LEVEL_TITLES[index + 1];
  const skills = SKILLS.map(({ key, step }) => {
    const sources = [];
    let points = 0;
    for (const s of known) {
      for (const [count, label, rate, skill] of SITE_REWARDS[s]) {
        if (skill !== key) continue;
        const n = whole(sites[s].counts[count]);
        points += n * rate;
        sources.push([SITES[s], n, label, rate]);
      }
    }
    const rank = Math.floor((1 + Math.sqrt(1 + 8 * points / step)) / 2);
    const start = step * rank * (rank - 1) / 2, needed = rank * step;
    return { key, rank, points, sources, remaining: start + needed - points, percent: (points - start) / needed * 100 };
  });
  return {
    xp, level, progress: xp % 1000, title: LEVEL_TITLES[index][1],
    nextTitle: next ? next[1] : '', levelsToNext: next ? next[0] - level : 0,
    mastery: index / (LEVEL_TITLES.length - 1), skills, sites: known,
    // XP by site, for the Adventure XP list: [site, label, count, rate]
    records: known.flatMap(s => SITE_REWARDS[s].map(([count, label, rate]) => [SITES[s], label, whole(sites[s].counts[count]), rate]))
  };
}
