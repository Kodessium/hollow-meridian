// Hands folded behind the back: the back of the left one lies on the coat above the seat, whatever the wearer's girth, and the right one rests in it.
import * as THREE from 'three/webgpu'; import { B } from './skeleton.js';
export const BEHIND = /^(idleBack|walkHandsBack|walkStrollK)$/;
/** how the fingers close: three joints of a finger, three of the thumb */
export const FOLDED = [[.42, .6, .38, .2, .3, .35], [.3, .42, .28, .15, .25, .25]];
const V = () => new THREE.Vector3(), q = new THREE.Quaternion(), T = V(), n = V(), f = V(), r = V(), p = V(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4();
/** how far behind the middle of the hips the back of the coat is, there where the hands lie */
function seat(h, C, y) { return h.seatZ ??= (() => { let z = 9; for (let k = -4; k <= 4; k++) { const a = Math.PI + k * .06, i = Math.max(0, Math.min(C.n - 1, Math.round((y - C.y0) / C.st))), N = C.R.length / C.n, R = C.R[i * N + (Math.round(a / Math.PI / 2 * N) % N)]; z = Math.min(z, C.axis(y) + Math.cos(a) * R); } return z; })(); }
/** w: how much of it there is. Gives the shell (hull) the places of both palms */
export function fold(H, hands, hull, w) { const J = H.h.J, S = H.scale, P = H.body.P, Q = H.body.Q, k = S * H.limb0 / .869 / S, y = (J[B.thighL * 3 + 1] + J[B.thighR * 3 + 1]) / 2 + .05 * k, z = seat(H.h, hull.s.C[1], y); q.set(Q[0], Q[1], Q[2], Q[3]);
  for (let i = 0; i < 2; i++) { const D = hands[i], s = i ? -1 : 1, o = hull.hold[i]; n.set(0, .12, -1).normalize(); T.set(.014 * s - J[B.hips * 3], y + (i ? .014 : 0) - J[B.hips * 3 + 1], z - .019 - (i ? .031 : 0) - J[B.hips * 3 + 2]).multiplyScalar(S).applyQuaternion(q); for (let c = 0; c < 3; c++) o.T.setComponent(c, P[c] + T.getComponent(c)); o.at.copy(H.pos); f.set(-.88 * s, -.47, 0); f.addScaledVector(n, -f.dot(n)).normalize(); r.crossVectors(f, p.copy(n).multiplyScalar(-s)); M.makeBasis(r, f, n); M2.makeBasis(D.row, D.fwd, D.pal).transpose(); o.q.setFromRotationMatrix(M.multiply(M2)).premultiply(q); o.w = w; } }
