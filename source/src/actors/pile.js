// SPDX-License-Identifier: MPL-2.0
// Velvet: light among standing fibres. After `pile_glance` in Matsynth's src/shaders/pile.wgsl (https://github.com/xirtus/Matsynth, MPL-2.0), written for three's shading language.
import { float, mix, vec3, dot, max, min, sqrt, exp, pow } from 'three/tsl';
const wide = (way, d, e2) => { const t = dot(way, d); return sqrt(max(t.mul(t).mul(e2.oneMinus()).oneMinus(), 1e-4)); };
/** the share of the light from l that goes to v, times the cosine of l. c = [how wide the fibres stray, how thick they stand, how bright a fibre is]: silk velvet .22, 5, .15; silk thread lying in a satin .2, 9, .26 */
export function glance(c, dye, way, n, v, l, brim = float(0)) { const [stray, thick, gloss] = c, e2 = stray.mul(stray).toVar();
  const nv = max(dot(n, v), brim.mul(.4).add(.035)).toVar(), nl = max(dot(n, l), 1e-4).toVar(), sv = wide(way, v, e2).toVar(), sl = wide(way, l, e2).toVar(), hv = v.add(l), h = hv.div(sqrt(max(dot(hv, hv), 1e-12))).toVar(), t = dot(way, h).toVar();
  const q = t.mul(t).oneMinus().add(t.mul(t).div(e2)).toVar(), d = float(1).div(q.mul(q).mul(stray).mul(Math.PI)), f = pow(dot(v, h).clamp().oneMinus(), 5).mul(.1).add(gloss).toVar(), own = mix(vec3(1), dye.div(max(max(dye.r, dye.g), max(dye.b, 1e-3))), .8) /* light off a dyed fibre has the colour of the dye */;
  const share = nl.div(nv.mul(sl).add(nl.mul(sv))), left = exp(sl.div(nl).add(sv.div(nv)).mul(thick).mul(-.5)).toVar(), mv = min(nv.div(sv), 1).toVar(), ml = min(nl.div(sl), 1).toVar(), r = dye.clamp(0, .98).toVar(), g = r.oneMinus().div(r.add(1)).toVar(), a = g.mul(g).oneMinus();
  const many = mv.mul(2).add(1).div(g.mul(mv.mul(2)).add(1)).mul(ml.mul(2).add(1).div(g.mul(ml.mul(2)).add(1))), body = a.mul(many).mul(f.oneMinus()).mul(sl.mul(sv).div(11.6));
  return body.add(own.mul(f.mul(d).mul(.25))).mul(share.mul(left.oneMinus())).add(r.mul(nl.mul(left).mul(.35 / Math.PI)));
}
