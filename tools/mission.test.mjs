import { test } from 'node:test';
import assert from 'node:assert/strict';
import { missionStats, goal } from '../admin/mission.js';

const time = new Date(2027, 0, 15);
const paid = { id: 'sale', amount: 100, createdAt: +time, status: 'paid', category: 'plumbing' };
function stats(data, date = time) {
  return missionStats({ orders: [], prospects: [], done: {}, names: [], ...data }, date);
}

test('only confirmed, distinct, positive January plumbing orders advance the mission', () => {
  const orders = [
    paid, paid, { ...paid, id: 'delivered', status: 'delivered', videos: [{}, {}] },
    { ...paid, id: 'other', category: 'hvac' }, { ...paid, id: 'unknown', category: '' },
    { ...paid, id: 'free', amount: 0 }, { ...paid, id: 'returned', refundedAt: +time },
    ...['refunded', 'pending', 'failed', 'canceled', 'unpaid', 'queued'].map(status => ({ ...paid, id: status, status }))
  ];
  const result = stats({ orders });
  assert.equal(result.score, 2);
  assert.equal(result.counts.sales, 4);
  assert.equal(result.unmatched, 1);
  assert.equal(result.uncertain, 1);
});

test('local month boundaries, payment date priority, and client-page category', () => {
  const prospects = [{ slug: 'a', category: 'winter:plumbing', id: 'a' }];
  const orders = [-1, 0, 31 * 86400000].map((offset, i) => ({
    ...paid, id: String(i), token: 'a', category: '', paidAt: +new Date(2027, 0, 1) + offset
  }));
  const result = stats({ orders, prospects });
  assert.equal(result.score, 1);
  assert.equal(result.xp, 1500);
  assert.equal(stats({}, new Date(2026, 11, 31)).phase, 'Upcoming');
  assert.equal(stats({}, time).phase, 'Active');
  assert.equal(stats({}, new Date(2027, 1, 1)).phase, 'Ended');
});

test('XP counts a business once per step, including rejections, and excludes unqualified replies', () => {
  const data = {
    done: { a: 'kept', b: 'logo' },
    names: [{ id: 'a', status: 'approved' }, { domain: 'c', status: 'rejected' }, { id: 'd', status: 'pending' }],
    prospects: [
      { id: 'a', composite: 'video', touches: [{ n: 0 }, { n: 1 }], stage: 'replied' },
      { id: 'b', stage: 'skip' }, { id: 'e', stage: 'won', interested: true }
    ]
  };
  assert.equal(stats(data).xp, 3 + 5 + 10 + 50);
  data.names[1].status = 'pending';
  assert.equal(stats(data).counts.reviews, 2);
});

test('unlock persists after January, overshooting the goal keeps actual sales', () => {
  const orders = Array.from({ length: goal + 1 }, (_, i) => ({ ...paid, id: 'id-' + i }));
  assert.equal(stats({ orders: orders.slice(0, 49) }).phase, 'Active');
  assert.equal(stats({ orders: orders.slice(0, 50) }, new Date(2027, 1, 1)).phase, 'Cleared');
  assert.equal(stats({ orders }).score, 51);
  assert.throws(() => stats({ orders: undefined }));
});

test('interest credit is reversible, ignores deleted records and respects explicit negative flags', () => {
  const prospects = [{ id: 'a', stage: 'replied' }, { id: 'b', interested: false }];
  const marked = new Set(['a', 'b', 'deleted']);
  assert.equal(stats({ prospects, marked }).xp, 50);
  marked.delete('a');
  assert.equal(stats({ prospects, marked }).xp, 0);
});

test('road counts distinct January plumbing email touches including follow-ups', () => {
  const email = { n: 0, at: +time, how: 'email' };
  const a = { id: 'a', category: 'winter:plumbing', touches: [email, { ...email, n: 1 },
    { ...email, n: 2, how: 'form' }, { ...email, n: 3, how: 'phone' },
    { ...email, at: +new Date(2027,1,1) }, { ...email, at: +new Date(2026,11,31) }] };
  const result = stats({ prospects: [a, a, { ...a, id: 'b', category: 'hvac' },
    { id: 'c', category: 'plumbing', touches: [{ ...email, at: +new Date(2027,0,1) }] }] });
  assert.equal(result.emails, 3);
});
