// What Approve, Reject and Make ad do to a Quest business. One place, used by the client panel (admin.js) and by the quick review (quest-review.js), so
// both always do the same. Nothing here spends money: an approved business waits in the Cauldron until Abracadabra is pressed there.
//   note(id, tab)   remembers the decision on this page, so its lists drop the business at once ('kept' = approved, null = forget it)
export function questActions({ api, note }) {
  const queue = (id, p, say, more = {}) => api('queueBatch', {
    id, paid: true, confirmPaid: true,
    // a remake or a pronunciation note records the voice again, so the note is really used
    redo: p.composite ? ['voice', 'music', ...(more.pasted ? ['video'] : [])] : say ? ['voice', 'music'] : [],
    forceName: !!more.force, skipManager: !!more.skip
  });
  return {
    // Make ad: a business that is in the factory already. saveSay() saves the pronunciation note and gives it back.
    async make({ id, p, patch, saveSay, png, force, skip }) {
      await api('saveProspect', { id, patch });
      const say = await saveSay();
      if (png) await api('pasteLogo', { id, png });
      return queue(id, p, say, { force, skip, pasted: !!png });
    },
    // Approve: one that was turned down on its name or logo, or stopped earlier
    async approve({ id, p, item, mode, patch, saveSay, png, force, skip }) {
      if (['skip', 'review', 'gone'].includes(p.stage)) patch = { ...patch, stage: 'picked' };
      await api('saveProspect', { id, patch });
      const say = await saveSay();
      if (png) await api('pasteLogo', { id, png });
      const r = await queue(id, p, say, { force: mode === 'names' || force, skip, pasted: !!png });
      // off the to-decide list, now and after a reload (the pool keeps listing it until it next rebuilds)
      item.status = 'approved'; note(id, 'kept');
      await api('markRejectDone', { ids: [id], tab: 'kept' }).catch(() => {});
      return r;
    },
    // Reject = gone for good: out of the pipeline (stage "gone") and off the to-decide list (the user, 2026-12-02)
    async reject({ id, p, item, mode, say }) {
      const was = { stage: p.stage, status: item.status, flagged: mode === 'names' && item.flagged };
      if (was.flagged) await api('saveFlaggedName', { id: item.id, status: 'rejected', say });
      // names from the pool that aren't on the Flagged list (other trades) are remembered here like logos
      if (!was.flagged) { await api('markRejectDone', { ids: [id], tab: mode }); note(id, mode); }
      item.status = 'rejected';
      if (p.stage !== 'gone') await api('saveProspect', { id, patch: { stage: 'gone' } });
      await api('removeBatch', { id }).catch(() => {});
      return was;
    },
    async unreject({ id, item, was }) {
      if (was.flagged) await api('saveFlaggedName', { id: item.id, status: 'pending', say: item.say || '' });
      if (!was.flagged) { await api('unmarkRejectDone', { id }); note(id, null); }
      await api('saveProspect', { id, patch: { stage: was.stage || 'review' } });
      item.status = was.status;
    },
    // out of every list for good, like a review reject (the user, 2026-12-21; it used to stay listed at stage "skip")
    async drop({ id }) {
      await api('saveProspect', { id, patch: { stage: 'gone' } });
      await Promise.all([api('markRejectDone', { ids: [id], tab: 'hand' }), api('removeBatch', { id })].map((x) => x.catch(() => {})));
      note(id, 'hand');
      return true;
    },
    async undrop({ id, p }) {
      await api('unmarkRejectDone', { id }); note(id, null);
      await api('saveProspect', { id, patch: { stage: p.stage || 'picked' } });
    },
    // Takes back an Approve or Make ad while it still waits in the Cauldron. After Abracadabra it is really being made, and this says so.
    async unqueue({ id, p, item, was }) {
      const { groups } = await api('listBatch');
      if (!groups.some((g) => g.items.some((i) => i.id === id))) throw new Error('It has left the Cauldron and is being made. Stop it under Cauldron.');
      await api('removeBatch', { id });
      if (!item) return;
      // saving a pronunciation note marks the name as kept, so the name goes back to undecided too
      if (was.noted) await api('saveFlaggedName', { id, status: 'pending', say: '' });
      await api('unmarkRejectDone', { id }); note(id, null);
      await api('saveProspect', { id, patch: { stage: was.stage || 'review' } });
      item.status = was.status;
    }
  };
}
