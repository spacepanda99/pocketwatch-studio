import { test } from 'node:test';
import assert from 'node:assert/strict';
import { questActions } from '../admin/quest-actions.js';

// Every server call, in order, and what the page was told to remember.
function setup(answers = {}) {
  const calls = [], notes = [];
  const api = async (action, data) => { calls.push([action, data]); const a = answers[action]; if (a instanceof Error) throw a; return a || {}; };
  return { calls, notes, names: () => calls.map(([a]) => a), sent: (action) => calls.find(([a]) => a === action)[1], q: questActions({ api, note: (id, tab) => notes.push([id, tab]) }) };
}
const id = 'ann.com', noSay = async () => '';

test('approve saves, queues for free waiting in the Cauldron, then leaves the list', async () => {
  const s = setup(), item = { status: 'pending' };
  await s.q.approve({ id, p: { stage: 'review' }, item, mode: 'names', patch: { business: 'Ann' }, saveSay: noSay });
  assert.deepEqual(s.names(), ['saveProspect', 'queueBatch', 'markRejectDone']);
  assert.deepEqual(s.sent('saveProspect'), { id, patch: { business: 'Ann', stage: 'picked' } });
  assert.equal(s.sent('queueBatch').forceName, true);
  assert.deepEqual([item.status, s.notes], ['approved', [[id, 'kept']]]);
});

test('a failed queue leaves the business undecided', async () => {
  const s = setup({ queueBatch: new Error('paused') }), item = { status: 'pending' };
  await assert.rejects(s.q.approve({ id, p: { stage: 'review' }, item, mode: 'logos', patch: {}, saveSay: noSay }), /paused/);
  assert.deepEqual([item.status, s.notes, s.names().includes('markRejectDone')], ['pending', [], false]);
});

test('a pasted logo is saved before the business is queued', async () => {
  const s = setup();
  await s.q.approve({ id, p: { stage: 'picked', composite: 'c' }, item: {}, mode: 'logos', patch: {}, saveSay: noSay, png: 'x' });
  assert.deepEqual(s.names(), ['saveProspect', 'pasteLogo', 'queueBatch', 'markRejectDone']);
  assert.deepEqual(s.sent('queueBatch').redo, ['voice', 'music', 'video']);
});

test('reject and its undo put everything back', async () => {
  const s = setup(), item = { id: 'n1', status: 'pending', flagged: true };
  const was = await s.q.reject({ id, p: { stage: 'review' }, item, mode: 'names', say: '' });
  assert.deepEqual(s.names(), ['saveFlaggedName', 'saveProspect', 'removeBatch']);
  s.calls.length = 0; await s.q.unreject({ id, item, was });
  assert.deepEqual(s.calls, [['saveFlaggedName', { id: 'n1', status: 'pending', say: '' }], ['saveProspect', { id, patch: { stage: 'review' } }]]);
  assert.equal(item.status, 'pending');
});

test('undoing an approval resets the name only when it was a name decision', async () => {
  const waiting = { listBatch: { groups: [{ items: [{ id }] }] } };
  for (const noted of [false, true]) {
    const s = setup(waiting); await s.q.unqueue({ id, p: {}, item: {}, was: { stage: 'review', status: 'pending', noted } });
    assert.equal(s.names().includes('saveFlaggedName'), noted);
  }
});

test('an approval that is already being made can\'t be undone', async () => {
  const s = setup({ listBatch: { groups: [] } });
  await assert.rejects(s.q.unqueue({ id, p: {}, item: {}, was: {} }), /being made/);
  assert.deepEqual(s.names(), ['listBatch']);
});
