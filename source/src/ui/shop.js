// Kolar's catalogue: every gun on one leaf, the one you are looking at on the other, and the cartridges underneath.
import { GUNS, ORDER, BOXES } from '../actors/guns.js'; import { bus } from '../core/bus.js'; import { esc } from './parts.js'; import { key } from '../core/keys.js';
const clamp = v => Math.max(.04, Math.min(1, v)), ACT = { gate: .62, top: .74, twin: .52, lever: .54, block: .17 };
/** what a gun is good at, told from how it really shoots: nothing here is made up for the page */
export const merits = D => [['Stopping power', 1 - Math.exp(-1.1 * D.dmg * (D.shot ?? 1))], ['Quickness', ACT[D.act] * (D.pace ?? 1)], ['Steadiness', 1 - D.kick / 2.4], ['Reach', (-Math.log10(D.near) - 1.2) / 2.3]].map(([t, v]) => [t, clamp(v)]);
export const picture = id => `./assets/guns/${id}_p.webp`;
let at = 'cap';
export function shop(g, host, n) {
  const P = g.player, own = k => P.guns.includes(k); if (own(at)) at = ORDER.find(k => !own(k)) ?? at;
  host.innerHTML = `<div class="trade"><header><h1>A. Kolar, Gunsmith</h1><p>Catalogue, and the only copy</p><strong class="purse"></strong></header><div class="wall" role="listbox" aria-label="Guns">${ORDER.map(k => `<button role="option" data-k="${k}"><img src="${picture(k)}" alt=""><b>${esc(GUNS[k].name)}</b><em></em></button>`).join('')}</div>
    <section class="lot"><img alt=""><h2></h2><p></p><dl></dl><button class="buy"></button></section>
    <div class="boxes">${Object.entries(BOXES).map(([k, [t, c, d]]) => `<button data-b="${k}"><b>${t}</b><span>${c} to the box</span><em>$${d}</em><small></small></button>`).join('')}</div>
    <footer><kbd>${key('KeyE')}</kbd>Leave the counter</footer></div>`;
  const q = s => host.querySelector(s), all = s => [...host.querySelectorAll(s)], say = k => { n?.speech || n?.say(LINES[k][LINES.i++ % LINES[k].length]); };
  const draw = () => { const D = GUNS[at], mine = own(at); q('.purse').textContent = `$${g.money}`; all('[data-k]').forEach(b => { const k = b.dataset.k; b.setAttribute('aria-selected', k === at); b.classList.toggle('mine', own(k)); b.querySelector('em').textContent = own(k) ? 'Yours' : `$${GUNS[k].price}`; });
    q('.lot img').src = picture(at); q('.lot h2').textContent = D.name; q('.lot p').textContent = D.text; q('.lot dl').innerHTML = merits(D).map(([t, v]) => `<div><dt>${t}</dt><dd><i style="transform:scaleX(${v.toFixed(2)})"></i></dd></div>`).join('') + `<div><dt>Holds</dt><dd class="n">${D.n} ${D.n > 1 ? (D.ammo === 'shell' ? 'shells' : 'rounds') : 'round'}, ${{ pistol: 'revolver', rifle: 'rifle', shell: 'shotgun' }[D.ammo]}</dd></div>`;
    const b = q('.buy'); b.disabled = !mine && g.money < D.price || mine && P.iron === at; b.textContent = mine ? P.iron === at ? 'You are carrying it' : 'Carry this one' : g.money < D.price ? `$${D.price}. You are $${D.price - g.money} short` : `Buy it for $${D.price}`; all('[data-b]').forEach(b => { const k = b.dataset.b; b.disabled = g.money < BOXES[k][2]; b.querySelector('small').textContent = `You have ${P.bag[k]}`; }); };
  const buy = () => { const D = GUNS[at]; if (own(at)) { if (P.iron === at) return; P.lay(at); bus.emit('holster', { p: P.pos, out: false }); } else { if (g.money < D.price) { say('short'); return; } g.pay(-D.price); P.own(at); P.lay(at); bus.emit('coin', P.pos); say('sold'); } draw(); };
  const box = k => { if (g.money < BOXES[k][2]) { say('short'); return; } g.pay(-BOXES[k][2]); P.bag[k] += BOXES[k][1]; bus.emit('coin', P.pos); say('box'); draw(); };
  const pick = k => { if (k !== at) { at = k; bus.emit('ui', 'click'); draw(); } }; all('[data-k]').forEach(b => { b.onclick = () => pick(b.dataset.k); b.ondblclick = buy; }); all('[data-b]').forEach(b => { b.onclick = () => box(b.dataset.b); }); q('.buy').onclick = buy; draw();
  return I => { const i = ORDER.indexOf(at), go = d => pick(ORDER[(i + d + ORDER.length) % ORDER.length]); if (I.press('ArrowRight', 'KeyD')) go(1); if (I.press('ArrowLeft', 'KeyA')) go(-1); if (I.press('ArrowDown', 'KeyS')) go(2); if (I.press('ArrowUp', 'KeyW')) go(-2); if (I.press('Enter')) buy(); };
}
/** what the gunsmith says over the counter */
export const LINES = { i: 0, sold: ['It is yours now. So is whatever it does.', 'Keep it dry, keep it clean, and keep it pointed at somebody else\'s problem.', 'Good choice. I say that to everybody, but I do not always mean it.'], box: ['Count them later. Everybody does.', 'If you need more than that, you need a better plan.'], short: ['The price is on the card. The card does not bargain either.'] };
