// Support us: a cup of coffee for the people who made this. Where the money goes stands in public/support.json, which is the only thing to fill in.
import { esc } from './parts.js';
/** what may stand in the file, how it is called, and what a good one looks like: a mistyped address must never be shown to anybody */
const LINKS = [['paypal', 'PayPal', /^https:\/\/(www\.)?(paypal\.me|paypal\.com)\/\S+$/], ['buymeacoffee', 'Buy me a coffee', /^https:\/\/(www\.)?(buymeacoffee\.com|ko-fi\.com)\/\S+$/]];
const COINS = [['bitcoin', 'Bitcoin', /^(bc1[a-z0-9]{25,87}|[13][A-HJ-NP-Za-km-z1-9]{25,34})$/, 'bitcoin:'], ['ethereum', 'Ethereum', /^0x[0-9a-fA-F]{40}$/, 'ethereum:'], ['solana', 'Solana', /^[1-9A-HJ-NP-Za-km-z]{32,44}$/, 'solana:'], ['usdt_tron', 'USDT on Tron', /^T[1-9A-HJ-NP-Za-km-z]{33}$/, '']];
let file = null;
export const cup = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z"/><path d="M17 10.5h1.6a2.4 2.4 0 0 1 0 4.8H17"/><path d="M8 2.8c-.9 1 .9 2 0 3.2M12.6 2.8c-.9 1 .9 2 0 3.2"/></svg>';
const load = () => file ??= fetch('./support.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({}));
const good = (F, L) => L.filter(([k, l, ok]) => { const v = String(F[k] ?? '').trim(); if (v && !ok.test(v)) console.warn(`support.json: this does not look like ${l}, so it is not shown`); return v && ok.test(v); }).map(([k, l, , p]) => ({ k, l, v: F[k].trim(), p }));
/** a square a telephone can read */
async function square(text) { const { default: qr } = await import('qrcode-generator'), q = qr(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 2} ${y + 2}h1v1h-1z`; return `<svg viewBox="0 0 ${n + 4} ${n + 4}" role="img" aria-label="The same address as a square code"><path fill="#fff" d="M0 0h${n + 4}v${n + 4}H0z"/><path fill="#17110a" shape-rendering="crispEdges" d="${d}"/></svg>`; }
export async function supportPage(p, back) {
  const F = await load(), links = good(F, LINKS), coins = good(F, COINS);
  p.innerHTML = `<div class="sup"><h1>Support us</h1><p class="lead">Hollow Meridian is free, and it stays free. If you had a good day in the basin, you can buy the people who made it a coffee.</p>
    ${links.length ? `<div class="ways">${links.map(l => `<a class="main" href="${esc(l.v)}" target="_blank" rel="noopener noreferrer">${l.l}</a>`).join('')}</div>` : ''}
    ${coins.length ? `<div class="coins"><div role="tablist" aria-label="Cryptocurrency">${coins.map((c, i) => `<button role="tab" data-c="${i}">${c.l}</button>`).join('')}</div><div class="purse2"><div class="code"></div><div><span>Send only <b></b> to this address</span><code></code><button class="btn copy">Copy the address</button></div></div></div>` : ''}
    ${links.length || coins.length ? '' : '<p class="lead">The jar is not on the counter yet. Do come back.</p>'}
    <div class="go"><button class="link back">Back</button></div></div>`;
  p.querySelector('.back').onclick = back; const q = s => p.querySelector(s);
  const pick = async i => { const c = coins[i]; p.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-selected', +b.dataset.c === i)); q('.purse2 b').textContent = c.l; q('.purse2 code').textContent = c.v; const b = q('.copy'); b.textContent = 'Copy the address'; b.onclick = async () => { try { await navigator.clipboard.writeText(c.v); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren(q('.purse2 code')); b.textContent = 'Press Ctrl+C now'; } }; q('.code').innerHTML = await square(c.p + c.v); };
  p.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => pick(+b.dataset.c); }); if (coins.length) pick(0);
}
