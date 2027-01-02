// Pieces shared by the overlay and the menus.
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** a sight glass: brass ends, a tube, the level (b) and what was just lost (u) */
export const gauge = (cls = '') => `<span class="gauge ${cls}"><i><u></u><b></b></i></span>`;
export const level = (el, v) => { const t = `translateX(${((Math.min(1, Math.max(0, v)) - 1) * 100).toFixed(1)}%)`; if (el._t !== t) { el._t = t; el.style.transform = t; } };
