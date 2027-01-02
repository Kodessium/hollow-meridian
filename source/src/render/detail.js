// Micro-surface: tileable detail maps plus a way to bend normals along any coordinates, not just the mesh's own unwrap.
import { Fn, texture, int, vec2, vec3, dFdx, dFdy, cross, dot, max, inverseSqrt, normalize, positionView, normalViewGeometry, positionViewDirection, faceDirection, select, float } from 'three/tsl';
import { tex } from './common.js'; import { stack } from './squeeze.js';
export const D = { skin: 0, hair: 1, coat: 2, hide: 3, paint: 4, feather: 5, brushed: 6, smudge: 7, fibre: 8, grit: 9 };
export async function loadDetail() { tex.detail = await stack(Array.from({ length: 10 }, (_, i) => [`./assets/tex/d${i}_n.webp`, `./assets/tex/d${i}_c.webp`]), 512); }
/** xy = normal, z = roughness around .5, w = cavity */
export const detail = (q, l) => texture(tex.detail, q).depth(int(l));
/** view-space normal bent by a tangent-space offset `n` (-1..1) defined over coordinates `q` */
export const bend = (q, n, both = true) => Fn(() => { const N = (both ? /* the inside of a sleeve is lit from the inside; but where a fold has turned a few triangles over, they are still the outside of the cloth */ normalViewGeometry.mul(select(faceDirection.lessThan(0).and(dot(normalViewGeometry, positionViewDirection).lessThan(0)), float(-1), float(1))) : normalViewGeometry).normalize().toVar(), a = dFdx(positionView).toVar(), b = dFdy(positionView).toVar(), u = dFdx(q).toVar(), v = dFdy(q).toVar(), bp = cross(b, N).toVar(), ap = cross(N, a).toVar(), T = bp.mul(u.x).add(ap.mul(v.x)).toVar(), B = bp.mul(u.y).add(ap.mul(v.y)).toVar(), k = inverseSqrt(max(max(dot(T, T), dot(B, B)), 1e-20)); return normalize(N.add(T.mul(k).mul(n.x)).add(B.mul(k).mul(n.y))); })();
