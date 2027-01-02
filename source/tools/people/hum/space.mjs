/** Room for the clothes. A body that touches itself, as heavy arms and thighs do, pinches the cloth there, and the garment bunches and trembles however well it is cut. So the two sides give way before anything is put on:
 *  the least of three energies, as in "Making Space for Cloth Simulations Using Energy Minimization" (D. Minor, Digital Domain, SIGGRAPH 2018): the skin keeps its shape, stays where it was, and leaves a gap as wide as what is worn there. Nobody sees it: it all happens under a sleeve or between two trouser legs. */
import { B } from '../../../src/actors/skeleton.js'; import { Near } from '../mesh.mjs';
const bones = re => new Set(Object.entries(B).filter(([k]) => re.test(k)).map(([, b]) => b)), side = s => new Set(Object.entries(B).filter(([k]) => k.endsWith(s)).map(([, b]) => b));
/** arms and hands, with the small bones that shape them; collar bones belong to the trunk */
export const ARM = bones(/^(uarm|larm|hand|fing|thumb|meta|index|middle|ring|little|pinky|wrist|lowerarm|upperarm)/);
const LEG = bones(/^(thigh|shin|foot|toe|calf|ankle)/), LEFT = side('L');
/** a gap for one layer, and what each further one needs */
const FIRST = .014, NEXT = .011, REACH = .06;
/** moves P and N (all points, by weld) and says how far the skin went at most, in metres */
export function space({ P, N, idx, weld, nb, w, layers }) {
  const n = weld.n, X = new Float32Array(n * 3), part = new Uint8Array(n); /* 0 trunk, 1 2 arms, 3 4 legs */
  for (let k = 0; k < n; k++) { const i = weld.first[k], s = [0, 0, 0, 0, 0]; for (let c = 0; c < 3; c++) X[k * 3 + c] = P[i * 3 + c]; for (const [b, x] of w(i)) s[ARM.has(b) ? LEFT.has(b) ? 1 : 2 : LEG.has(b) ? LEFT.has(b) ? 3 : 4 : 0] += LEG.has(b) ? x * 4 : x; /* the thighs begin high up, where they part */ part[k] = s.indexOf(Math.max(...s)); }
  const T = []; for (let t = 0; t < idx.length; t += 3) { const f = [0, 1, 2].map(c => weld.id[idx[t + c]]); if (f[0] !== f[1] && f[1] !== f[2] && f[2] !== f[0]) T.push(f); }
  /* how far along the skin each point is from the fold where its part begins: there the gap closes */
  const deep = new Float32Array(n).fill(9), at = (a, b) => Math.hypot(X[a * 3] - X[b * 3], X[a * 3 + 1] - X[b * 3 + 1], X[a * 3 + 2] - X[b * 3 + 2]); let front = []; for (let k = 0; k < n; k++) for (const j of nb[k]) if (part[j] !== part[k]) { deep[k] = 0; front.push(k); break; } for (let r = 0; r < 60 && front.length; r++) { const next = new Set(); for (const k of front) for (const j of nb[k]) { const d = deep[k] + at(j, k); if (d < deep[j] - 1e-5) { deep[j] = d; next.add(j); } } front = [...next]; }
  const facing = A => { const o = new Float32Array(n * 3); for (const [a, b, c] of T) { const u = [0, 1, 2].map(i => A[b * 3 + i] - A[a * 3 + i]), v = [0, 1, 2].map(i => A[c * 3 + i] - A[a * 3 + i]), z = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const k of [a, b, c]) for (let i = 0; i < 3; i++) o[k * 3 + i] += z[i]; } for (let k = 0; k < n; k++) { const l = Math.hypot(o[k * 3], o[k * 3 + 1], o[k * 3 + 2]) || 1; for (let i = 0; i < 3; i++) o[k * 3 + i] /= l; } return o; };
  const n0 = facing(X), upper = FIRST + NEXT * Math.max(0, layers - 1), PAIRS = [[1, 0, upper], [2, 0, upper], [3, 4, FIRST]], near = PAIRS.map(() => [null, null]), U = new Float32Array(n * 3), V = new Float32Array(n * 3), G = new Float32Array(n * 3), on = new Uint8Array(n), Y = Float32Array.from(X);
  for (let r = 0; r < 30; r++) {
    on.fill(0); let worst = 0; for (const [z, [a, b, wide]] of PAIRS.entries()) for (const [e, [s, o]] of [[a, b], [b, a]].entries()) {
      const F = []; for (const f of T) if ((part[f[0]] === o || part[f[1]] === o || part[f[2]] === o) && (o || f.some(k => Y[k * 3 + 1] > .5))) F.push(...f); const M = new Near(Y, F, .02);
      const all = r % 8 === 0, list = all ? Array.from({ length: n }, (_, k) => k).filter(k => part[k] === s && deep[k] < .45 && deep[k] > .0015) : near[z][e]; if (all) near[z][e] = [];
      for (const k of list) { const want = Math.min(wide, deep[k] * .7 + .002), q = M.find([Y[k * 3], Y[k * 3 + 1], Y[k * 3 + 2]], REACH); if (all && q && q.d < want + .015) near[z][e].push(k); if (!q || q.d >= want || /* only what faces it */ q.n[0] * n0[k * 3] + q.n[1] * n0[k * 3 + 1] + q.n[2] * n0[k * 3 + 2] > .1) continue; const go = Math.min(.004, (want - q.d) * .5); if (!on[k]) for (let c = 0; c < 3; c++) G[k * 3 + c] = U[k * 3 + c]; on[k] = 1; for (let c = 0; c < 3; c++) G[k * 3 + c] += q.n[c] * go; worst = Math.max(worst, want - q.d); } }
    if (worst < 5e-4) break;
    for (let g = 0; g < 14; g++) { for (let k = 0; k < n; k++) { const L = nb[k], m = L.length ?? L.size, hit = on[k] ? 2 : 0; for (let c = 0; c < 3; c++) { let s = 0; for (const j of L) s += U[j * 3 + c]; V[k * 3 + c] = (s / (m || 1) + hit * G[k * 3 + c]) / (1.03 + hit); } } U.set(V); }
    for (let i = 0; i < Y.length; i++) Y[i] = X[i] + U[i]; }
  /* the light follows the new shape */ const n1 = facing(Y); let most = 0; for (let i = 0; i < P.length / 3; i++) { const k = weld.id[i], d = Math.hypot(U[k * 3], U[k * 3 + 1], U[k * 3 + 2]); if (d < 2e-5) continue; most = Math.max(most, d); const m = [0, 1, 2].map(c => N[i * 3 + c] + n1[k * 3 + c] - n0[k * 3 + c]), l = Math.hypot(...m) || 1; for (let c = 0; c < 3; c++) { P[i * 3 + c] += U[k * 3 + c]; N[i * 3 + c] = m[c] / l; } }
  return most; }
