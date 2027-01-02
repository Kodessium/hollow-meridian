// Turning sharply on the move. Nobody spins on the spot like a top: one foot goes out wide and brakes, the body sinks and leans into the turn, the head is round first, and only then does one push off the new way.
// The movement itself comes from Ajian Motion (MIT, tools/turns.mjs). Here it is fitted to what is asked for: to the speed one comes with, the speed one wants to leave with, and how far round one wants to go.
import { lib } from './human.js';
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), sat = x => x < 0 ? 0 : x > 1 ? 1 : x, damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
/** how much faster than it was recorded: who walks has less to brake */ const PACE = { turnRun: 1.25, turnWalk: 1.55, turnCut: 1.3 };
const at = (a, x) => { const i = Math.min(a.length - 2, Math.max(0, Math.floor(x))), u = sat(x - i); return a[i] + (a[i + 1] - a[i]) * u; };
export async function loadTurns() { const u = './assets/actors/turns.'; const [J, b] = await Promise.all([fetch(u + 'json').then(r => r.json()), fetch(u + 'bin').then(r => r.arrayBuffer())]), data = new Int16Array(b); for (const c of J) { c.data = data; c.down = c.down.map(s => [...s].map(Number)); /* the last sole that comes down, and when: from there the ordinary steps go on */ let t = 0, f = 0; c.down.forEach((d, i) => { for (let k = d.length - 1; k > 0; k--) if (d[k] && !d[k - 1]) { if (k > t) { t = k; f = i * .5; } break; } }); c.last = [t / 30, f]; lib.clips[c.name] = c; } }

export class Pivot {
  /** is this a turn that is made in this way? v: how fast, in metres a second; d: how far round, in radians */
  static asks(v, d, L) { d = Math.abs(d); return !!lib.clips.turnRunL && (v > 1.25 * L && d > 1.9 || v > 3 * L && d > 1); }
  /** h: who; (vx, vz): how they move now; way: where to */
  constructor(h, vx, vz, way) {
    this.h = h; this.v0 = Math.hypot(vx, vz); this.x0 = vx / this.v0; this.z0 = vz / this.v0; this.y0 = h.yaw; this.a = wrap(way - h.yaw); const from = wrap(way - Math.atan2(vx, vz)), L = h.limb0 * h.scale, f = h.gait.f; if (Math.abs(this.a) < .3 || this.a * from < 0) this.a = from;
    /* straight back either side will do: the one the next step is made for */ if (Math.abs(this.a) > 2.55) { const left = f > .08 && f < .58; if (left !== this.a > 0) this.a += this.a > 0 ? -2 * Math.PI : 2 * Math.PI; }
    const kind = Math.abs(this.a) < 1.9 ? 'turnCut' : this.v0 > 2.7 * L ? 'turnRun' : 'turnWalk', c = this.clip = lib.clips[kind + (this.a > 0 ? 'L' : 'R')]; this.pace = PACE[kind] * (1 + .25 * sat(1 - Math.abs(this.a) / c.all)); this.t = 0; this.yaw = h.yaw; this.w = 0; this.v1 = 0; this.keen = 1; this.way = way; this.vx = vx; this.vz = vz; h.pivot = this; h.gait.w = 0; h.flow.change(.26); }
  /** on by dt; way: where to now (null: nowhere any more), top: how fast. false: it is over */
  step(dt, way, top) {
    const c = this.clip; if (way !== null) { const d = wrap(way - this.way); if (Math.abs(d) > .9) return this.end(); this.way = way; this.a += d * (1 - Math.exp(-dt * 9)); this.late = (this.late ?? 0) + d - d * (1 - Math.exp(-dt * 9)); const l = this.late * (1 - Math.exp(-dt * 9)); this.a += l; this.late -= l; }
    this.keen = damp(this.keen, way === null ? 0 : 1, 8, dt); this.v1 = top * this.keen; this.t += dt * this.pace; const x = this.t * 30, go = at(c.go, x), y = this.y0 + this.a * go, i = this.v0 * at(c.in, x), o = this.v1 * at(c.out, x), d = this.y0 + this.a; this.w = wrap(y - this.yaw) / Math.max(dt, 1e-4); this.yaw = y; this.vx = this.x0 * i + Math.sin(d) * o; this.vz = this.z0 * i + Math.cos(d) * o;
    return this.t > c.dur - .05 || go > .97 && (at(c.out, x) > .94 || this.keen < .1) ? this.end() : true; }
  end() { const h = this.h, G = h.gait, [t, f] = this.clip.last; if (h.pivot === this) h.pivot = null; const sp = Math.hypot(this.vx, this.vz); if (sp > .5) { G.w = 1; G.lat = 0; G.bk = 0; G.back = false; G.runW = sp > 2.3 ? 1 : 0; G.pw = G.pr = undefined; G.f = ((f + (this.t - t) * 1.3) % 1 + 1) % 1; } h.flow.change(.3); return false; }
  /** is this sole down: 0 left, 1 right */
  down(i) { const d = this.clip.down[i]; return !!d[Math.min(d.length - 1, Math.round(this.t * 30))]; }
  /** how long until it is down again, in seconds */
  until(i) { const d = this.clip.down[i]; let k = Math.round(this.t * 30); const a = k; while (k < d.length && !d[k]) k++; return (k - a) / 30 / this.pace; }
}
