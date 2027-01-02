// The ground of Gallows Fork: the street and the yards level, heaps of waste rock behind the works, mud where carts and boots go. In the town's own frame (src/realm/fork-lay.js).
import { AT, TOWN, HEAPS, local, built, trodden } from '../../src/realm/fork-lay.js'; import { noise2, clamp, lerp } from '../../src/core/noise.js';
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, { max, min, hypot } = Math, R = 38;
export const AREA = [AT.x + TOWN.x0 - R, AT.z + TOWN.z0 - R, AT.x + TOWN.x1 + R, AT.z + TOWN.z1 + R];
/** the ground at one place, or null where nothing changes */
export function shape(h0, X, Z) { const [x, z] = local(X, Z), e = hypot(max(TOWN.x0 - x, x - TOWN.x1, 0), max(TOWN.z0 - z, z - TOWN.z1, 0)); if (e > R) return null; const b = built(x, z), t = trodden(x, z), n = noise2(X / 9, Z / 9); let h = lerp(AT.y - .06 + n * .05, h0, sm(0, R, e));
  /* ruts and puddles in the street, the grass a hand higher beside it */ h += .07 * sm(0, 3, t) * sm(R, 0, e) - .05 * sm(.5, -2, t) * (.5 + noise2(X / 2.3 + 7, Z / 2.3)) * sm(0, 1.5, b);
  for (const [hx, hz, r, up] of HEAPS) { const d = hypot(x - hx, z - hz) / r + (noise2(X / 6 + 2, Z / 6) * .12 + noise2(X / 2.4, Z / 2.4 + 5) * .05); if (d < 1) h += up * min(1, (1 - d) * 1.55) * sm(-.5, 2.5, b); }
  let road = .95 * sm(1.4, -.8, t + noise2(X / 5 + 3, Z / 5) * 1.6); for (const [hx, hz, r] of HEAPS) road = max(road, .9 * sm(r * 1.1, r * .8, hypot(x - hx, z - hz) + n * 2)); road = max(road, .6 * sm(5, .5, max(0, b) + noise2(X / 7, Z / 7 + 3) * 3)); return { h, road, moist: .12 * sm(0, -3, t) }; }
