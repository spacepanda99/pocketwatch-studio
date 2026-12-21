// One order = one sale, regardless of how many cuts the buyer chose.
// Use the device calendar, like Orders. A paid batch is never a customer sale.
export const goal = 50;
export const distance = 10000;
export const perStone = distance / goal;

export function journey(emails, score) {
  const due = Math.min(goal, Math.floor(emails / perStone));
  const gap = score - due;
  const lit = emails >= distance && score >= goal;
  const camp = lit ? 'Beacon lit' : !due && !score ? 'Setting out'
    : gap === 0 ? 'Well supplied'
    : gap > 0 ? (score >= due * 1.2 ? 'Feasting' : 'Flourishing')
    : score <= due * .7 ? 'Starving' : 'Rationing';
  return { emails, score, due, gap, camp, lit };
}
export const badges = [
  [1, 'First flow'], [5, 'Pipe fitter'], [10, 'Pressure pro'],
  [25, 'Halfway hero'], [goal, 'Master plumber']
];
export const rewards = [
  ['reviews', 'Reviews', 1], ['videos', 'Commercials', 5], ['pitches', 'First pitches', 10],
  ['interest', 'Interested replies', 50], ['sales', 'Sales', 500]
];

const trade = item => String(item.category || item.industry || '').trim().toLowerCase().replace(/^winter:/, '');
const business = item => item.domain || item.id;
export function replyChoices(prospects, marked) {
  const choices = new Map();
  for (const p of prospects) {
    const id = business(p);
    if (id && p.interested == null && (p.stage === 'replied' || marked.has(id))) {
      choices.set(id, p.business || id);
    }
  }
  return choices;
}

export function missionStats({ orders, prospects, done, names, marked = new Set() }, now = new Date()) {
  if (![orders, prospects, names].every(Array.isArray) || !done || typeof done !== 'object') {
    throw new Error('Incomplete mission data');
  }
  const mail = new Set();
  const reviewed = new Set(Object.keys(done).filter(id => done[id]));
  for (const item of names) {
    if (business(item) && ['approved', 'rejected'].includes(item.status)) reviewed.add(business(item));
  }
  const byPage = new Map(), videos = new Set(), pitches = new Set(), interest = new Set();
  for (const p of prospects) {
    if (p.slug && trade(p)) byPage.set(p.slug, trade(p));
    const id = business(p);
    if (!id) continue;
    if (p.stage === 'skip') reviewed.add(id);
    if (p.composite) videos.add(id);
    for (const touch of Array.isArray(p.touches) ? p.touches : []) {
      if (!touch) continue;
      if (touch.n === 0) pitches.add(id);
      // Count actual outreach records, including follow-ups and manual email logs.
      // A call, contact form or copied message never moves the mage.
      if (trade(p) !== 'plumbing' || touch.how !== 'email') continue;
      const date = new Date(touch.at);
      if (date.getFullYear() === 2027 && date.getMonth() === 0) {
        mail.add(JSON.stringify([id, touch.id ?? touch.n, +date]));
      }
    }
    // A reply alone is not evidence of interest.
    if (p.interested === true || (p.interested == null && marked.has(id))) interest.add(id);
  }

  const sales = new Set();
  let score = 0, unmatched = 0, uncertain = 0;
  for (const order of orders) {
    if (!order.id || sales.has(order.id) || !(order.amount > 0) || order.refunded || order.refundedAt) continue;
    const date = new Date(order.paidAt ?? order.createdAt);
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
  const counts = { reviews: reviewed.size, videos: videos.size, pitches: pitches.size,
    interest: interest.size, sales: sales.size };
  const xp = rewards.reduce((total, [key, , points]) => total + counts[key] * points, 0);
  const phase = score >= goal ? 'Cleared' : now < new Date(2027, 0, 1) ? 'Upcoming'
    : now >= new Date(2027, 1, 1) ? 'Ended' : 'Active';
  return { counts, xp, unmatched, uncertain, phase, ...journey(mail.size, score) };
}
