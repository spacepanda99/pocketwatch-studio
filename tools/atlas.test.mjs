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

test('quest meters show the email pace target and keep totals above the goal', () => {
  const start = valley(journey(0, 0));
  assert.equal(start.match(/role="progressbar"/g).length, 2);
  assert.doesNotMatch(start, /mq-target/);
  const behind = valley(journey(4000, 15));
  assert.match(behind, /mq-target" style="left:40%"/);
  assert.match(behind, /width:30%/);
  assert.match(behind, /5 stones behind pace/);
  assert.match(valley(journey(4000, 21)), /1 stone ahead of pace/);
  const won = valley(journey(12000, 54));
  assert.match(won, /aria-valuenow="50" aria-valuemax="50" aria-valuetext="54 of 50"/);
  assert.match(won, /aria-valuenow="10000" aria-valuemax="10000" aria-valuetext="12,000 of 10,000"/);
  assert.doesNotMatch(won, /mq-target/);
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
  await play('character');
  assert.deepEqual(starts.slice(-2), [[15.12,.98], [16.2,.96]]);
  el.isConnected = false;
  await play('citadel');
  globalThis.location = { hash: '#ready' };
  t.after(() => { delete globalThis.location; });
  await play('spellbound', false, '#outreach');
  assert.equal(starts.length, 4);
  await play('resume', false, '#ready');
  assert.deepEqual(starts[4], [17.26,1.62]);
});

test('rank panel highlights the current mage and presents the Sunstone quest', () => {
  const start = valley(journey(0,0));
  assert.match(start, /The Plumber’s Sunstones/);
  assert.doesNotMatch(start, /Last Beacon|Sales medals|Master plumber/);
  assert.match(start, /1 stone to Apprentice/);
  assert.match(valley(journey(200,50)), /Lv 6 · Solar Archmage/);
  assert.equal(start.match(/aria-current="step"/g).length, 1);
});

test('Dawnport starts at zero and Millbrook is one full stretch up the road', () => {
  const start = valley(journey(0,0));
  assert.match(start, /class="mq-start">Start/);
  assert.match(start, /aria-label="Spells cast"/);
  assert.doesNotMatch(start, /Emails sent/);
  assert.match(start, /aria-label="Millbrook, 1,000 spells"/);
  assert.match(start, /aria-label="Crownspire, 10,000 spells"/);
  const roads = [...start.matchAll(/class="mq-track" d="([^"]+)"/g)].map(m => m[1]);
  let last = '110 1149';
  for (const road of roads) {
    assert.ok(road.startsWith('M' + last + ' '));
    last = road.match(/\d+ \d+$/)[0];
  }
  assert.equal(last, '881 172');
  assert.match(valley(journey(999,0)), /stroke-dasharray="99.9 101"/);
  for (let k = 1; k <= 10; k++) {
    const map = valley(journey(k*1000,0));
    assert.equal(map.match(/stroke-dasharray="100 101"/g).length,k);
    assert.equal(map.match(/class="pw-pin earned"/g).length,k);
  }
});
