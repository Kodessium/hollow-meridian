// Walkability of the settlement: 1 m cells, each with the spot in it where a person fits best, and only the steps between cells
// that no wall cuts. A* on top, then the corners are cut wherever a body has room to walk straight.
const R = .27, N4 = [[1, 0], [0, 1], [1, 1], [-1, 1]];
/** how many metres closer to a danger the straight way from p to x, z leads than one is now: nobody runs past the one who shoots */
export const past = (from, p, x, z) => { const u = x - p.x, w = z - p.z, a = from.x - p.x, b = from.z - p.z, t = Math.max(0, Math.min(1, (a * u + b * w) / (u * u + w * w || 1))); return Math.max(0, Math.hypot(a, b) - Math.hypot(a - u * t, b - w * t) - 1); };
export class Nav {
  /** y(x, z): about how high the ground lies. o, for places other than the settlement: from, a spot from which all of it can be reached; in(x, z), where it is cut out of its oblong; flat, how far a floor may be from y; cost(x, z), what makes a cell unwelcome; at { x, z, c, s }, the frame of a place that lies askance: then x0, z0, in and cost are in it, so that the cells run along its walls; size: of a cell, half a metre for rooms with doors. w, h: how many cells. The caller runs make() to the end, a little at a time: it pauses every few cells, for a whole row of a wide town takes 9 ms */
  constructor(phys, x0, z0, w, h, y, o) {
    Object.assign(this, { phys, x0, z0, w, h, y, o }); const n = w * h;
    this.ok = new Uint8Array(n); this.open = new Uint8Array(n); this.free = new Uint8Array(n); this.cost = new Float32Array(n); /* no floor: 1 a field, what lies outside; 2 it goes down there, or up: water beside a jetty, the edge of a quay */ this.hole = new Uint8Array(n); this.gy = new Float32Array(n); this.px = new Float32Array(n); this.pz = new Float32Array(n);
    this.g = new Float32Array(n); this.from = new Int32Array(n); this.st = new Int32Array(n); this.id = 0; this.d = o?.size ?? 1; this.at = o?.at ?? { x: 0, z: 0, c: 1, s: 0 };
  }
  *make() {
    const { w, h, x0, z0, o } = this;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { this.bake(i, j); if (i % 8 === 7) yield; }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { this.link(i, j); if (i % 8 === 7) yield; }
    this.keep(); yield;
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const k = j * w + i; if (i % 16 === 15) yield; if (!this.ok[k]) continue; let b = 0;
      for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) if (!this.ok[k + a * w + c]) b++;
      this.cost[k] = 1 + b * .35 + (this.free[k] ? 0 : .3) + (this.seated(this.px[k], this.pz[k], this.gy[k]) ? 1.6 : 0) + (o ? o.cost?.(x0 + (i + .5) * this.d, z0 + (j + .5) * this.d) ?? 0 : Math.abs(z0 + j) < 6.5 && Math.abs(x0 + i) < 160 ? 1.1 : 0);
    }
  }
  /** what stands in the way of somebody on ground g */
  walls(x, z, r, g) { const L = []; for (const b of this.phys.near(x, z, r)) if (b.y1 > g + .55 && b.y0 < g + 1.75 && !b.loose?.K.seat) L.push(b); return L; }
  /** a stool or a chair stands there: it can be pushed aside, but whoever has room walks round it */
  seated(x, z, g) { for (const b of this.phys.near(x, z, .45)) if (b.loose?.K.seat && b.y0 < g + 1 && b.y1 > g + .2) return true; return false; }
  /** distance from a point to the nearest of them */
  gap(L, x, z) { let m = 81; for (const b of L) { const dx = x - b.x, dz = z - b.z, a = Math.max(0, Math.abs(dx * b.c - dz * b.s) - b.hx), c = Math.max(0, Math.abs(dx * b.s + dz * b.c) - b.hz), d = a * a + c * c; if (d < m) m = d; } return Math.sqrt(m); }
  /** whether something stands nearer than r */ tight(L, x, z, r) { for (let i = 0; i < L.length; i++) { const b = L[i], dx = x - b.x, dz = z - b.z, a = Math.abs(dx * b.c - dz * b.s) - b.hx; if (a >= r) continue; const c = Math.abs(dx * b.s + dz * b.c) - b.hz; if (c >= r) continue; const p = a > 0 ? a : 0, q = c > 0 ? c : 0; if (p * p + q * q < r * r) return true; } return false; }
  bake(i, j) {
    const k = j * this.w + i, F = this.at, D = this.d, u = this.x0 + (i + .5) * D, v = this.z0 + (j + .5) * D, x = F.x + F.c * u + F.s * v, z = F.z - F.s * u + F.c * v, y = this.y(x, z) + .25; if (this.o?.in && !this.o.in(u, v)) { this.px[k] = x; this.pz[k] = z; this.gy[k] = y - .25; this.hole[k] = this.o.flat && Math.abs(this.phys.base(x, z, y) + .25 - y) > this.o.flat ? 2 : 1; return; } const g = this.phys.ground(x, z, y, .75, .12); if (this.o?.flat && Math.abs(g + .25 - y) > this.o.flat) { if (g > y && this.aisle(k, x, z, y)) return; this.px[k] = x; this.pz[k] = z; this.gy[k] = g; this.hole[k] = 2; return; } const L = this.walls(x, z, 1.1, g);
    this.px[k] = x; this.pz[k] = z; this.gy[k] = g; let d = this.gap(L, x, z); this.free[k] = d > .72 + R ? 1 : 0;
    if (d < .42) for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) { const X = x + (F.c * a + F.s * c) * .32 * D, Z = z + (F.c * c - F.s * a) * .32 * D, e = this.gap(L, X, Z); if (e > d + .03) { d = e; this.px[k] = X; this.pz[k] = Z; } }
    if (d >= R) { this.ok[k] = 1; if (this.px[k] !== x || this.pz[k] !== z) this.gy[k] = this.phys.ground(this.px[k], this.pz[k], y, .75, .12); } else if (this.o?.flat && d > R - .08) this.aisle(k, x, z, y);
  }
  /** a bed or a chest fills the middle of a cell, or a wall, but there may be room beside it: the spot in it where a body fits best */
  aisle(k, x, z, y) {
    const { phys, at: F, d: D } = this, f = this.o.flat, low = phys.base(x, z, y); if (Math.abs(low + .25 - y) > f) return false; const L = this.walls(x, z, 1.3, y - .25); let best = R, X = 0, Z = 0, G = 0;
    const look = (a, c) => { if (Math.abs(a) > .47 || Math.abs(c) > .47) return; const u = x + (F.c * a + F.s * c) * D, v = z + (F.c * c - F.s * a) * D, e = this.gap(L, u, v); if (e < best) return; const g = phys.ground(u, v, y, .75, .12); if (Math.abs(g + .25 - y) > f) return; best = e; X = u; Z = v; G = g; };
    for (let a = -3; a <= 3; a++) for (let c = -3; c <= 3; c++) look(a * .15, c * .15); if (!X) for (let a = -6; a <= 6; a++) for (let c = -6; c <= 6; c++) look(a * .07, c * .07); if (!X) return false;
    this.ok[k] = 1; this.px[k] = X; this.pz[k] = Z; this.gy[k] = G; return true;
  }
  link(i, j) {
    const { w, h, ok, free, gy, px, pz } = this, k = j * w + i; if (!ok[k]) return; let L = null;
    for (let e = 0; e < 4; e++) { const u = i + N4[e][0], v = j + N4[e][1]; if (u < 0 || u >= w || v >= h) continue; const q = v * w + u; if (!ok[q] || e > 1 && (this.hole[j * w + u] > 1 || this.hole[v * w + i] > 1)) continue; const up = Math.abs(gy[q] - gy[k]); if (up > (this.o ? this.o.step ?? .3 : .55) && (up > 1.5 || !this.climb(k, q))) continue; /* a sofa is no stair */ if (!(free[k] && (free[q] || (px[q] - px[k]) ** 2 + (pz[q] - pz[k]) ** 2 < (.46 + R) ** 2 /* so near that nothing can stand between */))) { L ??= this.walls(px[k], pz[k], 2.4, gy[k]); if (!this.line(L, px[k], pz[k], px[q], pz[q], R - .02)) continue; } this.open[k] |= 1 << e; }
  }
  /** stairs: the ground rises from one cell to the next a step at a time */
  climb(k, q) { const { px, pz, gy } = this; if (gy[k] > gy[q]) [k, q] = [q, k]; let y = gy[k]; const n = Math.ceil(Math.hypot(px[q] - px[k], pz[q] - pz[k]) / .1); for (let i = 1; i <= n; i++) y = this.phys.ground(px[k] + (px[q] - px[k]) * i / n, pz[k] + (pz[q] - pz[k]) * i / n, y + .05, this.o ? .3 : .4, .12); return Math.abs(y - gy[q]) < (this.o ? .1 : .2); }
  /** only what can be walked to from the middle of the settlement counts: not the top of a bed or a shed */
  keep() { const { w, open, ok } = this, S = new Uint8Array(ok.length), q = [this.snap(...this.o?.from ?? [0, 0])], D = [[1, 1], [w, 2], [w + 1, 4], [w - 1, 8]]; S[q[0]] = 1; while (q.length) { const k = q.pop(); for (const [o, b] of D) { if (open[k] & b && !S[k + o]) { S[k + o] = 1; q.push(k + o); } if (k >= o && open[k - o] & b && !S[k - o]) { S[k - o] = 1; q.push(k - o); } } } for (let k = 0; k < ok.length; k++) if (!S[k]) ok[k] = 0; }
  line(L, x0, z0, x1, z1, r) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .15)); for (let i = 0; i <= n; i++) if (this.tight(L, x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, r)) return false; return true; }
  cell(x, z) { const F = this.at; x -= F.x; z -= F.z; const i = Math.floor((F.c * x - F.s * z - this.x0) / this.d), j = Math.floor((F.s * x + F.c * z - this.z0) / this.d); return i < 0 || j < 0 || i >= this.w || j >= this.h ? -1 : j * this.w + i; }
  beside(k, i, j) { i += k % this.w; j += k / this.w | 0; return i < 0 || j < 0 || i >= this.w || j >= this.h ? -1 : j * this.w + i; }
  inside(x, z) { return this.cell(x, z) >= 0; }
  /** the nearest spot on the grid that can be reached from here without going through a wall; failing that, the nearest */
  snap(x, z) {
    const k = this.cell(x, z); if (k < 0) return -1; const L = this.walls(x, z, 3.6, this.gy[k]).filter(b => Math.max(b.hx, b.hz) > .7 && b.y1 - this.gy[k] > 1.3), C = [];
    const W = 3 / this.d; for (let a = -W; a <= W; a++) for (let c = -W; c <= W; c++) { const q = this.beside(k, c, a); if (q >= 0 && this.ok[q]) C.push([Math.hypot(this.px[q] - x, this.pz[q] - z), q]); }
    C.sort((a, b) => a[0] - b[0]); for (const [, q] of C) if (this.line(L, x, z, this.px[q], this.pz[q], .04)) return q;
    if (C.length) return C[0][1]; for (let r = 4; r < 7; r++) for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) { const q = this.beside(k, c, a); if (q >= 0 && this.ok[q]) return q; } return -1;
  }
  path(x0, z0, x1, z1) {
    const a = this.snap(x0, z0), b = this.snap(x1, z1); if (a < 0 || b < 0) return null;
    const { w, g, from, st, ok, open, cost, px, pz } = this, id = ++this.id, bi = b % w, bj = b / w | 0, D = [[1, 1], [w, 2], [w + 1, 4], [w - 1, 8]];
    const H = k => { const dx = Math.abs(k % w - bi), dz = Math.abs((k / w | 0) - bj); return Math.max(dx, dz) + .414 * Math.min(dx, dz); };
    /* a heap in flat arrays: a walk across the whole town takes about a millisecond to find */
    const F = this.hf ??= new Float32Array(1 << 19), N = this.hn ??= new Int32Array(1 << 19); let m = 0;
    const push = (k, f) => { if (m >= F.length) return; let i = m++; while (i) { const p = i - 1 >> 1; if (F[p] <= f) break; F[i] = F[p]; N[i] = N[p]; i = p; } F[i] = f; N[i] = k; };
    const pop = () => { const t = N[0], f = F[--m], k = N[m]; let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= m) break; if (c + 1 < m && F[c + 1] < F[c]) c++; if (f <= F[c]) break; F[i] = F[c]; N[i] = N[c]; i = c; } F[i] = f; N[i] = k; return t; };
    this.used = (this.used ?? 0) + 1; g[a] = 0; st[a] = id; from[a] = -1; push(a, H(a)); let n = 0, found = a === b; const done = this.done ??= new Int32Array(ok.length);
    const reach = (k, q, l) => { if (done[q] === id) return; const e = Math.fround(g[k] + l * cost[q]); if (st[q] !== id || e < g[q]) { st[q] = id; g[q] = e; from[q] = k; push(q, e + H(q) * 1.12); } };
    while (m && n++ < 200000) { const k = pop(); if (k === b) { found = true; break; } if (done[k] === id) continue; done[k] = id; for (let c = 0; c < 4; c++) { const o = D[c][0], bit = D[c][1], l = bit > 2 ? 1.414 : 1; if (open[k] & bit) reach(k, k + o, l); if (k >= o && open[k - o] & bit) reach(k, k - o, l); } }
    if (!found) return null;
    const P = []; for (let k = b; k >= 0; k = from[k]) P.push(k); P.reverse(); /* the third number: an edge is near, this corner is not to be cut */ const out = [[px[P[0]], pz[P[0]], this.edge(P[0])]]; let s = 0;
    while (s < P.length - 1) { let e = Math.min(P.length - 1, s + 26); while (e > s + 1 && !this.clear(P[s], P[e])) e = e - s > 8 ? e - 3 : e - 1; e = Math.max(e, s + 1); out.push([px[P[e]], pz[P[e]], this.edge(P[e])]); s = e; }
    if (this.cell(x1, z1) === b || Math.hypot(x1 - px[b], z1 - pz[b]) < 1.3) out.push([x1, z1]); return out;
  }
  /** it goes down right beside it */
  edge(k) { for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) { const q = this.beside(k, c, a); if (q >= 0 && this.hole[q] > 1) return 1; } return 0; }
  /** can a body walk straight from one cell to the other, with a floor under every step */
  clear(a, b) {
    const { px, pz, gy, free, cost } = this, x = px[a], z = pz[a], ex = px[b], ez = pz[b], n = Math.max(1, Math.ceil(Math.hypot(ex - x, ez - z) / .4)); let y = gy[a], c = 0, K = -1, L = null; if (this.o) { /* with both feet */ const l = Math.hypot(ex - x, ez - z) || 1, sx = (ez - z) / l * .25, sz = (x - ex) / l * .25, m = Math.ceil(l / .2); for (let i = 0; i <= m; i++) { const u = i / m, X = x + (ex - x) * u, Z = z + (ez - z) * u; if (this.hole[this.cell(X + sx, Z + sz)] > 1 || this.hole[this.cell(X - sx, Z - sz)] > 1) return false; } }
    for (let i = 0; i <= n; i++) { const u = i / n, X = x + (ex - x) * u, Z = z + (ez - z) * u, q = this.cell(X, Z); if (q < 0 || this.hole[q] || Math.abs(gy[q] - y) > (this.o ? .3 : .55)) return false; y = gy[q]; if (!free[q]) { if (q !== K) { L = this.walls(px[q], pz[q], 1.5, y); K = q; } if (this.gap(L, X, Z) < R) return false; } c = Math.max(c, cost[q]); }
    return c < 3.3;
  }
}
