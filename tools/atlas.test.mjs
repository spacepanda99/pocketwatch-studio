import { test } from 'node:test';
import assert from 'node:assert/strict';
import { valley } from '../admin/atlas.js';
import { soundtrack } from '../admin/atlas-audio.js';

import { journey } from '../admin/mission.js';

test('ten road segments track email progress independently of sales', () => {
  for (const emails of [0, 15, 999, 1000, 4000, 9999, 10000, 12000]) {
    const map = valley(journey(emails, 15));
    assert.equal(map.match(/class="pw-pin\b/g).length, 10);
    assert.equal(map.match(/class="mq-track"/g).length, 10);
    assert.equal(map.match(/class="pw-pin earned"/g)?.length || 0, Math.min(10, Math.floor(emails / 1000)));
  }
  assert.match(valley(journey(3500, 0)), /stroke-dasharray="50 101"/);
  assert.doesNotMatch(valley(journey(0, 50)), /mq-travel/);
  assert.equal(valley(journey(10500, 51)).match(/stroke-dasharray="100 101"/g).length, 10);
});

test('the wagon is one village behind at 4,000 emails with 15 sales', () => {
  assert.equal(journey(4000,15).gap, -5);
  assert.equal(journey(4000,15).camp, 'Rationing');
  assert.equal(journey(4000,21).camp, 'Flourishing');
  assert.equal(journey(4000,20).gap, 0);
  assert.equal(journey(9999,50).lit, false);
  assert.equal(journey(10000,49).lit, false);
  assert.equal(journey(10000,50).lit, true);
  assert.equal(journey(11000,50).gap, 0);
});

test('a slow decode plays only the most recent gesture, then fades on interruption', async t => {
  const starts = [], stops = [], fades = [];
  const el = { addEventListener() {}, isConnected: true, getClientRects: () => [1] };
  const { promise, resolve } = Promise.withResolvers();
  t.mock.method(globalThis, 'fetch', () => promise);
  globalThis.document = { hidden: false };
  t.after(() => { delete globalThis.document; });
  const context = {
    currentTime: 1, decodeAudioData: async () => ({}),
    createGain: () => ({ connect() {}, gain: { setTargetAtTime: value => fades.push(value) } }),
    createBufferSource: () => ({
      connect: dest => dest,
      stop: time => stops.push(time),
      start: (time, offset, length) => starts.push([offset, length])
    })
  };
  const play = soundtrack(el, () => ({ context, output: {} }));
  const first = play('atlas'), second = play('magic');
  resolve({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) });
  await Promise.all([first, second]);
  assert.deepEqual(starts, [[3.44,1.53]]);
  await play('bridge');
  assert.deepEqual(stops, [1.1]);
  assert.deepEqual(fades, [0]);
  await play('quest');
  await play('atlas');
  assert.deepEqual(starts.slice(-2), [[15.12,.98], [0,.68]]);
  el.isConnected = false;
  await play('citadel');
  assert.equal(starts.length, 4);
});
