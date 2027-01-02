// Where everything of Port Meridian stands, in plain numbers: read by the town itself (port-plan.js), by the map and by the tool that shapes the land (tools/land/port.mjs).
// Local frame: x downstream along the quay (south-west), +z towards the water (north-west), 0 = the level of the streets. The quay lies a storey lower, and the river lower still.
const { hypot, abs, max, min, cos, sin, PI } = Math;
export const AT = { x: 806, y: 89.4, z: 1545, a: -2.37 }, QUAY = { y: -3.2, z0: 54, z1: 96, x0: -118, x1: 100 }, BED = -9.4, TOWN = { x0: -114, x1: 92, z0: -104, z1: 54 };
const c = cos(AT.a), s = sin(AT.a); export const world = (x, z) => [AT.x + c * x + s * z, AT.z - s * x + c * z], local = (x, z) => { const a = x - AT.x, b = z - AT.z; return [c * a - s * b, s * a + c * b]; };
/** the way from the river up to the theatre: stairs, street and square; and the way to the station */
/* a terrace juts out of the town's wall over the quay; from it the stairs go down in the middle and a ramp for carts on either side */ export const BAY = { hx: 14, z1: 59.4 }, STAIR = { x: 0, w: 11, z0: 59.4, z1: 65 }, RAMPS = [{ x0: -14, x1: -48, z0: 54, z1: 59.4 }, { x0: 14, x1: 48, z0: 54, z1: 59.4 }];
/** paved ground: name, x0, x1, z0, z1, kind (c cobbles, f flagstones) */
export const STREETS = [['water', -131, 82, 40, 54, 'c'], ['meridian', -8, 8, -8, 40, 'c'], ['square', -26, 26, -50, -8, 'f'], ['station', 26, 104, -35, -23, 'c'], ['church', -42.6, -26, -13.8, -8.6, 'f'], ['ropewalk', -64, -57, -78, 40, 'c'], ['lantern', -57, -26, -56, -50, 'c'], ['lantern2', 36, 42, -78, -35, 'c'], ['tannery', -72, 72, -86, -78, 'c']];
/** a row of houses wall to wall. x, z: where its front begins; yaw 0 looks to the water, PI inland, PI / 2 downstream, -PI / 2 upstream; it grows to the right of whoever stands before it and looks at it when dir is 1.
 *  each: [id, width, storeys, kind]; a bare number is a passage of that width */
/** passages between two houses */ export const GAPS = [];
const row = (x, z, yaw, dir, d, L) => { const o = []; let q = 0; for (const h of L) { if (typeof h === 'number') { const m = (q + h / 2) * dir; GAPS.push({ w: h, d, yaw, x: x + cos(yaw) * m, z: z - sin(yaw) * m }); q += h; continue; } const [id, w, n, kind = 'house'] = h, m = (q + w / 2) * dir; o.push({ id, w, d, n, kind, yaw, x: x + cos(yaw) * m, z: z - sin(yaw) * m }); q += w; } return o; };
export const HOUSES = [
  ...row(-8, 40, 0, -1, 12, [['agency', 10, 3, 'office'], ['w1', 8, 3], ['w2', 8, 2], ['inn', 14, 3, 'inn'], ['chandler', 9, 2, 'shop'], 7, ['customs', 15, 2, 'customs']]),
  ...row(-82, 40, 0, -1, 11, [['w3', 8, 2], ['w4', 8, 3], ['cooper', 10, 2, 'work']]),
  ...row(8, 40, 0, 1, 12, [['hotel', 17, 3, 'hotel'], ['apothecary', 8, 3, 'shop'], ['w5', 8, 2], 4, ['bakery', 9, 2, 'shop'], ['w6', 8, 3], ['w7', 8, 2], ['printer', 9, 2, 'work']]),
  ...row(-8, -8, PI, 1, 12, [['bank', 18, 2, 'bank']]), ...row(8, -8, PI, -1, 12, [['hall', 18, 2, 'hall']]),
  ...row(-26, -14, PI / 2, 1, 12, [['tavern', 13, 2, 'inn'], ['tailor', 9, 3, 'shop'], ['butcher', 10, 2, 'shop']]), ...row(26, -13, -PI / 2, -1, 12, [['store', 10, 2, 'shop']]), ...row(26, -35, -PI / 2, -1, 9.6, [['barber', 8, 3, 'shop'], ['saddler', 7, 2, 'shop']]),
  { id: 'theatre', w: 22, d: 24, n: 2, kind: 'theatre', yaw: 0, x: 0, z: -50 }, ...row(-11, -50, 0, -1, 14, [3, ['school', 12, 2, 'school']]), ...row(11, -50, 0, 1, 14, [3, ['t0', 10, 3]]),
  ...row(-57, 26, -PI / 2, -1, 11, [['r1', 8, 2], ['r2', 9, 3]]), ...row(-57, -12, -PI / 2, -1, 11, [['r3', 9, 3], ['r4', 8, 2], ['r5', 12, 3, 'tenement']]), ...row(-64, 24, PI / 2, 1, 11, [['r6', 8, 2], ['r7', 8, 3], ['r8', 13, 3, 'tenement'], 4, ['r9', 9, 2], ['r10', 8, 3], ['r11', 13, 3, 'tenement']]),
  ...row(-54, -86, 0, 1, 11, [['b1', 13, 3, 'tenement'], ['b2', 13, 3, 'tenement'], 4, ['b3', 13, 3, 'tenement'], ['b4', 9, 2], 4, ['stable', 18, 1, 'stable']]),
  ...row(42, -23, PI, -1, 11, [['s1', 8, 2], ['s2', 9, 3], ['s3', 8, 2]]), ...row(42, -35, 0, 1, 11, [['s4', 9, 3], ['s5', 8, 2], ['s6', 13, 3, 'tenement']]) ];
/** along the quay: long houses for goods, cranes, ships */
export const WARES = [{ id: 'ware1', x: -98, z: 66, w: 30, d: 14 }, { id: 'ware2', x: -64, z: 66, w: 26, d: 14 }, { id: 'ware3', x: 72, z: 66, w: 32, d: 14 }], CRANES = [{ x: -72, z: 91, a: .5 }, { x: 34, z: 91, a: -.4 }], SHIP = { x: -26, z: 101.6, l: 38, w: 8.4 }, BARGE = { x: 52, z: 99.6, l: 17, w: 4.4 };
/** the church: where its nave and its tower meet; sheds on the quay [x, z, width, depth, height] */
export const CHURCH = { x: -36.5, z: -3.4 }, SHEDS = [[-32, 67.4, 18, 7, 3.4], [33, 67.4, 18, 7, 3.4]], SAW = [62, 8, 14, 8, 3.6];
/** the stone bridge a little upstream: over it comes the road from Cinder Wells. z0 and z1: where its stones end on this bank and on the other */
export const BRIDGE = { x: -126, w: 7, z0: 60, z1: 206, a0: 101, a1: 181, n: 5 };
/** the station on the ring line: the line passes at an angle to the streets */
export const STATION = { x: 121.6, z: -43.4, a: -1.117, w: 22, d: 9, y: 2.06, rail: 12.75, p0: -30, p1: 32 };
/** metres from a place to the nearest stone, floor or wall; nothing or less: on it */
/** how high the river stands before the quay: it falls a little on the way */
export const tide = x => -6.71 - .008 * x;
let stones = null; /* asked for every half metre of the town when its ways are worked out: what does not change is reckoned once */ export function paved(x, z) { let d = 1e9; for (const s of stones ??= laid()) { const u = x - s[0], v = z - s[1], p = abs(u * s[4] - v * s[5]) - s[2], q = abs(u * s[5] + v * s[4]) - s[3], m = p > q ? p : q; if (m < d) d = m; } return d; }
function laid() { const L = [], box = (X, Z, hx, hz, a = 0) => L.push([X, Z, hx, hz, cos(a), sin(a)]); for (const [, a, b, e, f] of STREETS) box((a + b) / 2, (e + f) / 2, (b - a) / 2, (f - e) / 2); for (const h of HOUSES) box(h.x - sin(h.yaw) * h.d / 2, h.z - cos(h.yaw) * h.d / 2, h.w / 2, h.d / 2, h.yaw); for (const g of GAPS) box(g.x - sin(g.yaw) * g.d / 2, g.z - cos(g.yaw) * g.d / 2, g.w / 2, g.d / 2, g.yaw); box((QUAY.x0 + QUAY.x1) / 2, (QUAY.z0 + QUAY.z1) / 2, (QUAY.x1 - QUAY.x0) / 2, (QUAY.z1 - QUAY.z0) / 2); box(STATION.x, STATION.z, STATION.w / 2 + 2, STATION.d / 2 + 5, STATION.a); return L; }
