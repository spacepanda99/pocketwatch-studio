// One order = one sale, regardless of how many cuts the buyer chose.
// Use the device calendar, like Orders. A paid batch is never a customer sale.
export const goal = 50;
export const distance = 10000;
export const perStone = distance / goal;

export function journey(emails, score) {
  const due = Math.min(goal, Math.floor(emails / perStone));
  const gap = score - due;
  const lit = emails >= distance && score >= goal;
  const camp = lit ? 'Valley thawed' : !due && !score ? 'Setting out'
    : gap === 0 ? 'Well supplied'
    : gap > 0 ? (score >= due * 1.2 ? 'Feasting' : 'Flourishing')
    : score <= due * .7 ? 'Starving' : 'Rationing';
  return { emails, score, due, gap, camp, lit };
}
// The first campaign began after the studio's trial runs. Use a fixed instant
// for dated events so opening a second device never erases a new pitch or sale.
export const campaignStart = Date.parse('2026-12-21T15:54:39Z');
export const mageRanks = [
  [0, 'Novice Mage'], [1, 'Apprentice'], [5, 'Rune Adept'],
  [10, 'Spellweaver'], [25, 'High Mage'], [goal, 'Solar Archmage']
];

export function mageRank(score) {
  const index = mageRanks.filter(([stones]) => score >= stones).length - 1;
  const [, title] = mageRanks[index];
  const next = mageRanks[index + 1];
  return { title, level: index + 1, next, remaining: next ? next[0] - score : 0, maxLevel: mageRanks.length };
}

export const rewards = [
  ['reviews', 'Reviews', 1], ['videos', 'Commercials', 5], ['pitches', 'First pitches', 10],
  ['interest', 'Interested replies', 50], ['sales', 'Paid orders', 500]
];

const trade = item => String(item.category || item.industry || '').trim().toLowerCase().replace(/^winter:/, '');
const business = item => item.domain || item.id;
export function replyChoices(prospects, marked) {
  const choices = new Map();
  for (const p of prospects) {
    const id = business(p);
    if (id && !trial(p) && p.interested == null && (p.stage === 'replied' || marked.has(id))) {
      choices.set(id, p.business || id);
    }
  }
  return choices;
}

const trial = item => item.mock === true || item.test === true || item.demo === true;

// Review decisions, existing video files and reply flags can lack a timestamp.
// Remember their identities once, so correcting an old item never eats new XP.
function undatedActivity({ prospects, done, names, orders }) {
  if (![orders, prospects, names].every(Array.isArray) || !done || typeof done !== 'object') {
    throw new Error('Incomplete mission data');
  }
  const reviews = new Set(Object.keys(done).filter(id => done[id]));
  const videos = new Set(), interest = new Set();
  for (const item of names) {
    if (!trial(item) && business(item) && ['approved', 'rejected'].includes(item.status)) reviews.add(business(item));
  }
  for (const p of prospects) {
    const id = business(p);
    if (!id || trial(p)) continue;
    if (p.stage === 'skip') reviews.add(id);
    if (p.composite) videos.add(id);
    if (p.interested === true) interest.add(id);
  }
  return { reviews, videos, interest };
}

export function initialActivity(data) {
  const { reviews, videos, interest } = undatedActivity(data);
  return { reviews: [...reviews], videos: [...videos], interest: [...interest] };
}

export function missionStats(data, now = new Date()) {
  const { orders, prospects, marked = new Set(), baseline } = data;
  const mail = new Set(), byPage = new Map(), pitches = new Set();
  const activity = undatedActivity(data);
  if (baseline) {
    for (const key of Object.keys(activity)) {
      for (const id of baseline[key]) activity[key].delete(id);
    }
  }
  const { reviews, videos, interest } = activity;
  for (const p of prospects) {
    if (p.slug && trade(p)) byPage.set(p.slug, trade(p));
    const id = business(p);
    if (!id || trial(p)) continue;
    for (const touch of Array.isArray(p.touches) ? p.touches : []) {
      if (!touch || trial(touch)) continue;
      const date = new Date(touch.at);
      if (baseline && !(+date >= campaignStart)) continue;
      if (touch.n === 0) pitches.add(id);
      // Count actual outreach records, including follow-ups and manual email logs.
      // A contact form is a pitch like an email (the user, 2026-12-29). A call or a copied message never moves the mage.
      if (trade(p) !== 'plumbing' || !['email', 'form'].includes(touch.how)) continue;
      if (date.getFullYear() === 2027 && date.getMonth() === 0) {
        mail.add(JSON.stringify([id, touch.id ?? touch.n, +date]));
      }
    }
    // A reply alone is not evidence of interest.
    if (p.interested == null && marked.has(id)) interest.add(id);
  }

  const sales = new Set();
  let score = 0, unmatched = 0, uncertain = 0;
  for (const order of orders) {
    if (!order.id || sales.has(order.id) || !(order.amount > 0) || order.refunded || order.refundedAt) continue;
    const date = new Date(order.paidAt ?? order.createdAt);
    if (trial(order) || (baseline && !(+date >= campaignStart))) continue;
    const january = date.getFullYear() === 2027 && date.getMonth() === 0;
    if (!['paid', 'delivered'].includes(order.status)) {
      if (january && !['cancelled', 'canceled', 'refunded', 'pending', 'failed', 'unpaid'].includes(order.status)) uncertain++;
      continue;
    }
    sales.add(order.id);
    if (!Number.isFinite(+date) || !(order.paidAt ?? order.createdAt)) { uncertain++; continue; }
    if (!january) continue;
    const category = trade(order) || byPage.get(order.token);
    if (category === 'plumbing') score++;
    else if (!category) unmatched++;
  }
  const counts = { reviews: reviews.size, videos: videos.size, pitches: pitches.size,
    interest: interest.size, sales: sales.size };
  const xp = rewards.reduce((total, [key, , points]) => total + counts[key] * points, 0);
  const phase = score >= goal ? 'Cleared' : now < new Date(2027, 0, 1) ? 'Upcoming'
    : now >= new Date(2027, 1, 1) ? 'Ended' : 'Active';
  return { counts, xp, unmatched, uncertain, phase, ...journey(mail.size, score) };
}
