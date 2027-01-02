// Where everything of Gallows Fork stands, in plain numbers: read by the town itself (fork-plan.js), by the map and by the tool that shapes the land (tools/land/fork.mjs).
// Local frame: x east, z south, 0 = the level of the street. The street is the road to the mine, which bends here: an arc round a point 180 m to the east.
const { hypot, abs, max, min, cos, sin, PI } = Math;
export const AT = { x: -60.7, y: 136.25, z: -1081, a: 0 }, ARC = 180, FRONT = 8.2, TOWN = { x0: -114, x1: 46, z0: -78, z1: 66 };
export const world = (x, z) => [AT.x + x, AT.z + z], local = (x, z) => [x - AT.x, z - AT.z];
/** a place s metres down the street and f metres to the east (+) or west (-) of its middle; yaw: looking at the street */
export const spot = (s, f) => { const t = s / ARC, r = ARC - f; return { x: ARC - r * cos(t), z: r * sin(t), yaw: (f < 0 ? PI / 2 : -PI / 2) + t }; };
/** the houses on the street: id, side (-1 west, 1 east), how far down, width, depth, storeys, kind */
const H = (id, side, s, w, d, n = 1, kind = 'shop') => ({ id, w, d, n, kind, ...spot(s, side * FRONT) });
export const HOUSES = [
  H('tools', -1, -48, 9, 11), H('assay', -1, -37.6, 8, 10), H('company', -1, -26.2, 11, 11, 2), /* the lane to the works */ H('hall', -1, -3, 15, 21, 1, 'hall'), H('bath', -1, 11.8, 10, 10), H('boarding', -1, 25, 13, 13, 2, 'lodging'), H('doctor', -1, 38, 8, 10),
  H('smithy', 1, -46, 11, 10, 1, 'open'), H('livery', 1, -31, 13, 15, 1, 'stable'), H('store', 1, -15.4, 11, 13), H('wire', 1, -4.4, 7, 9), /* a lane to the cabins behind */ H('cook', 1, 11.4, 13, 14), H('union', 1, 25.6, 10, 15), H('joiner', 1, 38.4, 9, 10)];
/** the cabins of the miners: plank walls, a roof of tin, a stove pipe */
export const CABINS = [[-37, 36, 1.75], [-47, 47, 2.0], [-34, 52, 1.35], [-60, 38, 2.3], [37, 1, -1.9], [39, 15, -1.6]].map(([x, z, yaw], i) => ({ id: 'cabin' + (i + 1), x, z, yaw, w: 5.6, d: 5.2, n: 1, kind: 'cabin' }));
/** the works: the frame over the shaft (the gallows), the house of the winding engine, the trestle on which the ore goes, the mill with its stamps, the bins from which the carts are filled. The trestle runs north from the landing of the frame to the top of the mill */
export const WORKS = { shaft: { x: -62, z: -20 }, hoist: { x: -84, z: -20, w: 8, d: 9 }, deck: 5.6, trestle: { x: -62, z0: -26.5, z1: -50 }, mill: { x: -62, z: -50, w: 11, d: 23 }, bins: { x: -46, z: -36, w: 9, d: 4.6 }, tank: { x: -80, z: -40 }, powder: { x: -101, z: 30, w: 4.2, d: 3.6 }, adit: null };
/** heaps of what was dug out and held nothing: x, z, radius, height */ export const HEAPS = [[-92, -62, 15, 5.4], [-106, -44, 11, 3.6], [-84, -2, 9, 2.6]];
/** trodden and driven ground besides the street: x0, z0, x1, z1, half its width */
export const LANES = [[-6, -14.6, -50, -18, 3.1], [-50, -18, -58, -30, 4], [-54, -30, -52, -44, 3], [6, 3.5, 32, 6, 2.2], [32, 6, 33, 18, 1.8], [-8, 32.6, -30, 42, 1.9], [-30, 42, -50, 44, 1.8], [-58, -14, -82, -14, 3], [-82, -14, -96, -8, 1.5], [-96, -8, -98, 28, 1.5]];
/** the yards: round these the ground is bare. x, z, half sides */ export const YARDS = [[-62, -20, 13, 10], [-60, -45, 14, 20], [-84, -22, 9, 9]];
const box = (x, z, X, Z, hx, hz, a = 0) => { const u = x - X, v = z - Z, p = abs(u * cos(a) - v * sin(a)) - hx, q = abs(u * sin(a) + v * cos(a)) - hz; return max(p, q); };
/** metres to the nearest floor or wall; nothing or less: under it */
export function built(x, z) { let d = 1e9; for (const h of [...HOUSES, ...CABINS]) d = min(d, box(x, z, h.x - sin(h.yaw) * h.d / 2, h.z - cos(h.yaw) * h.d / 2, h.w / 2, h.d / 2, h.yaw)); const W = WORKS; for (const b of [W.hoist, W.bins, W.powder]) d = min(d, box(x, z, b.x, b.z, b.w / 2, b.d / 2)); return min(d, box(x, z, W.mill.x, W.mill.z - W.mill.d / 2, W.mill.w / 2, W.mill.d / 2), box(x, z, W.shaft.x, W.shaft.z, 3, 3)); }
/** metres to the nearest trodden ground */
export function trodden(x, z) { let d = abs(ARC - hypot(x - ARC, z)) - 5.2; if (abs(z) > 62) d = max(d, abs(z) - 62); for (const [a, b, c, e, w] of LANES) { const X = c - a, Z = e - b, t = max(0, min(1, ((x - a) * X + (z - b) * Z) / (X * X + Z * Z))); d = min(d, hypot(x - a - X * t, z - b - Z * t) - w); } for (const [X, Z, hx, hz] of YARDS) d = min(d, box(x, z, X, Z, hx, hz)); return d; }
