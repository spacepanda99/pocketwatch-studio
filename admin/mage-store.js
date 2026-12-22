// The shared mage record in Firestore (rules: mage/{uid}, admins, their own uid only). Same file in both admins.
// If the record can't be read or written (offline, rules not deployed yet), the page still shows this site's own
// numbers and says the mage isn't shared.
import { getApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { siteEntry, sameEntry, mageFrom } from './mage-core.js?v=1';

const db = () => getFirestore(getApp());

// Write this site's entry when it changed, then return the whole mage.
export async function syncMage(uid, site, counts) {
  const own = siteEntry(site, counts);
  if (!uid) return { mage: mageFrom({ [site]: own }), shared: false };
  try {
    const ref = doc(db(), 'mage', uid);
    const snap = await getDoc(ref);
    const sites = { ...((snap.exists() && snap.data().sites) || {}) };
    if (!sameEntry(sites[site], own)) {
      await setDoc(ref, { sites: { [site]: { ...own, at: serverTimestamp() } } }, { merge: true });
    }
    sites[site] = own;
    return { mage: mageFrom(sites), shared: true };
  } catch (err) {
    console.warn('Shared mage unavailable:', err && err.code);
    return { mage: mageFrom({ [site]: own }), shared: false };
  }
}

// A site's own quest progress, mage/{uid}/quests/{name}. Throws if it can't be reached.
export async function readQuest(uid, name) {
  const snap = await getDoc(doc(db(), 'mage', uid, 'quests', name));
  return snap.exists() ? snap.data() : null;
}
export function writeQuest(uid, name, patch) {
  return setDoc(doc(db(), 'mage', uid, 'quests', name), { ...patch, at: serverTimestamp() }, { merge: true });
}
