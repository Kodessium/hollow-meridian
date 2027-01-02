// The land under High Terrace: the red mesa above Service Gate 7. A nose of rock stands out of its eastern wall, level on top and sheer in front, where the glass lift goes up; behind it the ground is levelled for the town. On both sides the wall comes down in the beds the canyon is made of.
import { paved, AT } from '../../src/realm/terrace-lay.js'; import { fbm, ridged, noise2, clamp, lerp } from '../../src/core/noise.js'; import { nearest } from './vesper.mjs'; import { even } from './way.mjs';
/** x of the sheer rock behind the lift, its middle, the level of the town and of the ground below */
export const FACE = { x: -1736, z: 204, top: 357, foot: 139.2 }, YARD = { x0: -1888, x1: -1736, z0: 128, z1: 282 };
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, line = (P, u) => { if (u <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (u <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (u - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P.at(-1)[1]; };
/** the beds of the wall from the rim outwards: hard ones fall sheer, soft ones lie as ledges */
const BEDS = [[0, 357], [1.5, 349], [4, 318], [9, 313], [12, 276], [19, 268], [22, 226], [30, 217], [33, 178], [42, 164], [56, 148], [70, 139]];
const rock = (x, z) => fbm(x / 19, z / 19, 4) * 3.4 + (ridged(x / 11, z / 11, 3) - .5) * 1.8;
export const AREA = [-1910, 96, -1650, 330];
/** Service Gate 7 stands in the old wall just beside: in front of it and above its frame the rock stays as it was */
const GATE = { x: -1727, z0: 239, z1: 262 }, beside = (x, z) => sm(0, 9, Math.hypot(Math.max(0, GATE.x - x), Math.max(0, GATE.z0 - z, z - GATE.z1)));
export function plan(at, layout) { const e = layout.roads.west.at(-1), y = FACE.foot, P = even([[e[0] - 2, e[1], e[2]], [-1682, 229, lerp(e[2], y, .7)], [-1704, 213, y], [-1722, FACE.z, y]], 2, 2); return { path: nearest(P, 24) }; }
/** the ground at one place, or null where nothing changes */
export function shape(q, h0, x, z) { if (x < AREA[0] || x > AREA[2] || z < AREA[1] || z > AREA[3]) return null; let h = h0, road = 0, touched = false; const v = Math.abs(z - FACE.z), ends = sm(AREA[1], AREA[1] + 26, z) * sm(AREA[3], AREA[3] - 26, z);
  /* the rim: straight across the front of the nose, then back to where the mesa had it */ const jag = (fbm(z / 23 + 7, 3.1, 3) * 9 + noise2(z / 6.5, 9) * 1.6) * sm(17, 30, v), rim = FACE.x - 34 * sm(17, 44, v) + jag, u = x - rim, front = sm(26, 15, v);
  /* rock where there was air: never lower than it was */ if (u > -90 && ends > 0) { const wild = u > 0 ? rock(x, z) * .75 * sm(0, 5, u) * sm(66, 40, u) : rock(x, z) * .12 * sm(-70, -90, u), wall = u <= 0 ? FACE.top : line(BEDS, u * lerp(1, 1.55, sm(20, 60, v)) + noise2(z / 9, u / 30) * 1.2 * sm(2, 8, u)) + wild, k = ends * beside(x, z); if (wall > h && k > 0) { h = lerp(h, wall, k); touched = true; } }
  /* the sheer front, and level ground before it */ if (u > 0 && u < 60 && front > 0) { const flat = FACE.foot + noise2(x / 4, z / 4) * .05 * sm(12, 24, u) + Math.max(0, h0 - FACE.foot) * sm(26, 58, u); h = lerp(h, flat, front); touched = true; }
  /* the ground of the town */ { const e = Math.max(YARD.x0 - x, YARD.z0 - z, z - YARD.z1, x > rim ? 99 : 0); if (e < 26) { h = lerp(FACE.top + noise2(x / 14, z / 14) * .05, h, sm(0, 26, e)); touched = true; road = Math.max(road, .22 * sm(8, -8, e), sm(3.4, 1.4, paved(x - AT.x, z - AT.z))); } }
  const r = q.path(x, z); if (r && r.d < 11 && u > 1) { h = lerp(r.v(2), h, sm(3, 11, r.d)); road = Math.max(road, .85 * sm(2.6, 1.1, r.d + noise2(x / 4, z / 4) * .5)); touched = true; }
  return touched ? { h, road, moist: 0 } : null; }
