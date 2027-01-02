// Something carried in both arms: a crate that is taken up in one place, borne before the belly and set down in another. The bending is a recorded movement (pickUp), the walk another (walkCarry); the crate keeps to the hips and the palms keep to the crate.
// The crate itself is one of the loose things of physics/solid.js: whoever drops it drops it for good, and anybody can push it off its stand.
import * as THREE from 'three/webgpu'; import { lay } from './lift.js'; import { B } from './skeleton.js';
const V = () => new THREE.Vector3(), { PI, sin, cos, min, max, round } = Math, s01 = x => { x = min(1, max(0, x)); return x * x * (3 - 2 * x); };
const p = V(), n = V(), T = V(), down = V(), pole = V(), X = V(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler();
/** seconds of the clip: the hands have hold of it, it is up, the back is straight again */
const GRAB = 1.06, UP = 1.9, OVER = 2.18;
/** how far the fingers bend: laid flat on the side, and hooked under the lower edge */
const FLAT = [.22, .3, .2, .25, .2, .2], HOOK = [.75, 1.1, .6, .4, .3, .3];
export class Load {
  constructor(S, l) { this.S = S; this.l = l; this.k = 'off'; this.t = 0; this.w = this.u = 0; this.at = [0, 0, 0, 0]; const a = l.K.parts[0], s = l.s; this.box = { hx: a.hx * s, hy: a.hy * s, hz: a.hz * s, y: a.y * s, z: a.z * s }; this.curl = [FLAT.slice(), FLAT.slice()]; }
  get bent() { return this.k === 'take' || this.k === 'set'; }
  /** bends down for it, or with it: at { x, y, z, yaw } */
  bend(k, h, at) { this.k = k; this.t = 0; this.lost = false; this.at = [at.x, at.y, at.z, /* it is not turned end for end only to stand as the last one did */ at.yaw + (k === 'set' ? this.flip ?? 0 : 0)]; h.play('pickUp', .3, { restart: 1 }); }
  /** true as soon as the back is straight again */
  step(h, dt) { if (h.clip.name !== 'pickUp') h.play('pickUp', .25, { restart: 1, at: this.t }); h.rate = 1.05; const t0 = this.t, t = this.t += dt * 1.05, take = this.k === 'take'; if (t0 < GRAB && t >= GRAB) { if (take) { if (this.S.take(this.l)) { /* turned as it stood, by half turns at most */ const d = this.at[3] - h.yaw; this.flip = PI * round(d / PI); } else { this.lost = true; this.k = 'off'; this.w = 0; return true; } } else this.S.put(this.l, { x: this.at[0], y: this.at[1], z: this.at[2] }, this.at[3]); }
    this.w = take ? s01((t - .42) / (GRAB - .5)) : 1 - s01((t - GRAB) / .35); this.u = take ? s01((t - GRAB) / (UP - GRAB)) : 1 - s01((t - .3) / (GRAB - .3)); if (t < OVER) return false; this.k = take ? 'carry' : 'off'; return true; }
  /** all at once, where nobody sees it */
  whisk(at) { if (this.l.hand || this.S.take(this.l)) this.S.put(this.l, at, at.yaw); this.k = 'off'; }
  /** lets go of it wherever it is: it falls */
  drop() { if (this.l.hand) this.S.letGo(this.l, true); this.k = 'off'; this.w = 0; }
  /** the crate before the hips, or on its way there. hip: where they are; nothing: about where they must be, for somebody too far off to be posed */
  follow(H, hip) { if (!this.l.hand) return; const d = this.l.o.d, b = this.box, a = b.hz + .235 * H.scale, y0 = hip?.y ?? H.pos.y + H.h.J[B.hips * 3 + 1] * H.scale, hx = (hip?.x ?? H.pos.x) + sin(H.yaw) * a, hz = (hip?.z ?? H.pos.z) + cos(H.yaw) * a, u = this.u, A = this.at; let to = H.yaw + (this.flip ?? 0); to = A[3] + (to - A[3] - PI * 2 * round((to - A[3]) / (PI * 2))) * u; d[0] = A[0] + (hx - A[0]) * u; d[1] = A[1] + (y0 + .04 - b.y - A[1]) * u; d[2] = A[2] + (hz - A[2]) * u; this.S.held(this.l, q.setFromEuler(e.set(0, to, 0, 'XZY'))); }
  /** called when the body has its pose: the crate goes along with it, and both arms with the crate */
  hands(H, hands) { const P = H.body.P, k = B.hips * 3; if (this.l.hand) this.follow(H, T.set(P[k], P[k + 1], P[k + 2])); const w = this.w; if (w < .003) { if (this.curled) { H.curl = null; this.curled = 0; } return; }
    const d = this.l.o.d, b = this.box, u = this.u, S = H.scale, s = sin(H.yaw), c = cos(H.yaw); X.set(cos(d[4]), 0, -sin(d[4])); const side = X.x * c - X.z * s >= 0 ? 1 : -1; for (let i = 0; i < 2; i++) { const g = i ? -1 : 1, o = g * side; n.copy(X).multiplyScalar(o); p.set(d[0], d[1] + b.y - b.hy + (.12 - .055 * u) * S, d[2]).addScaledVector(n, b.hx); p.x += sin(d[4]) * b.z; p.z += cos(d[4]) * b.z; down.set(0, -1, 0).addScaledVector(n, -.16).normalize(); T.copy(p).addScaledVector(n, .014 * S); n.negate(); lay(hands[i], down, n, q2); p.copy(hands[i].mid).multiplyScalar(S).applyQuaternion(q2); H.limb(i, p.subVectors(T, p), q2, w, pole.set(c * g * .5 - s * .55, -.7, -s * g * .5 - c * .55), true); const C = this.curl[i]; for (let j = 0; j < 6; j++) C[j] = FLAT[j] + (HOOK[j] - FLAT[j]) * u; } H.curl = this.curl; this.curled = 1; }
}
