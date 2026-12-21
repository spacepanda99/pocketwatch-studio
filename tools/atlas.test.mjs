import { test } from 'node:test';
import assert from 'node:assert/strict';
import { valley } from '../admin/atlas.js';
import { soundtrack } from '../admin/atlas-audio.js';

test('five landmarks and four roads reflect confirmed sales only', () => {
  for (const [sales, earned] of [[0,0],[1,1],[4,1],[5,2],[10,3],[25,4],[49,4],[50,5],[51,5]]) {
    const map = valley(sales);
    assert.equal(map.match(/class="pw-pin /g).length, 5);
    assert.equal(map.match(/class="pw-trail"/g).length, 4);
    assert.equal(map.match(/class="pw-pin earned"/g)?.length || 0, earned);
  }
  assert.match(valley(3), /stroke-dasharray="50 101"/);
  assert.doesNotMatch(valley(0), /pw-visited/);
  assert.equal(valley(51).match(/stroke-dasharray="100 101"/g).length, 4);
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
  el.isConnected = false;
  await play('citadel');
  assert.equal(starts.length, 2);
});
