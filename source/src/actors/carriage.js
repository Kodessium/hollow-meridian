// How somebody on their feet carries the upper body, on top of the recorded steps:
//  the trunk leans as far as the speed asks for, not as far as the person did who was recorded;
//  the head stays level and looks where the way goes, while the chest turns under it;
//  a free hand hangs from its forearm: it comes after the arm, swings through a little and settles.
import * as THREE from 'three/webgpu'; import { B } from './skeleton.js';

const V = () => new THREE.Vector3(), Qn = () => new THREE.Quaternion(), v = V(), u = V(), n = V(), q = Qn(), r = Qn(), w = Qn(), d = Qn(), ONE = Qn(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const sat = x => x < 0 ? 0 : x > 1 ? 1 : x, get = (loc, b, o) => o.set(loc[b * 4], loc[b * 4 + 1], loc[b * 4 + 2], loc[b * 4 + 3]), put = (loc, b, o) => { loc[b * 4] = o.x; loc[b * 4 + 1] = o.y; loc[b * 4 + 2] = o.z; loc[b * 4 + 3] = o.w; };
/** metres a second (for legs of the usual length) and how far the trunk leans ahead at that pace, in radians */
const LEAN = [[0, .02], [1.3, .05], [2, .08], [2.6, .13], [3.5, .16], [5.7, .22], [9, .26]];
const leanAt = s => { let i = 0; while (i < LEAN.length - 2 && s > LEAN[i + 1][0]) i++; const [a, x] = LEAN[i], [b, y] = LEAN[i + 1]; return x + (y - x) * sat((s - a) / (b - a)); };
const ARM = [[B.clavL, B.uarmL, B.larmL, B.handL], [B.clavR, B.uarmR, B.larmR, B.handR]];
/** the hand on its wrist: how stiff, how damped, how far it may trail (radians), and how much of that is seen */ const HZ = 15, DAMP = .62, TRAIL = .27, SEEN = .75;

export class Carriage {
  constructor(h) { this.h = h; this.arm = [0, 1].map(() => ({ on: false, x: V(), v: V() })); this.lean = 0; }
  /** loc: the turn of every bone against the one above it. k: how much of this is wanted; hold: which hands are taken */
  run(loc, dt, k, hold) {
    const h = this.h, G = h.gait, J = h.h.J, M = G.mean; if (k < .01 && !h.air && !(G.fw > .01)) { this.arm[0].on = this.arm[1].on = false; return; }
    if (k > .01 && M) {
      /* a runner's hips turn against the shoulders; the legs, which have their own work, and the back above do not go with them */
      const run = (G.r ?? 0) * k; if (run > .01) { const yaw = o => Math.atan2(v.set(0, 0, 1).applyQuaternion(o).x, v.z), ch = o => o.set(M[4], M[5], M[6], M[7]).multiply(r.set(M[8], M[9], M[10], M[11])); const m0 = yaw(q.set(M[0], M[1], M[2], M[3])), m1 = yaw(w.copy(q).multiply(ch(d))); get(loc, B.hips, q); const y0 = yaw(q) - m0, y1 = yaw(w.copy(q).multiply(get(loc, B.spine, r)).multiply(get(loc, B.chest, r))) - m1, by = Math.max(-.2, Math.min(.2, (-.5 * y1 - y0) * .7 * run)); r.setFromAxisAngle(Y, by); w.copy(r).multiply(q); put(loc, B.hips, w); d.copy(w).invert().multiply(q); /* what they had, seen from the hips as they stand now */ for (const b of [B.spine, B.thighL, B.thighR]) put(loc, b, get(loc, b, r).premultiply(d)); }
      /* the lean of the whole cycle, not of this moment: the trunk keeps its own small swing */
      q.set(M[0], M[1], M[2], M[3]); v.set(0, 0, 0); let a = B.hips; for (const [b, i] of [[B.spine, 4], [B.chest, 8], [B.neck, 12]]) { v.add(u.set(J[b * 3] - J[a * 3], J[b * 3 + 1] - J[a * 3 + 1], J[b * 3 + 2] - J[a * 3 + 2]).applyQuaternion(q)); q.multiply(r.set(M[i], M[i + 1], M[i + 2], M[i + 3])); a = b; }
      const want = leanAt(G.sp / (h.limb0 * h.scale) * .82) - Math.atan2(v.z, v.y); this.lean += (want - this.lean) * (1 - Math.exp(-dt * 6)); const l = this.lean * k; for (const b of [B.spine, B.chest]) put(loc, b, get(loc, b, q).premultiply(r.setFromAxisAngle(X, l * .55)));
      /* and a runner does not rock from side to side over the hips */
      if (run > .01) { const over = f => { q.copy(f(B.hips, 0, d)); v.set(0, 0, 0); let a = B.hips; for (const [b, i] of [[B.spine, 4], [B.chest, 8], [B.neck, 12]]) { v.add(u.set(J[b * 3] - J[a * 3], J[b * 3 + 1] - J[a * 3 + 1], J[b * 3 + 2] - J[a * 3 + 2]).applyQuaternion(q)); q.multiply(f(b, i, r)); a = b; } return Math.atan2(v.x, v.y); }, off = over((b, i, o) => get(loc, b, o)) - over((b, i, o) => o.set(M[i], M[i + 1], M[i + 2], M[i + 3])); r.setFromAxisAngle(Z, off * .6 * run); put(loc, B.spine, get(loc, B.spine, q).premultiply(r)); }
      /* the head: level, ahead, and nearly still */
      q.copy(ONE); for (const b of [B.hips, B.spine, B.chest]) q.multiply(get(loc, b, r)); const N = get(loc, B.neck, r); w.copy(q).multiply(N); d.copy(w).multiply(get(loc, B.head, ONE.set(0, 0, 0, 1))); ONE.set(0, 0, 0, 1);
      /* what is to be undone, seen from the person: a third in the neck, the rest where the skull sits on it */
      const back = r.setFromAxisAngle(X, .03 + Math.min(.05, l * .3)).multiply(d.invert()); if (back.w < 0) back.set(-back.x, -back.y, -back.z, -back.w); const part = (f, o) => o.set(back.x * f, back.y * f, back.z * f, 1 - f + back.w * f).normalize(), keep = .78 * k;
      const T = this.t ??= Qn(), H = this.hq ??= Qn(); get(loc, B.head, H); H.premultiply(w); H.premultiply(part(keep, T)); w.premultiply(part(keep * .38, T)); put(loc, B.neck, d.copy(q).invert().multiply(w)); put(loc, B.head, d.copy(w).invert().multiply(H));
    }
    /* a leap: the arms are thrown up with it, open for balance on the way down, and come back as the knees take the ground */
    const fly = (G.fw ?? 0) * (1 - .8 * sat((G.sp - .8) / 1.8)); if (fly > .01) { const t = sat((3.5 - (G.fv ?? 0)) / 7), up = .15 + .55 * Math.sin(Math.PI * Math.min(1, .12 + t)), out = .16 + .42 * t; for (let i = 0; i < 2; i++) { if (hold[i]) continue; const [, ua, la, ha] = ARM[i], s = i ? -1 : 1, one = i ? 1 : .8; /* never both alike */ get(loc, ua, q).premultiply(r.setFromAxisAngle(X, -up * one * fly)).premultiply(r.setFromAxisAngle(Z, s * out * fly)); put(loc, ua, q); v.set(J[ha * 3] - J[la * 3], J[ha * 3 + 1] - J[la * 3 + 1], J[ha * 3 + 2] - J[la * 3 + 2]).normalize(); n.crossVectors(v, Z).normalize(); put(loc, la, get(loc, la, q).premultiply(r.setFromAxisAngle(n, (.75 + .6 * up) * one * fly))); } }
    for (let i = 0; i < 2; i++) { const A = this.arm[i], [c, ua, la, ha] = ARM[i]; if (hold[i]) { A.on = false; continue; }
      q.copy(ONE); for (const b of [B.hips, B.spine, B.chest, c, ua, la]) q.multiply(get(loc, b, r)); v.set(J[ha * 3] - J[la * 3], J[ha * 3 + 1] - J[la * 3 + 1], J[ha * 3 + 2] - J[la * 3 + 2]).normalize().applyQuaternion(q); if (!A.on) { A.on = true; A.x.copy(v); A.v.set(0, 0, 0); A.w = 0; }
      A.w = Math.min(1, A.w + dt * 4); for (let t = Math.min(dt, .1); t > 1e-5; t -= .009) { const s = Math.min(t, .009); u.copy(v).sub(A.x).multiplyScalar(HZ * HZ).addScaledVector(A.v, -2 * DAMP * HZ); A.v.addScaledVector(u, s); A.x.addScaledVector(A.v, s); }
      n.crossVectors(v, u.copy(A.x).normalize()); const s = n.length(); if (s < 1e-4) continue; const ang = TRAIL * Math.tanh(Math.asin(Math.min(1, s)) / TRAIL) * SEEN * Math.max(k, h.air ? .8 : 0) * A.w; /* that turn, seen from the forearm */ n.divideScalar(s).applyQuaternion(w.copy(q).invert()); put(loc, ha, get(loc, ha, r).premultiply(w.setFromAxisAngle(n, ang))); }
  }
}
