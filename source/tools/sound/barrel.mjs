// node tools/sound/barrel.mjs -> public/assets/audio/barrel.bin : barrels that fall, knock and roll.
// Cut and levelled from CC0 recordings on freesound.org: 675975 and 675976 by craigsmith, 520146 by cwmcnutt, 810894 by Vrymaa (kept as mono wav in assets-src/sounds/barrel).
import path from 'node:path'; import { wav, pack } from './look.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..'), D = path.join(ROOT, 'assets-src/sounds/barrel'), IN = 48000, SR = 32000, out = {}, rec = {};
const lp = (x, f, sr) => { const w = 2 * Math.PI * f / sr, c = Math.cos(w), al = Math.sin(w) / 1.414, a0 = 1 + al, b = (1 - c) / 2; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; return x.map(v => { const y = (b * v + 2 * b * x1 + b * x2 + 2 * c * y1 - (1 - al) * y2) / a0; x2 = x1; x1 = v; y2 = y1; y1 = y; return y; }); };
/** a piece of a recording at 32 kHz without the rumble no speaker plays, and with the wood brought forward */
const cut = (f, at, len, wood = .8) => { const s = rec[f] ??= lp(wav(path.join(D, f + '.wav')).c[0], 14000, IN), n = len * SR | 0, o = new Float32Array(n); for (let i = 0; i < n; i++) { const p = (at + i / SR) * IN, k = Math.floor(p), u = p - k; o[i] = (s[k] ?? 0) * (1 - u) + (s[k + 1] ?? 0) * u; } const deep = lp(o, 75, SR), body = lp(o, 420, SR); return o.map((v, i) => v - deep[i] + wood * (v - body[i])); };
/** the first sample of a blow */
const start = (f, at) => { const s = wav(path.join(D, f + '.wav')).c[0]; let i = (at - .05) * IN | 0, m = 0; for (let k = i; k < i + IN * .15; k++) m = Math.max(m, Math.abs(s[k])); while (Math.abs(s[i]) < m * .08) i++; return i / IN - .003; };
const level = (x, v = .95) => { const m = x.reduce((a, b) => Math.max(a, Math.abs(b)), 0); return x.map(s => s * v / m); }, fade = (x, from) => x.map((v, i) => i < from * x.length ? v : v * Math.cos((i / x.length - from) / (1 - from) * Math.PI / 2) ** 2);
[1.36, 7, 18.58, 30.98].forEach((t, i) => { out['caskDrop' + i] = [level(fade(cut('675975', start('675975', t), .7), .4))]; });
[['520146', 5.36], ['520146', 6.04], ['520146', 8.34], ['675976', .06]].forEach(([f, t], i) => { out['caskTap' + i] = [level(fade(cut(f, start(f, t), .34, .2), .3), .8)]; });
{ /* rolling, joined end to start */ const X = .35, L = 3.4, a = cut('810894', 2.1, L + X, 1.4), n = L * SR | 0, m = X * SR | 0, o = a.slice(0, n); for (let i = 0; i < m; i++) { const k = i / m; o[i] = a[i] * Math.sqrt(k) + a[n + i] * Math.sqrt(1 - k); } out.caskRoll = [level(o, .8)]; }
pack(path.join(ROOT, 'public/assets/audio/barrel.bin'), out, SR, ['caskRoll']); console.log(Object.entries(out).map(([k, c]) => `${k} ${(c[0].length / SR).toFixed(2)}s`).join(', '));
