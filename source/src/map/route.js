// The way from here to there: along the roads where there are any, over passable ground where there are none, never through a cliff or the lake.
import { field, heightAt } from '../world/heightfield.js'; import { LAKE } from '../world/layout.js';
export const ROAD = { main: 'Main street', east: 'the East road', west: 'the West road', ranch: 'the Ranch road', mine: 'the Mine road', chapel: 'the Chapel road' };
const C = 32, W = 256, HALF = 4096, CELLS = W * W, OFF = 2.1, S2 = Math.SQRT2;
const D8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, S2], [1, -1, S2], [-1, 1, S2], [-1, -1, S2]];
let net = null;
const mid = i => (i + .5) * C - HALF, cellOf = (x, z) => { const i = Math.min(W - 1, Math.max(0, (x + HALF) / C | 0)), j = Math.min(W - 1, Math.max(0, (z + HALF) / C | 0)); return j * W + i; };
const wetLake = (x, z) => ((x - LAKE.x) / LAKE.rx) ** 2 + ((z - LAKE.z) / LAKE.rz) ** 2 < 1.1 && heightAt(x, z) < LAKE.y - .3;
/** how hard a straight piece of open country is: metres times what steepness and water make of them */
function toil(ax, az, bx, bz) { const l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 8)); let h = heightAt(ax, az), c = 0; for (let k = 1; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, y = heightAt(x, z), s = Math.abs(y - h) / (l / n || 1); h = y; c += (l / n) * (1 + (s / .3) ** 2 + (s > .75 ? 40 : 0) + (net.wet[cellOf(x, z)] && net.river(x, z) ? 14 : 0) + (wetLake(x, z) ? 60 : 0)); } return c * OFF; }
/** the net: squares of open country and, on top of them, points along the roads */
export function* build() {
  if (net) return net; const L = field.layout, X = [], Z = [], R = [], next = []; const wet = new Uint8Array(CELLS), own = new Map();
  const seg = L.river, near = (x, z) => { let b = 1e9; for (let i = 0; i < seg.length; i += 3) { const d = (seg[i][0] - x) ** 2 + (seg[i][1] - z) ** 2; if (d < b) b = d; } return b; };
  for (const p of seg) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) wet[cellOf(p[0] + a * 20, p[1] + b * 20)] = 1;
  net = { X, Z, R, next, wet, own, river: (x, z) => near(x, z) < 14 * 14, cost: null };
  for (const name in L.roads) { const P = L.roads[name]; let last = -1, d = 0; P.forEach((p, i) => { if (i) d += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); if (i && i < P.length - 1 && d < 16) return; const n = X.length; X.push(p[0]); Z.push(p[1]); R.push(name); next.push([]); if (last >= 0) { next[last].push([n, d]); next[n].push([last, d]); } last = n; d = 0; const c = cellOf(p[0], p[1]); own.has(c) ? own.get(c).push(n) : own.set(c, [n]); }); }
  /* where one road leaves another */ for (let a = 0; a < X.length; a++) for (let b = a + 1; b < X.length; b++) if (R[a] !== R[b]) { const d = Math.hypot(X[a] - X[b], Z[a] - Z[b]); if (d < 13) { next[a].push([b, d]); next[b].push([a, d]); } }
  yield; const cost = net.cost = new Float32Array(CELLS * 8); for (let j = 0; j < W; j++) { for (let i = 0; i < W; i++) for (let k = 0; k < 8; k++) { const [di, dj, l] = D8[k], a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= W || b >= W) { cost[(j * W + i) * 8 + k] = 1e6; continue; } const x = mid(i), z = mid(j), h0 = heightAt(x, z), h1 = heightAt(x + di * C / 2, z + dj * C / 2), h2 = heightAt(mid(a), mid(b)), s = Math.max(Math.abs(h1 - h0), Math.abs(h2 - h1)) / (l * C / 2); let c = l * C * OFF * (1 + (s / .3) ** 2 + (s > .75 ? 40 : 0)); if (wet[b * W + a]) c += 260; if (wetLake(mid(a), mid(b))) c += 4e3; cost[(j * W + i) * 8 + k] = c; } if (j % 8 === 7) yield; }
  return net; }
/** A* over both; yields now and then, so that nobody has to wait for it in the middle of a picture. Returns [[x, z, road|null], …] */
export function* find(ax, az, bx, bz) {
  if (!net?.cost) yield* build(); const N = net, n0 = CELLS, T = CELLS + N.X.length + 2, S = T - 2, E = T - 1, px = n => n === S ? ax : n === E ? bx : n < n0 ? mid(n % W) : N.X[n - n0], pz = n => n === S ? az : n === E ? bz : n < n0 ? mid(n / W | 0) : N.Z[n - n0];
  if (Math.hypot(ax - bx, az - bz) < 22) return [[ax, az, null], [bx, bz, null]];
  const g = new Float32Array(T).fill(Infinity), from = new Int32Array(T).fill(-1), shut = new Uint8Array(T), heap = [], f = [];
  const push = (n, v) => { let i = heap.length; heap.push(n); f.push(v); while (i) { const p = (i - 1) >> 1; if (f[p] <= v) break; heap[i] = heap[p]; f[i] = f[p]; i = p; } heap[i] = n; f[i] = v; };
  const pop = () => { const top = heap[0], n = heap.pop(), v = f.pop(), m = heap.length; if (m) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= m) break; if (c + 1 < m && f[c + 1] < f[c]) c++; if (f[c] >= v) break; heap[i] = heap[c]; f[i] = f[c]; i = c; } heap[i] = n; f[i] = v; } return top; };
  const at = (n, c, p) => { if (shut[n] || c >= g[n]) return; g[n] = c; from[n] = p; push(n, c + Math.hypot(px(n) - bx, pz(n) - bz)); };
  /* the two ends reach every road point near them and their own square */ const ends = (x, z, reach) => { const o = [[cellOf(x, z), 0]]; for (let i = 0; i < N.X.length; i++) if (Math.hypot(N.X[i] - x, N.Z[i] - z) < reach) o.push([n0 + i, 0]); return o.map(([n]) => [n, toil(x, z, px(n), pz(n))]); };
  g[S] = 0; shut[S] = 1; for (const [n, c] of ends(ax, az, 90)) at(n, c, S); const goal = new Map(ends(bx, bz, 90)); let k = 0;
  if (Math.hypot(ax - bx, az - bz) < 260) at(E, toil(ax, az, bx, bz), S);
  while (heap.length) { const n = pop(); if (shut[n]) continue; shut[n] = 1; if (n === E) break; if (++k % 900 === 0) yield; const c0 = g[n]; if (goal.has(n)) at(E, c0 + goal.get(n), n);
    if (n >= n0) { const r = n - n0; for (const [m, d] of N.next[r]) at(n0 + m, c0 + d, n); const c = cellOf(N.X[r], N.Z[r]); at(c, c0 + 12 + toil(N.X[r], N.Z[r], mid(c % W), mid(c / W | 0)), n); }
    else { const i = n % W, j = n / W | 0; for (let q = 0; q < 8; q++) { const a = i + D8[q][0], b = j + D8[q][1]; if (a >= 0 && b >= 0 && a < W && b < W) at(b * W + a, c0 + N.cost[n * 8 + q], n); } const o = N.own.get(n); if (o) for (const r of o) at(n0 + r, c0 + toil(mid(i), mid(j), N.X[r], N.Z[r]), n); } }
  if (from[E] < 0) return [[ax, az, null], [bx, bz, null]]; const P = []; for (let n = E; n >= 0; n = from[n]) P.push([px(n), pz(n), n >= n0 && n < S ? N.R[n - n0] : null]); P.reverse(); yield; return tidy(P); }
/** open country is walked straight, not from square to square */
function tidy(P) { const out = [P[0]]; let i = 0; while (i < P.length - 1) { if (P[i][2] && P[i + 1][2]) { out.push(P[++i]); continue; } let e = i + 1; while (e < P.length - 1 && !P[e][2]) e++; /* i … e is one stretch without a road */ let a = i; while (a < e) { let b = e; for (; b > a + 1; b--) { let c = 0; for (let k = a; k < b; k++) c += toil(P[k][0], P[k][1], P[k + 1][0], P[k + 1][1]); if (toil(P[a][0], P[a][1], P[b][0], P[b][1]) <= c * 1.02) break; } out.push(P[b]); a = b; } i = e; }
  /* and its corners are walked round */ for (let k = 0; k < 2; k++) for (let j = out.length - 2; j > 0; j--) { const a = out[j - 1], p = out[j], b = out[j + 1]; if (p[2]) continue; const u = Math.hypot(a[0] - p[0], a[1] - p[1]), w = Math.hypot(b[0] - p[0], b[1] - p[1]); if (u < 24 || w < 24) continue; out.splice(j, 1, [p[0] + (a[0] - p[0]) * .25, p[1] + (a[1] - p[1]) * .25, null], [p[0] + (b[0] - p[0]) * .25, p[1] + (b[1] - p[1]) * .25, null]); }
  return out; }
/** the places on the way where somebody has to be told something: { d: metres from the start, side, text, road } */
export function turns(P) { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = [], at = d => { let i = 1; while (i < P.length - 1 && L[i] < d) i++; const u = Math.max(0, Math.min(1, (d - L[i - 1]) / (L[i] - L[i - 1] || 1))); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u]; };
  for (let i = 1; i < P.length - 1; i++) { const a = P[i][2] ?? null, b = P[i + 1][2] ?? null; if (a === b) continue; const d = L[i], p = at(d), q = at(Math.max(0, d - 22)), r = at(Math.min(L.at(-1), d + 22)); let w = Math.atan2(r[0] - p[0], r[1] - p[1]) - Math.atan2(p[0] - q[0], p[1] - q[1]); w = Math.atan2(Math.sin(w), Math.cos(w)); const side = Math.abs(w) < .45 ? 0 : Math.abs(w) > 2.6 ? 2 : w > 0 ? -1 : 1, to = ROAD[b]; const text = b ? side === -1 ? `Left onto ${to}` : side === 1 ? `Right onto ${to}` : side === 2 ? `Turn back onto ${to}` : `Straight on, ${to}` : side === -1 ? 'Leave the road, left' : side === 1 ? 'Leave the road, right' : 'Leave the road'; if (T.length && d - T.at(-1).d < 30) T.pop(); T.push({ d, side, text, road: b }); }
  return { L, T, total: L.at(-1) }; }
