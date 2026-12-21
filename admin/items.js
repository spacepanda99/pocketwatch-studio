import { distance } from './mission.js?v=3';
import { townNames } from './atlas.js?v=7';

// One keepsake per village on the Sunstones road, in road order. Items are only
// collected and shown. They never change XP, rank or anything on the map.
export const townItems = [
  ['name-banner', 'Name Banner'], ['leaf-charm', 'Leaf Charm'], ['owl-familiar', 'Owl Familiar'],
  ['spark-rune', 'Spark Rune'], ['stone-frame', 'Stone Frame'], ['silver-charm', 'Silver Charm'],
  ['ember-token', 'Ember Token'], ['frost-crystal', 'Frost Crystal'], ['phoenix-feather', 'Phoenix Feather'],
  ['crown', 'Crown']
].map(([key, name], i) => ({ key, name, town: townNames[i], spells: (i + 1) * distance / townNames.length }));

// Same rule as the map pins: a village is reached at each 1,000 spells.
export const reached = emails => townItems.filter(item => emails >= item.spells);

// Found items are kept forever, so an undo or a correction never takes one back.
// Store only item keys and the day found, scoped to this user and campaign.
export function collect(userId, emails) {
  const key = 'pwItems:sunstones:' + (userId || 'guest');
  let saved = {};
  try {
    const value = JSON.parse(localStorage.getItem(key));
    if (value && typeof value === 'object' && !Array.isArray(value)) saved = value;
  } catch {}
  const found = { ...saved }, fresh = new Set();
  const now = new Date(), pad = n => String(n).padStart(2, '0');
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  for (const { key: item } of reached(emails)) {
    if (!found[item]) { found[item] = today; fresh.add(item); }
  }
  for (const item of Object.keys(found)) if (!townItems.some(t => t.key === item)) delete found[item];
  if (fresh.size && userId) {
    try { localStorage.setItem(key, JSON.stringify(found)); } catch {}
  }
  return { found, fresh };
}
