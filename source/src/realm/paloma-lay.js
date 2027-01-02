// Where everything of Santa Paloma stands, in plain numbers: read by the town itself (paloma-plan.js), by the map and by the tool that shapes the land (tools/land/paloma.mjs).
// Local frame: x east, z south, 0 = the level of the square. The square lies in the middle; the church closes it in the north, the street to the lake leaves it in the south.
const { hypot, abs, max, min, cos, sin, PI } = Math, HALF = PI / 2;
export const AT = { x: -2400, y: 78.2, z: 2480, a: 0 }, TOWN = { x0: -70, x1: 74, z0: -62, z1: 82 }, PLAZA = { x: 26, z: 20 };
export const world = (x, z) => [AT.x + x, AT.z + z], local = (x, z) => [x - AT.x, z - AT.z];
/** the church: the middle of its front, how wide, how long; the nave lies behind the front wall */
export const CHURCH = { id: 'church', x: 2, z: -25, yaw: 0, w: 12.6, d: 33, n: 1, kind: 'church' };
const H = (id, x, z, yaw, w, d, n = 1, kind = 'shop') => ({ id, x, z, yaw, w, d, n, kind });
/** the houses: id, where the middle of the front stands, which way it looks, width, depth, storeys, kind */
export const HOUSES = [
  H('convento', -19, -25, 0, 26, 7.4, 1, 'lodging'), /* west of the square */ H('cantina', -30, -11.5, HALF, 14, 12, 1, 'hall'), H('bakery', -30, 2, HALF, 9, 11), H('weaver', -30, 13.5, HALF, 10, 10),
  /* east of it */ H('posada', 30, -9, -HALF, 18, 14, 2, 'lodging'), H('potter', 30, 8, -HALF, 10, 11), H('silver', 30, 18.2, -HALF, 7.6, 9.4),
  /* south of it */ H('alcalde', -18.5, 24, PI, 12, 10, 1, 'office'), H('botica', -8.6, 24, PI, 7, 9.6), H('tienda', 12, 24, PI, 13, 12), H('santero', 24.6, 24, PI, 9, 10.4),
  /* the cellar with the still, the stable */ H('bodega', -46, 26, PI, 14, 11, 1, 'works'), H('stable', 56, -25, 0, 15, 9, 1, 'stable'),
  ...[[-7, 46.5, HALF], [-7, 61.5, HALF], [7, 48, -HALF], [7, 63, -HALF]].map(([x, z, a], i) => H('casa' + (i + 1), x, z, a, 9.6, 8, 1, 'home'))];
/** walls of earth that stand by themselves, [x, z]; gaps: [piece, metres along it, width, height of the arch or 0] */
export const WALLS = [
  { id: 'garden', pts: [[-32, -32.4], [-32, -56], [-4.4, -56]], h: 2.3, gaps: [] },
  { id: 'graves', pts: [[8.5, -27], [33, -27], [33, -54], [8.5, -54]], h: 1.7, gaps: [[0, 11, 2, 2.7]] },
  ...HOUSES.filter(h => h.kind === 'home').map(h => { const s = h.yaw > 0 ? -1 : 1, x = h.x + s * h.d, X = x + s * 9, a = h.z - h.w / 2 + .2, b = h.z + h.w / 2 - .2; return { id: h.id, pts: [[x, a], [X, a], [X, b], [x, b]], h: 1.75, gaps: [[1, h.z % 1 ? 2.6 : 3.1, 1.2, 0]] }; })];
/** where goats and mules stand: poles round it, a gate in the north */ export const CORRAL = { x0: 48, x1: 70, z0: -16.5, z1: 3, gate: 56 };
/** rows of vines, from x0 to x1 at every z */ export const VINES = { x0: -64, x1: -41, z: [44, 47, 50, 53, 56, 59, 62] };
export const WELL = { x: 0, z: 0 }, TREES = [[-15, -10.5], [15.5, -10], [-15.5, 10.5], [15, 11]];
/** the roofs of poles and branches over what is sold on the square: x, z, yaw, width, depth, what */
export const STALLS = [[-7.5, 14.5, PI, 3.6, 2.6, 'chiles'], [7.6, 14.2, PI, 3.6, 2.6, 'greens'], [20.6, 7.4, -HALF, 3.4, 2.4, 'pots']];
/** trodden and driven ground: x0, z0, x1, z1, half its width */
export const LANES = [[0, 20, 0, 82, 4.6], [-24, 21.5, -60, 21.5, 2.3], [24, -21.6, 64, -21.6, 2.9], [-58, 21.5, -58, 40, 1.8], [20, -24, 20, -27.5, 1.6], [-17, 39.5, 17, 39.5, 1.6], [38, -21, 38, -24, 1]];
const box = (x, z, X, Z, hx, hz, a = 0) => { const u = x - X, v = z - Z, p = abs(u * cos(a) - v * sin(a)) - hx, q = abs(u * sin(a) + v * cos(a)) - hz; return max(p, q); };
/** metres to the nearest floor or wall of a house; nothing or less: under it */
export function built(x, z) { let d = 1e9; for (const h of [...HOUSES, CHURCH]) d = min(d, box(x, z, h.x - sin(h.yaw) * h.d / 2, h.z - cos(h.yaw) * h.d / 2, h.w / 2, h.d / 2, h.yaw)); return d; }
/** metres to the square, and to the nearest trodden ground */ export const square = (x, z) => box(x, z, 0, -.5, 30, 24);
export function trodden(x, z) { let d = square(x, z); for (const [a, b, c, e, w] of LANES) { const X = c - a, Z = e - b, t = max(0, min(1, ((x - a) * X + (z - b) * Z) / (X * X + Z * Z))); d = min(d, hypot(x - a - X * t, z - b - Z * t) - w); } return d; }
/** inside the corral */ export const corralled = (x, z) => box(x, z, (CORRAL.x0 + CORRAL.x1) / 2, (CORRAL.z0 + CORRAL.z1) / 2, (CORRAL.x1 - CORRAL.x0) / 2, (CORRAL.z1 - CORRAL.z0) / 2);
/** inside a garden behind a wall of earth */ export const gardened = (x, z) => { let d = 1e9; for (const w of WALLS) { const X = w.pts.map(p => p[0]), Z = w.pts.map(p => p[1]), a = min(...X), b = max(...X), c = min(...Z), e = max(...Z); d = min(d, box(x, z, (a + b) / 2, (c + e) / 2, (b - a) / 2, (e - c) / 2)); } return d; };
