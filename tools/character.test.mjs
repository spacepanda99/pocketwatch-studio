import { test } from 'node:test';
import assert from 'node:assert/strict';
import { characterStats } from '../admin/character.js';
import { missionStats } from '../admin/mission.js';

function character(data = {}) {
  return characterStats(missionStats({ orders: [], prospects: [], done: {}, names: [], ...data }));
}
test('empty records start a level 1 mage with no progress in any skill', () => {
  const { level, progress, ranks } = character();
  assert.equal(level, 1);
  assert.equal(progress, 0);
  assert.deepEqual(ranks.map(r => [r.points, r.rank, r.percent]), Array(4).fill([0, 1, 0]));
});

test('confirmed replies and pitches advance Charisma and reversing a mark lowers it', () => {
  const prospects = Array.from({length: 5}, (_, i) => ({ id: String(i), touches: [{n: 0}], stage: 'replied' }));
  const marked = new Set(['0']);
  const { ranks } = character({ prospects, marked });
  assert.equal(ranks[0].points, 100);
  assert.equal(ranks[0].rank, 2);
  assert.equal(ranks[0].remaining, 200);
  marked.clear();
  assert.equal(character({ prospects, marked }).ranks[0].rank, 1);
});

test('sales, commercials and reviews each contribute once and level thresholds increase by rank', () => {
  const orders = [1,2,3].map(id => ({ id: String(id), category: 'roofing', amount: 200, status: 'paid', createdAt: +new Date(2027, 1, 5) }));
  const prospects = Array.from({ length: 10 }, (_, i) => ({id: String(i), composite: 'video'}));
  const done = Object.fromEntries(Array.from({ length: 100 }, (_, i) => [String(i), i%2 ? 'kept' : 'logo']));
  const { level, progress, ranks } = character({ orders, prospects, done });
  assert.equal(level, 2);
  assert.equal(progress, 650);
  assert.deepEqual(ranks.map(r => r.points), [0, 1500, 50, 100]);
  assert.deepEqual(ranks.map(r => r.rank), [1, 3, 2, 2]);
  assert.equal(ranks[1].remaining, 1500);
  assert.equal(ranks[1].percent, 0);
});
