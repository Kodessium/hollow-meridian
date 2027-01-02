// The four places nobody lives in any more, in plain numbers: Fort Orrin on its spur above the railway, Raven Keep on the red rock, Cold Abbey in the snow, the Swallow Houses in the wall of the cliff. Read by the places themselves (ruins-plan.js, ruins.js), the map and the shape of the ground (tools/land/ruins.mjs). Local frames: x east, z south, 0 = the level ground.
const { hypot, max, min, abs, PI } = Math;
export const R = {
  orrin: { name: 'Fort Orrin', at: { x: 1987, y: 211.7, z: -702 }, r: 66, ring: 9,
    /** the line of the outer wall, sunwise from the north-west corner; the spur ends on all sides but two */ wall: [[-58, -22], [8, -24], [20, -15], [58, -2], [58, 25], [-58, 25]], walk: 4.4, t: 1.9,
    /** the gate: on which length of the wall, how far along (0 … 1), how wide */ gate: [5, .36, 3.6], /** corners with a tower, and how high each still is */ towers: [[0, 9.2], [1, 7.6], [3, 3.1], [4, 8.4], [5, 5.2]],
    barracks: [-22, 20.2, 36, 7.4], house: [27, 15.6, 10.5, 9], store: [34, 4.4, 8.4, 6.4], well: [-9, -2], mast: [6, 3], forge: [-44, -15.4, 10, 6],
    yards: [[2, 0, 50, 15]], lanes: [[-70, 9, -50, 8, 2.4], [-50, 8, 30, 4, 2]] },
  raven: { name: 'Raven Keep', at: { x: 3120, y: 341.4, z: 3050 }, r: 46, ring: 12, wall: [[-27, -17], [-6, -30], [20, -26], [33, -4], [26, 21], [2, 30], [-24, 20]], walk: 0, t: 1.6, gate: [5, .5, 3.4], towers: [[3, 4.2], [0, 6.1]], keep: [4, -6, 8.2], chapel: [-13, 6, 11, 6.6], tree: [15, 13],
    yards: [[0, 4, 16, 16]], lanes: [[-13, 46, -11, 26, 2], [-11, 26, 2, 6, 1.6]] },
  abbey: { name: 'Cold Abbey', at: { x: -1116, y: 450.5, z: -3110 }, r: 58, ring: 16, snow: 1,
    /** the church lies along x with its choir in the east: middle, length, width, height of the walls, height of the gable */ church: [4, -15, 34, 11.4, 9, 6], tower: [-17.4, -15, 7.2, 21], cloister: [.45, 4.55, 25.9, 27.7], range: [17.6, 7.4, 8.4, 26], hall: [-1, 22.2, 29, 7.6], graves: [34, -14, 9, 11], dial: [.45, 4.55],
    yards: [[-20, 8, 6, 14]], lanes: [[46, 50, 30, 28, 2], [30, 28, 27, 4, 1.6], [-22, -6, -22, 24, 1.6]] },
  swallow: { name: 'The Swallow Houses', at: { x: 2480, y: 166, z: 577 }, r: 56, ring: 7, /** the shelf in the wall of the cliff: half its length, from where to where it goes back, how high the rock hangs over it */ shelf: [34, -6.5, 9.5, 11.5], ledge: 1,
    yards: [[0, -2, 33, 3.4]], lanes: [] } };
export const KEPT = Object.keys(R), local = (v, x, z) => [x - v.at.x, z - v.at.z];
/** how far outside (+) or inside (-) a place is of the line of the wall */
export function within(P, x, z) { let d = 1e9, c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [e, f] = P[j], X = e - a, Z = f - b, t = max(0, min(1, ((x - a) * X + (z - b) * Z) / (X * X + Z * Z))); d = min(d, hypot(x - a - X * t, z - b - Z * t)); if (b > z !== f > z && x < (e - a) * (z - b) / (f - b) + a) c = !c; } return c ? -d : d; }
const box = (x, z, [X, Z, w, d]) => max(abs(x - X) - w / 2, abs(z - Z) - d / 2);
/** how far a place is from the next wall or floor (negative: inside): there nothing grows, and no stone lies in the way */
export function built(v, x, z) { let d = 1e9; for (const n of ['barracks', 'house', 'store', 'forge', 'chapel', 'church', 'cloister', 'range', 'hall']) if (v[n]) d = min(d, box(x, z, v[n])); if (v.tower) d = min(d, box(x, z, [v.tower[0], v.tower[1], v.tower[2], v.tower[2]])); if (v.keep) d = min(d, hypot(x - v.keep[0], z - v.keep[1]) - v.keep[2]); if (v.wall) d = min(d, abs(within(v.wall, x, z)) - v.t / 2); if (v.shelf) d = min(d, box(x, z, [0, (v.shelf[1] + v.shelf[2]) / 2, v.shelf[0] * 2, v.shelf[2] - v.shelf[1]])); return d; }
export function trodden(v, x, z) { let d = 1e9; for (const [X, Z, hx, hz] of v.yards) d = min(d, max(abs(x - X) - hx, abs(z - Z) - hz)); for (const [a, b, c, e, w] of v.lanes) { const X = c - a, Z = e - b, t = max(0, min(1, ((x - a) * X + (z - b) * Z) / (X * X + Z * Z))); d = min(d, hypot(x - a - X * t, z - b - Z * t) - w); } return d; }
/** how far outside the level ground a place is */
export const beyond = (v, x, z) => v.wall ? within(v.wall, x, z) - 3.5 : v.shelf ? 1e9 : min(built(v, x, z) - 4, trodden(v, x, z) - 1.5, v.graves ? max(abs(x - v.graves[0]) - v.graves[2], abs(z - v.graves[1]) - v.graves[3]) - 2 : 1e9);
