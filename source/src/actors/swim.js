// In water too deep to stand in: treading it when still, the breaststroke when going somewhere.
import * as THREE from 'three/webgpu'; import { B } from './skeleton.js'; import { way } from './vault.js';
const V = () => new THREE.Vector3(), s01 = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
/* one stroke, from the shoulder and from the hip: outward, up, ahead. Reach, sweep, tuck, shoot forward; and the frog's kick that follows the arms */
const ARM = [[0, .07, -.09, .52], [.2, .09, -.1, .52], [.38, .4, -.17, .34], [.53, .34, -.34, .08], [.66, .1, -.27, .2], [.82, .06, -.15, .43], [1, .07, -.09, .52]];
const LEG = [[0, .22, -.13, -.74], [.1, .1, -.1, -.83], [.45, .09, -.12, -.82], [.68, .19, -.2, -.44], [.8, .34, -.2, -.43], [.92, .37, -.16, -.62], [1, .22, -.13, -.74]];
const o = [0, 0, 0], F = V(), X = V(), T = V(), pole = V(), dir = V(), fk = V(), a0 = V(), q = new THREE.Quaternion(), r = new THREE.Quaternion(), side = new THREE.Vector3(1, 0, 0);
export class Swim {
  constructor(h) { this.h = h; this.swim = true; this.on = true; this.wl = 0; this.v = 0; this.w = 0; this.m = 0; this.t = 0; this.a = 0; this.lift = 0; this.done = false; h.gait.legs.reset(); }
  step(dt) {
    const e = (a, b, k) => a + (b - a) * (1 - Math.exp(-k * dt)); this.w = e(this.w, this.on ? 1 : 0, this.on ? 4 : 6); if (!this.on && this.w < .02) this.done = true; this.m = e(this.m, this.v > .3 ? 1 : 0, 2.6); this.t = (this.t + dt * (.5 + Math.min(2.4, this.v) * .3)) % 1; this.a = (this.a + dt * .62) % 1;
    this.lift = s01(.36, .6, this.t) * (1 - s01(.66, .9, this.t)); this.lean = (mix(.2, 1.22 - this.lift * .24, this.m) + Math.sin(this.a * 6.283) * .03) * this.w; this.h.pitch = this.lean; }
  /** the face stays out of the water and looks where it is going */
  bend(loc) { const k = Math.max(0, this.lean - .16) * .47; for (const b of [B.neck, B.head]) { const i = b * 4; q.set(loc[i], loc[i + 1], loc[i + 2], loc[i + 3]).premultiply(r.setFromAxisAngle(side, -k)); loc[i] = q.x; loc[i + 1] = q.y; loc[i + 2] = q.z; loc[i + 3] = q.w; } }
  root(P) { const h = this.h, y = this.wl - mix(.44, .15 - this.lift * .035, this.m) + Math.sin(this.a * 12.566) * .018 * (1 - this.m), back = mix(.08, .4, this.m); P[1] += (y - P[1]) * this.w; P[0] += (h.pos.x - Math.sin(h.yaw) * back - P[0]) * this.w; P[2] += (h.pos.z - Math.cos(h.yaw) * back - P[2]) * this.w; }
  limbs(loc) {
    const h = this.h, P = h.body.P, w = this.w, m = this.m, S = h.scale; F.set(Math.sin(h.yaw), 0, Math.cos(h.yaw)); X.set(F.z, 0, -F.x);
    const put = (j, x, y, z, s) => T.set(P[j * 3], P[j * 3 + 1] + y * S, P[j * 3 + 2]).addScaledVector(X, x * s * S).addScaledVector(F, z * S), ease = c => { fk.set(P[c * 3], P[c * 3 + 1], P[c * 3 + 2]); T.lerp(fk, 1 - w); }, tip = (c, t) => { fk.set(P[t * 3], P[t * 3 + 1], P[t * 3 + 2]).sub(a0.set(P[c * 3], P[c * 3 + 1], P[c * 3 + 2])).normalize(); dir.normalize().lerp(fk, 1 - w); };
    for (const s of [1, -1]) {
      { const [a, b, c, t] = s > 0 ? [B.uarmL, B.larmL, B.handL, B.fing1L] : [B.uarmR, B.larmR, B.handR, B.fing1R], n = this.a * 6.283; way(ARM, this.t, o); const open = s01(.2, .4, this.t) * (1 - s01(.55, .7, this.t)); put(a, mix(.36 + .13 * Math.cos(n), o[0], m), mix(-.27 + .035 * Math.sin(n * 2), o[1], m), mix(.27 + .08 * Math.sin(n), o[2], m), s); ease(c);
        pole.copy(X).multiplyScalar(s * mix(.8, 1, m)).addScaledVector(F, -.35 * (1 - m)); pole.y = mix(-.6, .12, m); dir.copy(F).multiplyScalar(mix(.8, 1 - open * .35, m)).addScaledVector(X, s * mix(.25 * Math.sin(n), open * .3 - .08, m)); dir.y = mix(-.12, -.08 - open * .7, m); tip(c, t); h.reach(a, b, c, t, T, pole, dir, loc); }
      { const [a, b, c, t] = s > 0 ? [B.thighL, B.shinL, B.footL, B.toeL] : [B.thighR, B.shinR, B.footR, B.toeR], n = this.a * 6.283 * 2 + (s > 0 ? 0 : Math.PI); way(LEG, this.t, o); const turn = s01(.66, .8, this.t) * (1 - s01(.92, 1, this.t)); put(a, mix(.09, o[0], m), mix(-.7 + .07 * Math.cos(n), o[1], m), mix(.02 + .19 * Math.sin(n), o[2], m), s); ease(c);
        pole.copy(F).multiplyScalar(mix(1, .35, m)).addScaledVector(X, s * mix(.15, .62, m)); pole.y = mix(0, -.75, m); dir.copy(F).multiplyScalar(mix(.6, -1 + turn * .75, m)).addScaledVector(X, s * mix(.1, turn, m)); dir.y = mix(-.6, -.15 * turn, m); tip(c, t); h.reach(a, b, c, t, T, pole, dir, loc); }
    }
  }
}
