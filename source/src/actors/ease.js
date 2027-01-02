// Limbs have weight. What a movement asks for goes through untouched as long as muscles could do it; when it asks for a new speed from one picture to the next (a step broken off, a sole that comes down in the middle of a turn), only the part that no muscle could do is spread over the next tenth of a second.
import * as THREE from 'three/webgpu';
const q = new THREE.Quaternion(), v = new THREE.Vector3();
const log = (a, o) => { const s = a.w < 0 ? -1 : 1, l = Math.hypot(a.x, a.y, a.z), k = l > 1e-9 ? 2 * Math.atan2(l, a.w * s) / l * s : 2 * s; return o.set(a.x * k, a.y * k, a.z * k); }, exp = (r, o) => { const l = r.length(), k = l > 1e-9 ? Math.sin(l / 2) / l : .5; return o.set(r.x * k, r.y * k, r.z * k, Math.cos(l / 2)); };
/** o: what is shown minus what is asked for, u: how fast that changes, w: the speed that was asked for last */
class Ease { constructor() { this.o = new THREE.Vector3(); this.u = new THREE.Vector3(); this.w = new THREE.Vector3(); this.on = false; }
  /** speed: what is asked for now; most: the change of speed a muscle can do in a second; back: how fast the rest is made up for */
  step(speed, most, back, dt) { const { o, u, w } = this, e = v.copy(speed).sub(w), l = e.length(), m = most * dt; w.copy(speed); if (l > m) u.addScaledVector(e, -(1 - m / l)); const k = Math.exp(-back * dt); for (const c of ['x', 'y', 'z']) { const j = u[c] + o[c] * back; o[c] = (o[c] + j * dt) * k; u[c] = (u[c] - j * back * dt) * k; } } }
/** a place in the world */
export class Place extends Ease { constructor() { super(); this.p = new THREE.Vector3(); this.s = new THREE.Vector3(); } reset() { this.on = false; }
  run(T, most, back, dt) { if (dt <= 0) return T; if (!this.on) { this.on = true; this.n = 0; this.o.set(0, 0, 0); this.u.set(0, 0, 0); this.p.copy(T); return T; } this.s.copy(T).sub(this.p).divideScalar(dt); this.p.copy(T); if (!this.n++) this.w.copy(this.s); this.step(this.s, most, back, dt); return T.add(this.o); } }
/** a turn in the world */
export class Turn extends Ease { constructor() { super(); this.p = new THREE.Quaternion(); this.s = new THREE.Vector3(); } reset() { this.on = false; }
  run(Q, most, back, dt) { if (dt <= 0) return Q; if (!this.on) { this.on = true; this.n = 0; this.o.set(0, 0, 0); this.u.set(0, 0, 0); this.p.copy(Q); return Q; } log(q.copy(this.p).invert().premultiply(Q), this.s).divideScalar(dt); this.p.copy(Q); if (!this.n++) this.w.copy(this.s); this.step(this.s, most, back, dt); return Q.premultiply(exp(this.o, q)); } }
/** one angle, which may go all the way round */
export class Angle { constructor() { this.on = false; } reset() { this.on = false; }
  run(t, most, back, dt) { if (dt <= 0) return t + (this.on ? this.o : 0); if (!this.on) { this.on = true; this.p = t; this.w = this.o = this.u = 0; this.n = 0; return t; } const s = Math.atan2(Math.sin(t - this.p), Math.cos(t - this.p)) / dt; this.p = t; if (!this.n++) this.w = s; const e = s - this.w, m = most * dt; this.w = s; if (Math.abs(e) > m) this.u -= e - Math.sign(e) * m; const k = Math.exp(-back * dt), j = this.u + this.o * back; this.o = (this.o + j * dt) * k; this.u = (this.u - j * back * dt) * k; return t + this.o; } }
