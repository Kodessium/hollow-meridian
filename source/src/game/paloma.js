// The life of Santa Paloma (who lives there and what they say: paloma-folk.js; what every such town has: borough.js): the square with its streets, gardens and vines, the choir of the church, the upper floor of the inn, and the bells.
import { AT, HOUSES, CHURCH, TOWN, built, trodden, corralled, gardened, square, local } from '../realm/paloma-lay.js'; import { look, NAVE, BELLS } from '../realm/paloma-plan.js'; import { FOLK, CRY, HAIL } from './paloma-folk.js'; import { Borough } from './borough.js'; import { bus } from '../core/bus.js';
const { abs, sin, cos, min, max, PI } = Math, FL = .32, CHOIR = FL + NAVE.choir, HALF = PI / 2;
/** the frame of a house: along its front, and out of its door */
const into = (h, x, z) => { x -= h.x; z -= h.z; return [cos(h.yaw) * x - sin(h.yaw) * z, sin(h.yaw) * x + cos(h.yaw) * z]; }, outof = (h, a, b) => [h.x + cos(h.yaw) * a + sin(h.yaw) * b, h.z - sin(h.yaw) * a + cos(h.yaw) * b];
const house = (x, z) => HOUSES.find(h => { const [a, b] = into(h, x, z); return abs(a) < h.w / 2 && b < 0 && b > -h.d; }), nave = (x, z) => abs(x - CHURCH.x) < CHURCH.w / 2 && z < CHURCH.z && z > CHURCH.z - CHURCH.d, OPEN = new Set(['cantina', 'posada']);
/** a stop on a walk: [floor, x, z, the way one looks, seconds] */
const SIGHTS = [['street', -1.4, -17.6, PI, [12, 30]], ['street', 5.4, -18.2, PI + .15, [10, 24]], ['street', 2.3, 1.4, -2.1, [8, 20]], ['street', -2.2, -1.5, .95, [8, 20]], ['street', 2, -49, PI, [14, 34]], ['street', 13.6, -33.4, 1.2, [10, 24]], ['street', 24.5, -42, PI, [10, 24]], ['street', -21.6, -46.4, -2.3, [14, 34]], ['street', -9.4, -41, -2.4, [10, 22]], ['street', -39.4, 48.6, -HALF, [12, 28]], ['street', 52, -18.2, 0, [12, 30]], ['street', 64, -18.2, 0, [12, 30]], ['street', 46.4, -5, HALF, [10, 24]], ['street', -9.2, 12.6, 0, [8, 18]], ['street', 9.4, 12.3, 0, [8, 18]], ['street', 18.8, 6.4, HALF, [8, 18]], ['street', 2.4, 79, 0, [12, 30]], ['street', 4.4, 63, HALF, [6, 14]], ['street', -3.4, 31, PI, [8, 18]], ['street', -25.6, 16.6, -HALF, [8, 18]], ['choir', 5.6, -29.6, PI, [14, 34]]];
export class Paloma extends Borough {
  constructor(g) { super(g, { id: 'paloma', at: AT, folk: FOLK, sights: SIGHTS, words: { HAIL, CRY } }); this.inn = HOUSES.find(h => h.id === 'posada'); this.lucio = this.folk.find(n => n.id === 'lucio'); }
  floorsOf() { const h = this.inn, a = outof(h, -h.w / 2, 0), b = outof(h, h.w / 2, -h.d), x = CHURCH.x, w = CHURCH.w / 2 - NAVE.t; return { street: { y: 0, /* up to the table of the altar, but not onto a bed */ flat: .72, x: [TOWN.x0, TOWN.x1], z: [TOWN.z0, TOWN.z1], from: [0, 8], in: (x, z) => (trodden(x, z) < 2.6 || built(x, z) < 3.2 || gardened(x, z) < 0 || x < -38 && x > -62 && z > 42 && z < 74) && corralled(x, z) > .2, /* a house is no short cut, and nobody walks through the church for nothing */ cost: (x, z) => house(x, z) ? .9 : nave(x, z) ? 1.2 : 0 },
    choir: { y: CHOIR, size: .5, x: [x - w, x + w], z: [CHURCH.z - 6, CHURCH.z - NAVE.t], from: [x, CHURCH.z - 2.6] },
    'up-posada': { y: FL + look(h).h, size: .5, x: [0, 1].map(i => [min, max][i](a[0], b[0])), z: [0, 1].map(i => [min, max][i](a[1], b[1])), from: this.stair(1) } }; }
  /** the foot and the head of the stairs in the inn */
  stair(top) { const t = look(this.inn).stair; return outof(this.inn, t.x, top ? t.z - t.sz / 2 - .7 : t.z + t.sz / 2 + .7); }
  stairsOf() { const x = CHURCH.x - CHURCH.w / 2 + NAVE.t + .62; return [['street', 'choir', [x, CHURCH.z - 11.1], [x, CHURCH.z - 4.6], 8], ['street', 'up-posada', this.stair(0), this.stair(1), 7]]; }
  /** Lucio rings in the morning, at noon and in the evening, if he is up there; at a quarter past three the small bell strikes once, whoever holds the rope */
  update() { super.update(); const h = this.g.env.hour, was = this.clock ?? h; this.clock = h; if (!this.live) { this.peal = null; return; } const past = t => was < t && h >= t && h - was < .5, now = performance.now(), n = this.lucio, up = n && !n.gone && n.arrived && n.goal?.what === 'lever', ring = (mask, k) => { this.peal = { mask, k, t: now + 700 }; this.site.out.live.toll?.(mask === 4 ? 1.2 : k * 2.6, mask); };
    if (up && past(5.8)) ring(1, 6); if (up && past(12)) ring(3, 12); if (up && past(18)) ring(1, 6); if (past(15.25)) ring(4, 1);
    const p = this.peal; if (p && now >= p.t) { const b = BELLS[p.mask === 4 ? 2 : p.mask === 3 && !(p.k & 1) ? 1 : 0], [X, Z] = this.world(CHURCH.x + b[0], CHURCH.z); bus.emit('toll', { p: { x: X, y: AT.y + b[1], z: Z }, small: p.mask === 4 }); p.t = now + 2600; if (!--p.k) this.peal = null; } }
  rest(m) { if (m.id === 'bench') return true; if (m.id !== 'seat') return false; const [x, z] = local(m.x, m.z); return nave(x, z) && m.y < AT.y + 1 || OPEN.has(house(x, z)?.id) && m.y < AT.y + 1; }
  cup(m, n) { if (m.id !== 'seat') return null; const h = house(...local(m.x, m.z))?.id; return h === 'cantina' && !n?.kid ? 'glass' : OPEN.has(h) ? 'cup' : null; }
  /** up to the choir one does not go every day */ rare(q) { return q[0] === 'choir'; }
  /** flags in the church and in the houses that have them; elsewhere the country answers */
  under(p) { const [x, z] = local(p.x, p.z), y = p.y - AT.y; if (y < -.4 || y > 1.2) return null; if (nave(x, z)) return 'tile'; const h = house(x, z); return h && !look(h).floor ? 'tile' : null; }
  /** before one's own door: r -1 … 1 along the front, d metres out */
  porch(n, r, d) { const [x, z] = local(n.pos.x, n.pos.z), h = house(x, z); if (!h) return null; const [X, Z] = this.world(...outof(h, r * h.w * .36, d)); return { x: X, z: Z, y: AT.y, yaw: h.yaw }; }
}
