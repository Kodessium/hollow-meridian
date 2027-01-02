// Parallax occlusion: near the eye, photographed surfaces have the depth of their height maps. The view ray is followed down into the surface,
// what it meets is what is drawn, and a second short ray towards the sun lets the stones and the joints throw their own shadows.
import { Fn, If, Loop, Break, float, vec2, vec3, vec4, int, texture, dot, max, min, mix, smoothstep, property, normalize } from 'three/tsl';
/** share of sunlight that reaches this point of the relief; multiplied into the sun's shadow by the materials that have one */
export const reliefSun = property('float', 'ReliefSun', float(1));
export const relief = { level: 0 };
/** arr: layer array with the height in alpha. at: uv; dx, dy: its derivatives; lay: layer; move: vec2 of uv per metre along (view lateral / view depth); sun: the same for the way to the sun; depth in metres. Returns the uv to draw. */
export const follow = ({ arr, at, dx, dy, lay, move, sun, sunUp, depth }) => Fn(() => { const N = relief.level > 1 ? 16 : 9, M = relief.level > 1 ? 6 : 4, step = move.mul(depth).toVar(), h = u => texture(arr, u).depth(lay).grad(dx, dy).a.oneMinus(), o = vec2(at).toVar(), d = float(0).toVar(), was = float(0).toVar(), gap = h(at).toVar(), found = float(0).toVar();
  Loop(N, ({ i }) => { const t = float(i).add(1).div(N).toVar(), g = h(at.add(step.mul(t))).sub(t).toVar(); If(g.lessThanEqual(0), () => { const k = gap.div(gap.sub(g).max(1e-4)); d.assign(mix(was, t, k)); found.assign(1); Break(); }); was.assign(t); gap.assign(g); }); d.assign(mix(float(1), d, found)); o.assign(at.add(step.mul(d)));
  reliefSun.assign(1); If(sunUp.greaterThan(.05).and(d.greaterThan(.04)), () => { const dark = float(0).toVar(), way = sun.mul(depth).mul(d); Loop(M, ({ i }) => { const t = float(i).add(.7).div(M), over = d.mul(t.oneMinus()).sub(h(o.add(way.mul(t)))); dark.assign(max(dark, over.mul(t.mul(-.5).add(1)))); }); reliefSun.assign(smoothstep(.02, .2, dark).mul(.85).oneMinus()); }); return o; })();
