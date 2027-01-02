// node tools/sound/water.mjs -> public/assets/audio/water.bin (the waterfall close by and far off, its hiss, the brook, the river)
// Cut and levelled from CC0 recordings on freesound.org, kept as mono wav in assets-src/sounds/fall: 453231 aktivfilm and 352902 ProductionNow (a large fall, close by), 323820 soundguyOndrej (the deep roar), 698306 Nox Sound (what splashes), 826443 RealSquink (brook), 556807 klau78 (small river).
import path from 'node:path'; import { wav, pack } from './look.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..'), D = path.join(ROOT, 'assets-src/sounds/fall'), rec = {};
const lp = (x, f, sr) => { const w = 2 * Math.PI * f / sr, c = Math.cos(w), al = Math.sin(w) / 1.414, a0 = 1 + al, b = (1 - c) / 2; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; return x.map(v => { const y = (b * v + 2 * b * x1 + b * x2 + 2 * c * y1 - (1 - al) * y2) / a0; x2 = x1; x1 = v; y2 = y1; y1 = y; return y; }); };
const cut = (f, at, len, sr, floor, roof) => { const r = rec[f] ??= wav(path.join(D, f + '.wav')), s = lp(r.c[0], Math.min(roof, sr * .46), r.sr), n = len * sr | 0, o = new Float32Array(n); for (let i = 0; i < n; i++) { const p = (at + i / sr) * r.sr, k = Math.floor(p), u = p - k; o[i] = (s[k] ?? 0) * (1 - u) + (s[k + 1] ?? 0) * u; } const deep = lp(o, floor, sr); return o.map((v, i) => v - deep[i]); };
const rms = x => Math.sqrt(x.reduce((a, b) => a + b * b, 0) / x.length), soft = x => x.map(v => Math.abs(v) < .7 ? v : Math.sign(v) * (.7 + .28 * Math.tanh((Math.abs(v) - .7) / .28)));
/** joined end to start, so that nobody hears where it begins again */
const loop = (f, at, len, sr, v, floor, roof = 2e4) => { const X = 1.6, a = cut(f, at, len + X + .01, sr, floor, roof), n = len * sr | 0, m = X * sr | 0, o = a.slice(0, n); for (let i = 0; i < m; i++) { const k = i / m; o[i] = a[i] * Math.sqrt(k) + a[n + i] * Math.sqrt(1 - k); } const k = v / rms(o); return soft(o.map(s => s * k)); };
/** two places at once: a wide fall is never one sound */
const both = (a, b, k) => { const o = a.map((v, i) => v + b[i % b.length] * k), q = rms(a) / rms(o); return soft(o.map(v => v * q)); };
const SR = 32000, W = {}; W.fallNear = [both(loop('453231', 2, 17, SR, .17, 45), loop('352902', 1, 13.4, SR, .17, 70), .55)]; W.fallDeep = [loop('323820', 14, 19, SR, .2, 32, 900)]; W.fallHiss = [loop('698306', 6, 15, SR, .15, 900)]; W.brook = [loop('826443', 10, 21, SR, .15, 90)]; W.river = [loop('556807', 12, 16, SR, .15, 70)];
pack(path.join(ROOT, 'public/assets/audio/water.bin'), W, SR, Object.keys(W)); console.log(Object.entries(W).map(([k, c]) => `${k} ${(c[0].length / SR).toFixed(1)}s`).join(', '));
export { W, SR };
