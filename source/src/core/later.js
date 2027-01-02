// What makes the picture finer but is not needed to begin: fetched when the game stands, a little at a time, the nearest to the eye first.
const Q = []; let open = false, busy = 0, AT_ONCE = 6; /* fewer as soon as somebody plays */
const next = async () => { if (!open || busy >= AT_ONCE || !Q.length) return; let k = 0, best = Infinity; for (let i = 0; i < Q.length; i++) { const r = Q[i].rank + (Q[i].seen() ? 0 : 100); if (r < best) { best = r; k = i; } } const [{ job }] = Q.splice(k, 1); busy++; try { await job(); } catch (e) { console.warn('later', e); } busy--; setTimeout(next, 16); };
/** rank: the lower, the sooner; seen: whether it is in use already, for that goes before the rest */
export const later = (rank, job, seen = () => true) => { Q.push({ rank, job, seen }); next(); }, begin = () => { open = true; for (let i = 0; i < AT_ONCE; i++) next(); }, left = () => Q.length + busy, atOnce = n => { AT_ONCE = n; for (let i = busy; i < n; i++) next(); };
