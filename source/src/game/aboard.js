// On board: the train is a place. Everything here is measured from the floor of a coach, so it makes no difference how fast the world goes by outside.
import * as THREE from 'three/webgpu'; import { lib } from '../actors/human.js'; import { bus } from '../core/bus.js';
const v = new THREE.Vector3(), m = new THREE.Matrix4(), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const FLOOR = 1.25, PORCH = 1.2;
/** the cars one can walk through, front to back */
export const coaches = T => T.cars.filter(c => c.solids);
export const floorAt = (car, z) => Math.abs(z) < car.wl / 2 ? FLOOR : PORCH;
export const toWorld = (car, x, y, z, out = new THREE.Vector3()) => out.set(x, y, z).applyMatrix4(car.group.matrixWorld);
export const toLocal = (car, p, out = new THREE.Vector3()) => out.copy(p).applyMatrix4(m.copy(car.group.matrixWorld).invert());
export const indoors = (car, z) => Math.abs(z) < car.wl / 2 - .02;
/** pushes a circle out of whatever is bolted to the floor */
export function clear(car, o, r) { for (let n = 0; n < 3; n++) { let hit = false; for (const [x0, x1, z0, z1] of car.solids) { const cx = clamp(o.x, x0, x1), cz = clamp(o.z, z0, z1), dx = o.x - cx, dz = o.z - cz, d = Math.hypot(dx, dz); if (d >= r) continue; hit = true; if (d > 1e-5) { o.x = cx + dx / d * r; o.z = cz + dz / d * r; continue; } /* right inside: out by the nearest side */ const a = o.x - x0, b = x1 - o.x, c = o.z - z0, e = z1 - o.z, k = Math.min(a, b, c, e); if (k === a) o.x = x0 - r; else if (k === b) o.x = x1 + r; else if (k === c) o.z = z0 - r; else o.z = z1 + r; } if (!hit) break; } }
/** over the plate into the next car: o = { car, x, z }; returns by how much the heading differs */
export function cross(T, o) { const L = T.cars, i = L.indexOf(o.car), h = o.car.len / 2 + .015; if (Math.abs(o.z) <= h) return null; const to = L[i + (o.z > 0 ? -1 : 1)]; if (!to?.solids) { o.z = Math.sign(o.z) * h; return null; } toWorld(o.car, o.x, PORCH, o.z, v); toLocal(to, v, v); o.car = to; o.x = v.x; o.z = v.z; return to; }
/** does this bench belong to somebody, on it or only up for a moment */
export const taken = (g, s) => g.crew.L.some(r => r.home?.seat === s || r.place?.seat === s);
/** the benches of a coach by booth (0 rear .. 3 front), side (1 left, -1 right), facing (1 forward) */
export const seatOf = (car, b, side, fwd) => car.seats.filter(s => Math.sign(s[0]) === side && (s[3] === 0) === !!fwd).sort((p, q) => p[2] - q[2])[b];
/** where one can stand without being in anybody's way: a window on each side at the rear, and the sides of both platforms. At the stove, at the urn and in the baggage car it is too narrow to pass (hold): whoever is there keeps the coach to himself */
export const spots = car => car.spots ??= (car.seats.length ? [['window', .8, -5.21, 0, 0], ['window', -.8, -5.21, 0, 0], ['stove', .16, 5.24, 1], ['urn', -.14, 5.24, 1], ['porch', .86, 6.08], ['porch', -.86, 6.08], ['porch', .86, -6.08], ['porch', -.86, -6.08]] : [['freight', -.1, .8, 1], ['mail', -.42, 3.7, 1]]).map(([kind, x, z, hold, a = Math.sign(x) * Math.PI / 2]) => ({ car, kind, x, z, a, hold }));

/** somebody whose floor is moving: walks, sits, stands and talks in coach coordinates. What they do comes from a script (a generator) that starts again when it ends */
export class Rider {
  constructor(crew, n, car, o = {}) { this.C = crew; this.g = crew.g; this.n = n; this.h = n.h; this.id = n.id; this.car = car; this.x = o.x ?? 0; this.z = o.z ?? 0; this.a = o.a ?? 0; this.ar = 0; this.v = 0; this.seat = null; this.clip = o.clip ?? n.way?.[1] ?? 'idleE'; this.sits = o.sits ?? ['sit', 'sitB']; this.walk = o.walk ?? 'walkCalm'; this.pace = o.pace ?? .95; this.path = null; this.act = null; this.script = o.script; this.eyes = null; this.held = 0; this.home = this.place = o.seat ? { car, seat: o.seat } : null; n.rides = this; n.state = 'scene'; n.scene = 'train'; n.arrived = true; n.path = null; n.goal = { id: 'drive' }; n.h.hold(null, 'R'); n.h.body.first = true; if (o.seat) this.settle(o.seat); else if (o.spot) { const p = this.place = o.spot; this.x = p.x; this.z = p.z; this.a = o.a ?? p.a; } }
  /** already sitting when the curtain goes up */
  settle(s, clip) { this.seat = s; this.x = s[0]; this.z = s[2]; this.a = s[3]; this.h.seat0 = s[4]; this.act = null; this.h.play(this.sat = clip ?? this.sits[0], 0); }
  /** where somebody has to stand to come down on this bench */
  before(s) { const [l, f] = this.h.rootOf('toSit'), a = Math.sin(s[3]), c = Math.cos(s[3]); return [s[0] + a * f + c * l, s[2] + c * f - a * l]; }
  // ---------------------------------------------------------------- verbs: each returns a question that is true when it is done
  wait(s) { let t = 0; return dt => (t += dt) > s; }
  say(text, eyes) { if (eyes !== undefined) this.eyes = eyes; const d = this.n.say(text); return this.wait(d + .3); }
  /** says it only if somebody is there to hear */
  murmur(text) { if (this.h.dist < 9 && !this.C.hush && !this.g.tale.busy && this.g.state === 'play') return this.say(text); return this.wait(.1); }
  look(e) { this.eyes = e; return () => true; }
  /** somewhere else, a bench or a spot: waits until the way is clear, gets up, goes there, turns round and stays */
  to(p, clip) { const s = p.seat; if (s && this.seat === s) return () => true; return this.then(() => () => this.C.grant(this, p), () => this.rise(), () => this.go(p), () => this.turn(s ? s[3] : p.a), () => s ? this.sit(s, clip) : () => true, () => { this.C.there(this); return () => true; }); }
  /** out of the booth, along the middle of the coach, through the doors, and in at the side */
  go(p) { const P = this.path = [], s = p.seat, [x, z] = s ? this.before(s) : [p.x, p.z], add = (car, x, z) => P.push({ car, x, z }); if (Math.abs(this.x) > .12) add(this.car, 0, this.out ?? this.z); add(p.car, 0, s ? line(s) : z); if (Math.abs(x) > .12) add(p.car, x, z); this.out = undefined; this.held = 0; return () => !this.path; }
  turn(a) { this.face = a; return () => this.face === undefined || Math.abs(wrap(this.face - this.a)) < .08; }
  then(...f) { let i = 0, cur = null; return dt => { while (!cur || cur(dt)) { if (i === f.length) return true; cur = f[i++](); } return false; }; }
  pose(clip) { this.clip = clip; return () => true; }
  gesture(name, o) { this.h.gesture(name, o); return () => true; }
  rise() { if (!this.seat) return () => true; this.out = line(this.seat); this.act = { k: 'rise', t: 0 }; this.h.play('toStand', .4, { restart: 1, rate: 1.15 }); return () => !this.act; }
  sit(s, clip) { this.seat = s; this.h.seat0 = s[4]; this.hop(s[0], s[2]); this.act = { k: 'sit', t: 0 }; this.sat = clip ?? this.sits[Math.random() * this.sits.length | 0]; this.h.play('toSit', .4, { restart: 1, rate: 1.1 }); return () => !this.act; }
  /** the body stays, only the point it is measured from moves */
  hop(x, z) { this.put(); toWorld(this.car, x, floorAt(this.car, z), z, v); this.h.hop(v.x - this.h.pos.x, v.z - this.h.pos.z); this.x = x; this.z = z; }
  put() { const hem = this.h.hem; if (hem) { /* no wind in a coach */ hem.air = 0; hem.t = 1; } const p = toWorld(this.car, this.x, this.fy ?? floorAt(this.car, this.z), this.z, v); this.h.pos.copy(p); this.h.yaw = this.n.yaw = this.car.group.rotation.y + this.a; }
  // ----------------------------------------------------------------
  update(dt, near) {
    const n = this.n, h = this.h, g = this.g; n.settle = 0; n.v = 0; n.goal = this.seat && !this.act ? SEATED : AFOOT; n.arrived = true; n.risen = false; h.on = this.car.group; if (n.state !== 'talk' && n.state !== 'scene') { n.state = 'scene'; n.h.gesture(null); } n.scene = 'train'; const talk = n.state === 'talk', still = n.still || n.glitchT > 0;
    if (!still && !talk && !(this.fear > 0) && this.script) { this.gen ??= this.script(this); let k = 0; while ((!this.cur || this.cur(dt)) && k++ < 5) { const s = this.gen.next(); if (s.done) { this.gen = null; this.cur = null; break; } this.cur = s.value; } }
    if (this.fear > 0) this.fear -= dt; const f0 = this.fy ?? floorAt(this.car, this.z); this.fy = f0 + (floorAt(this.car, this.z) - f0) * Math.min(1, dt * 10);
    if (!near) { if (this.act) this.end(); if (this.path) { const q = this.path.at(-1); this.path = null; this.car = q.car; this.x = q.x; this.z = q.z; } this.put(); return; }
    let want = this.face, moving = false, going = false; if (this.act) { this.act.t += dt; const c = h.clip; if (c.name !== (this.act.k === 'sit' ? 'toSit' : 'toStand') || h.t >= c.dur - .1) this.end(); }
    else if (this.path && !talk && !still && !(this.fear > 0)) { const q = this.path[0]; let dx, dz; if (q.car === this.car) { dx = q.x - this.x; dz = q.z - this.z; } else { /* the way into another car is along the middle, through the door */ const L = g.train.cars, up = L.indexOf(q.car) < L.indexOf(this.car); const e = up ? 1 : -1; dx = -this.x; dz = e * (this.car.len / 2 + .3) - this.z; if (Math.abs(this.x) > .12 && Math.abs(this.z) < this.car.wl / 2 - .4) dz = Math.sign(dz) * .25; } const d = Math.hypot(dx, dz), last = this.path.length === 1; if (d < (last ? .04 : .07) && q.car === this.car) { this.path.shift(); if (!this.path.length) this.path = null; }
      else { const gap = this.ahead(dx / d, dz / d, d), top = this.pace * (gap < .75 ? 0 : gap < 1.3 ? (gap - .55) / .75 : 1); if (gap < .9) { this.held += dt; if (this.held % 9 > 2.2 && (this.held - dt) % 9 <= 2.2 && g.state === 'play') n.say(PARDON[Math.random() * PARDON.length | 0], 2); } else this.held = 0; this.v += clamp(top - this.v, -4 * dt, 2.2 * dt); const st = Math.min(this.v * dt, d); want = Math.atan2(dx, dz); const e = Math.abs(wrap(want - this.a)), k = e > 1.2 ? 0 : Math.cos(e); this.x += dx / d * st * k; this.z += dz / d * st * k; moving = this.v > .12; going = true; const to = cross(g.train, this); if (to) this.a = wrap(this.a); if (this.v > .3 && h.dist < 10 && (this.sd = (this.sd ?? 0) + st) > .7) { this.sd = 0; bus.emit('step', { p: h.pos, v: .5, kind: 'wood' }); } } }
    else if (!this.path && talk && !this.seat) { toLocal(this.car, g.player.pos, v); want = Math.atan2(v.x - this.x, v.z - this.z); }
    if (!going) this.v = Math.max(0, this.v - dt * 4);
    /* two people do not fit side by side in the aisle: whoever meets the player there steps to one side and turns to the window */
    if (!this.seat && !this.act && !moving && !talk) { const D = g.player.deck; if (D && D.car === this.car && Math.abs(this.x) < .4 && Math.abs(D.z - this.z) < .95) { const dx = this.x - D.x, s = this.side ??= Math.abs(dx) < .03 ? (this.id.length % 2 ? 1 : -1) : Math.sign(dx); this.x += clamp(s * .24 - this.x, -.8 * dt, .8 * dt); want = s * Math.PI / 2; } else this.side = undefined; }
    if (want !== undefined && !this.seat && !this.act) { const e = wrap(want - this.a); this.ar += (clamp(e * 5, -3.2, 3.2) - this.ar) * (1 - Math.exp(-dt * 9)); this.a = wrap(this.a + this.ar * dt); if (this.face !== undefined && !moving && Math.abs(e) < .02) this.ar *= .5; } else this.ar = 0; if (this.seat && !this.act) this.a = this.seat[3];
    /* arms down and no wide gestures where there is a wall or a bench at every elbow */ h.tame = !this.seat && (Math.abs(this.x) > .5 || !!this.place?.kind);
    this.put(); if (!this.act) { if (this.seat) h.play(this.fear > 0 ? 'sit' : this.sat, .5); else h.play(moving ? Math.abs(this.x) > .3 ? 'walkCalm' : this.walk : h.tame ? 'idleE' : this.clip, .3); h.rate = 1; }
    if (!talk) h.look = this.g.crew.hush && this.eyes === undefined ? null : typeof this.eyes === 'function' ? this.eyes() : this.eyes ?? (h.dist < 2.2 && this.g.state === 'play' ? this.g.camera.position : null); }
  end() { const k = this.act.k; this.act = null; if (k === 'rise') { const [l, f] = this.h.rootOf('toStand', 1), s = Math.sin(this.a), c = Math.cos(this.a); this.seat = null; this.hop(this.x + s * f + c * l, this.z + c * f - s * l); this.h.play('idleE', .35); } else this.h.play(this.sat, .5); }
  /** how far it is to the player, if the player is in the way */
  ahead(dx, dz, d) { const D = this.g.player.deck; if (D?.car !== this.car) return 9; const ox = D.x - this.x, oz = D.z - this.z, f = ox * dx + oz * dz, l = Math.abs(ox * dz - oz * dx); return f > .05 && f < 1.6 && f < d + .5 && l < .4 ? f : 9; }
  fright() { this.fear = 5 + Math.random() * 4; if (!this.said || performance.now() - this.said > 9000) { this.said = performance.now(); this.n.say(FRIGHT[Math.random() * FRIGHT.length | 0], 2.4); } if (!this.seat) this.h.play('scared', .2); }
}
/** where the way to a bench leaves the middle of the coach: between the knees of those who face each other there */
const line = s => s[2] + Math.cos(s[3]) * .56;
const SEATED = { id: 'seat', ride: 1 }, AFOOT = { id: 'drive', ride: 1 }, PARDON = ['Pardon me.', 'Might I get by?', 'After you. No, really.'], FRIGHT = ['In a railway carriage? Truly?', 'Put that away! We are indoors!', 'Lord. Not on the upholstery.'];

/** the player on their feet in a moving train: same legs, another floor */
export class Deck {
  constructor(p, car, x, z) { this.p = p; this.car = car; this.x = x; this.z = z; this.vx = this.vz = 0; this.up = this.vy = 0; this.ry = car.group.rotation.y; this.fy = floorAt(car, z); this.push = 0; }
  walk(dt, [mx, my], I, ctl) {
    const p = this.p, g = p.g, T = g.train, hem = p.h?.hem; if (hem) { hem.air = 0; hem.t = 1; } { /* the coach turns, and everybody in it */ const y = this.car.group.rotation.y, e = wrap(y - this.ry); this.ry = y; p.yaw = wrap(p.yaw + e); if (p.h) p.h.yaw = wrap(p.h.yaw + e); if (p.bodyYaw !== undefined) p.bodyYaw += e; }
    const low = ctl ? p.low(I) : p.lowOn ? 1 : 0; p.crouch += (low - p.crouch) * (1 - Math.exp(-10 * dt)); const run = ctl && I.down('ShiftLeft', 'ShiftRight') && my > .1 && !low && !p.aiming, top = (low ? .9 : run ? 3.1 : I.down('AltLeft') ? .85 : 1.45) * (p.aiming ? .7 : 1) * (my < 0 ? .8 : 1);
    const a = p.yaw - this.ry, s = Math.sin(a), c = Math.cos(a), wx = (s * my - c * mx) * top, wz = (c * my + s * mx) * top, ex = wx - this.vx, ez = wz - this.vz, q = Math.hypot(ex, ez), ac = this.up > 0 ? 1.5 : 9, st = Math.min(q * (1 - Math.exp(-11 * dt)), ac * dt); if (q > 1e-5) { this.vx += ex / q * st; this.vz += ez / q * st; }
    if (ctl && I.press('Space') && this.up <= 0 && !low) { bus.emit('hop'); this.vy = 2.5; this.up = .001; }
    const ox = this.x, oz = this.z, car0 = this.car, n = Math.max(1, Math.ceil(Math.hypot(this.vx, this.vz) * dt / .08)); for (let i = 0; i < n; i++) { this.x += this.vx * dt / n; this.z += this.vz * dt / n; clear(this.car, this, .2); for (const r of g.crew.L) { if (r.car !== this.car) continue; const sa = Math.sin(r.a), ca = Math.cos(r.a); for (const [fx, fr] of r.seat ? [[0, .2], [.36, .17]] : [[0, .2]]) { const dx = this.x - r.x - sa * fx, dz = this.z - r.z - ca * fx, d = Math.hypot(dx, dz), w = .2 + fr - d; if (w > 0 && d > 1e-4) { if (!r.seat && this.vx * this.vx + this.vz * this.vz > .8) bus.emit('bumped', r.n); const soft = r.seat ? 1 : .55; this.x += dx / d * w * soft; this.z += dz / d * w * soft; } } } clear(this.car, this, .2); }
    if (this.up > 0) { this.vy -= 9.81 * dt; this.up += this.vy * dt; const roof = Math.abs(this.z) < this.car.wl / 2 ? .38 : .9; if (this.up > roof) { this.up = roof; this.vy = Math.min(0, this.vy); } if (this.up <= 0) { p.land = Math.min(1, -this.vy / 9); this.up = 0; this.vy = 0; bus.emit('step', { p: p.pos, v: 2.6, kind: 'wood' }); } }
    const mvx = (this.x - ox) / Math.max(dt, 1e-4), mvz = (this.z - oz) / Math.max(dt, 1e-4), sp = Math.hypot(mvx, mvz); if (dt > 0) { this.vx += (mvx - this.vx) * Math.min(1, dt * 30); this.vz += (mvz - this.vz) * Math.min(1, dt * 30); }
    p.speed += (sp - p.speed) * (1 - Math.exp(-14 * dt)); if (cross(T, this)) this.ry = this.car.group.rotation.y;
    /* leaning on the gate while the train stands is as good as asking */ const out = Math.abs(this.z) > this.car.wl / 2 + .2 && Math.abs(this.x) > this.car.W / 2 - .36 && Math.abs(wx) > .6 && Math.sign(wx) === Math.sign(this.x); this.push = out && T.v < .4 ? this.push + dt : 0; if (this.push > .45) { this.off(Math.sign(this.x)); return; }
    this.fy += (floorAt(this.car, this.z) - this.fy) * Math.min(1, dt * 12); toWorld(this.car, this.x, this.fy + this.up, this.z, p.pos); const cy = Math.cos(this.ry), sy = Math.sin(this.ry); p.vel.set(cy * this.vx + sy * this.vz, this.vy, cy * this.vz - sy * this.vx); p.ground = this.up <= 0; p.wading = 0; p.incl = 1;
    p.step += p.speed * dt; if (p.ground && p.step > (p.speed > 2.4 ? 1.05 : .72)) { p.step = 0; p.foot = -(p.foot ?? 1); bus.emit('step', { p: p.pos, v: p.speed * (low ? .35 : 1), kind: Math.abs(this.z) > this.car.L / 2 ? 'tile' : 'wood' }); } }
  /** down the steps, to the side where the platform is unless told otherwise */
  off(side) { const p = this.p, g = p.g, T = g.train, y = this.car.group.rotation.y, C = this.car.group.position; let best = null; for (const sd of side ? [side, -side] : [1, -1]) for (const o of [1.95, 2.4, 2.9, 3.5]) { const lz = Math.sign(this.z) * (this.car.L / 2 - .56), x = C.x + Math.sin(y) * lz + Math.cos(y) * o * sd, z = C.z + Math.cos(y) * lz - Math.sin(y) * o * sd, gy = g.phys.ground(x, z, C.y + 1.6, 1.4); if (!best || gy > best[1] + .25) best = [x, gy, z]; } p.leaveDeck(); p.blendCam(); p.pos.set(...best); p.vel.set(0, 0, 0); p.ground = true; p.sy = p.pos.y; p.sv = 0; g.input.hit.delete('KeyE'); p.offAt = performance.now(); bus.emit('step', { p: p.pos, v: 2, kind: 'wood' }); bus.emit('stepdown', this.car); }
  /** from inside: how far a ray gets before it meets the walls, the floor or the roof of the car */
  static room(car, o, d, max) { const M = m.copy(car.group.matrixWorld).invert(), a = v.copy(o).applyMatrix4(M), x = a.x, y = a.y, z = a.z, e = v.copy(d).transformDirection(M); if (Math.abs(z) > car.wl / 2) return null; const X = car.X - .1, H = [[x, e.x, -X, X], [y, e.y, FLOOR + .12, 3.42 - .1 * Math.abs(x)], [z, e.z, -car.wl / 2 + .1, car.wl / 2 - .1]]; let t = max; for (const [p, q, lo, hi] of H) { if (Math.abs(q) < 1e-6) continue; t = Math.min(t, Math.max(0, ((q > 0 ? hi : lo) - p) / q)); } return t; }
}
