// "The manager learned: ..." at the top of the Owl Tower and the Quest (2026-12-29): the rules it wrote itself from what you told it, until you press
// Keep on this device. Undo takes the rule out for every later ad. All rules, also the ones you typed, are under Alerts > What the manager has learned.
const KEY = 'pwLearnedKept', esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const kept = () => { try { return JSON.parse(localStorage[KEY] || '[]'); } catch { return []; } };
let items = null, asked = 0;

// el: an empty element that stays yours to place; it is filled when there is something to show, and stays empty when the list can't be read
export async function showLearned(el, { api, toast, errText }) {
  if (!el) return;
  if (!items || Date.now() - asked > 60000) { asked = Date.now(); items = (await api('listLearned').catch(() => null))?.items || []; }
  const draw = () => {
    const list = items.filter((r) => !kept().includes(r.id));
    el.innerHTML = list.map((r) => `<section class="learned" data-id="${esc(r.id)}"><p><b>The manager learned:</b> ${esc(r.text)}</p><p class="from">${r.from ? `${esc(r.from)}. ` : ''}You said: “${esc(r.said)}”</p><div><button class="btn ghost" data-l="undo">Undo</button><button class="btn ghost" data-l="keep">Keep</button></div></section>`).join('');
  };
  el.onclick = async (e) => {
    const b = e.target.closest('[data-l]'); if (!b) return; const id = b.closest('[data-id]').dataset.id;
    if (b.dataset.l === 'keep') { try { localStorage[KEY] = JSON.stringify([...kept(), id].slice(-60)); } catch {} items = items.filter((r) => r.id !== id); return draw(); }
    b.disabled = true;
    try { await api('removeRule', { list: 'rules', id }); items = items.filter((r) => r.id !== id); toast('Forgotten. Later ads won\'t follow it.'); draw(); } catch (x) { b.disabled = false; toast(errText(x), true); }
  };
  draw();
}
