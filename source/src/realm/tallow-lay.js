// Where everything of Tallow Junction stands, in plain numbers: read by the town itself (tallow-plan.js), by the map and by the tool that shapes the land (tools/land/tallow.mjs).
// Local frame: x east, z south, 0 = the level of the streets. The ring line passes in the north; before it the depot and the stockyards, then Front Street with one row of houses that looks at them, and Brand Street, which goes south from its middle.
const { hypot, abs, max, min, cos, sin, PI } = Math;
export const AT = { x: -800, y: 113.2, z: 1396, a: 0 }, TOWN = { x0: -98, x1: 138, z0: -50, z1: 92 };
export const world = (x, z) => [AT.x + x, AT.z + z], local = (x, z) => [x - AT.x, z - AT.z];
const F = 9, H = (id, x, w, d, n = 1, kind = 'shop') => ({ id, x, z: F, yaw: PI, w, d, n, kind });
/** the houses: id, where the middle of the front stands, which way it looks, width, depth, storeys, kind */
export const HOUSES = [
  H('chandler', -71, 13, 15, 1, 'works'), H('saddler', -55.5, 9, 12), H('barber', -46.5, 7, 9), H('saloon', -34.5, 15, 21, 1, 'hall'), H('hotel', -17.5, 17, 14, 2, 'lodging'), /* Brand Street */ H('exchange', 16, 14, 13, 2), H('photo', 28, 8, 12), H('outfit', 38.5, 11, 14), H('chuck', 51, 12, 13), H('marshal', 63.2, 9.6, 9), H('vet', 78, 10, 13),
  { id: 'wheels', x: 8.6, z: 38, yaw: -PI / 2, w: 15, d: 12, n: 1, kind: 'open' }, { id: 'livery', x: 8.6, z: 58, yaw: -PI / 2, w: 15, d: 18, n: 1, kind: 'stable' }, { id: 'bunk', x: 1, z: 80, yaw: PI, w: 17, d: 7.5, n: 1, kind: 'lodging' },
  ...[33, 48, 62].map((z, i) => ({ id: 'home' + (i + 1), x: -14, z, yaw: PI / 2, w: 8, d: 8.4, n: 1, kind: 'home' }))];
/** the gardens before the homes: palings round them, a gate in the middle */ export const GARDENS = HOUSES.filter(h => h.kind === 'home').map(h => ({ x0: -13.8, x1: -9, z0: h.z - 5.2, z1: h.z + 5.2, gate: h.z }));
/** the depot stands on its platform beside the line; the line bends, the platform follows it in one straight piece. rail: metres from the middle of the house to the middle of the track */
export const DEPOT = { x: -50, z: -28.6, a: .058, w: 15, d: 6.4, y: .9, rail: 11.4, p0: -26, p1: 34 };
/** the ring line at the places x: how far north it passes; then the siding for the cattle cars: it leaves the line at x0 and lies level from `join` on; y: the foot of its rails, y0: where it leaves */
export const LINE = [[-98, -35.4], [-71, -38.5], [-55, -39.6], [-39, -40.6], [-23, -41.4], [-7, -42], [9, -42.6], [25, -42.9], [41, -43.1], [57, -43.2], [73, -43.1], [89, -42.9], [105, -42.6], [121, -42.1], [138, -41.2]];
export const lineAt = x => { let i = 0; while (i < LINE.length - 2 && LINE[i + 1][0] < x) i++; const [a, b] = [LINE[i], LINE[i + 1]], u = max(0, min(1, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * u; };
export const SIDING = { x0: 2, x1: 122, join: 30, z: -37.9, y: .74, y0: .64, cars: [50.1, 61.5, 72.9, 84.3, 104] };
/** the stockyards: pens in two rows with an alley between them, which the cattle are driven along to the chutes; a walk of planks above the fences */
export const PENS = { x0: 33, x1: 118.5, z0: -32.4, z1: -10, alley: [-23.2, -19.4], n: 5, chutes: [50.1, 84.3], cross: 67.2, walk: 1.95 };
export const PUMP = { x: 25.5, z: -17 }, TANK = { x: 7, z: -37.2 }, HAY = { x: 126.4, z: -14, yaw: 0, w: 9, d: 13 };
/** trodden and driven ground: x0, z0, x1, z1, half its width */
export const LANES = [[-96, 1, 128, 1, 7.4], [0, 8, 0, 74, 6.6], [-70, -14, 24, -14, 9], [-61.5, 9, -61.5, 30, 2], [-80, 27.4, -50, 30, 3], [69.8, 9, 69.8, 28, 2], [66, 26, 86, 27, 3], [0, 74, 0, 79, 9], [27, -10, 27, -34, 4], [126.4, -4, 126.4, -12, 4]];
const box = (x, z, X, Z, hx, hz, a = 0) => { const u = x - X, v = z - Z, p = abs(u * cos(a) - v * sin(a)) - hx, q = abs(u * sin(a) + v * cos(a)) - hz; return max(p, q); };
/** metres to the nearest floor or wall; nothing or less: under it */
export function built(x, z) { let d = 1e9; for (const h of HOUSES) d = min(d, box(x, z, h.x - sin(h.yaw) * h.d / 2, h.z - cos(h.yaw) * h.d / 2, h.w / 2, h.d / 2, h.yaw)); const S = DEPOT; return min(d, box(x, z, S.x, S.z, S.w / 2, S.d / 2, S.a), box(x, z, HAY.x, HAY.z - HAY.d / 2, HAY.w / 2, HAY.d / 2), box(x, z, TANK.x, TANK.z, 2, 2), box(x, z, PUMP.x, PUMP.z, 1.2, 1.2)); }
/** inside the pens */ export const penned = (x, z) => box(x, z, (PENS.x0 + PENS.x1) / 2, (PENS.z0 + PENS.z1) / 2, (PENS.x1 - PENS.x0) / 2, (PENS.z1 - PENS.z0) / 2);
/** metres to the nearest trodden ground */
export function trodden(x, z) { let d = penned(x, z); for (const [a, b, c, e, w] of LANES) { const X = c - a, Z = e - b, t = max(0, min(1, ((x - a) * X + (z - b) * Z) / (X * X + Z * Z))); d = min(d, hypot(x - a - X * t, z - b - Z * t) - w); } return min(d, box(x, z, DEPOT.x, DEPOT.z + 5, 30, 5, DEPOT.a)); }
