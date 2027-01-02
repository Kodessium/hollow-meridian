// Bodies in the light of lamps. The maps of render/lampshade.js hold what stands still; people and horses move in every picture, so they come as a handful of round pieces each, from joint to joint as the skeleton is at the moment, and screen.js asks them on the way from a point to its lamp.
import { Vector4 } from 'three/webgpu';
/** how many bodies at once, and pieces of each */
export const BODIES = 12, PIECES = 11, REACH = 22;
const many = n => Array.from({ length: n }, () => new Vector4());
/** round each body one ball (x, y, z, radius; no radius: no more bodies), and its pieces from a (with their radius) to b */
export const ball = many(BODIES), from = many(BODIES * PIECES), to = many(BODIES * PIECES);
/* people, by the numbers of actors/skeleton.js: hips 0, neck 3, head 4, arms 7 8 9 and 14 15 16, legs 20 21 22 and 24 25 26 */
const TRUNK = [[0, 3, .155]], ARMS = [[7, 8, .05], [8, 9, .042], [14, 15, .05], [15, 16, .042]], LEGS = [[20, 21, .085], [21, 22, .06], [24, 25, .085], [25, 26, .06]];
/* horses and cattle: [joints of one end, joints of the other, radius] */
const HORSE = [[[0, 57], [2, 36], .27], [[3, 56], [5], .125], [[5], [52, 53], .09], [[10], [11], .068], [[11], [28], .042], [[14], [15], .068], [[15], [29], .042], [[18], [19], .075], [[19], [30], .046], [[22], [23], .075], [[23], [31], .046]];
const near = []; let used = 0;
const piece = (k, ax, ay, az, r, bx, by, bz) => { from[k].set(ax, ay, az, r); to[k].set(bx, by, bz, 0); };
function person(P, s, gown, o) { let k = o; for (const L of gown ? [TRUNK, ARMS] : [TRUNK, ARMS, LEGS]) for (const [a, b, r] of L) piece(k++, P[a * 3], P[a * 3 + 1], P[a * 3 + 2], r * s, P[b * 3], P[b * 3 + 1], P[b * 3 + 2]);
  /* the skull stands above its joint */ const x = P[12] - P[9], y = P[13] - P[10], z = P[14] - P[11], l = Math.hypot(x, y, z) || 1, h = .11 * s / l; piece(k++, P[12], P[13], P[14], .1 * s, P[12] + x * h, P[13] + y * h, P[14] + z * h);
  if (gown) { /* a long skirt hides the legs */ const m = (a, c) => (P[a * 3 + c] + P[(a + 4) * 3 + c]) / 2; piece(k++, P[0], P[1], P[2], .17 * s, m(21, 0), m(21, 1), m(21, 2)); piece(k++, m(21, 0), m(21, 1), m(21, 2), .22 * s, m(22, 0), m(22, 1) + .16 * s, m(22, 2)); }
  while (k < o + PIECES) piece(k++, 0, -9e3, 0, 0, 0, -9e3, 0); return 1.2 * s; }
function horse(P, s, o) { const m = (J, c) => { let v = 0; for (const j of J) v += P[j * 3 + c]; return v / J.length; }; HORSE.forEach(([A, B, r], i) => piece(o + i, m(A, 0), m(A, 1), m(A, 2), r * s, m(B, 0), m(B, 1), m(B, 2))); return 1.85 * s; }
/** takes the bodies nearest to the eye, once in every picture */
export function lampBodies(game, eye) { near.length = 0; const add = (h, kind) => { const b = h?.body, P = b?.P; if (!P || !b.mesh?.visible || h.hidden) return; const d = Math.hypot(P[0] - eye.x, P[1] - eye.y, P[2] - eye.z); if (d < REACH) near.push([d, h, kind]); };
  add(game.player?.h, 0); for (const n of game.npcs ?? []) if (!n.gone) add(n.h, 0); for (const a of game.animals ?? []) if (a.a?.a?.joints?.length > 57) add(a.a, 1); near.sort((a, b) => a[0] - b[0]);
  const n = Math.min(BODIES, near.length); for (let i = 0; i < n; i++) { const [, h, kind] = near[i], P = h.body.P, s = h.scale ?? 1, r = kind ? horse(P, s, i * PIECES) : person(P, s, h.gown, i * PIECES); ball[i].set(P[0], P[1], P[2], r); } for (let i = n; i < Math.max(used, n + 1) && i < BODIES; i++) ball[i].set(0, -9e3, 0, 0); used = n; }
