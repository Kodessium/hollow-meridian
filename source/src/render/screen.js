// Screen-space light. After each frame two half-resolution passes look at its depth, surface and colour buffers and work out, per pixel:
//   A  ambient visibility, sun contact shadow, shadow of the lamps, distance
//   B  traced reflections (radiance x coverage)
//   C  light bounced from nearby surfaces, shadow of the lamp that is mirrored here
// Materials read the result in the next frame, reprojected to where the surface was, and use it inside their own lighting: occlusion dims only
// ambient light, contact shadows dim only the light they belong to, reflections replace only what they cover. WebGPU only.
import * as THREE from 'three/webgpu';
import { Fn, If, Loop, Break, float, int, vec2, vec3, vec4, ivec2, uv, texture, uniform, uniformArray, property, struct, outputStruct, screenUV, screenCoordinate, velocity, velocityViewZ, positionView, normalize, dot, cross, reflect, abs, sign, min, max, mix, clamp, cos, sin, acos, sqrt, floor, fract, exp, pow, length, select, renderGroup, normalView, cameraViewMatrix, builtinIndirectSpecularContext, builtinIndirectDiffuseContext, wgslFn } from 'three/tsl';
import { U } from './common.js'; import { maps } from './lampshade.js'; import { MAP, SOFT } from './lampmap.js'; import { BODIES, PIECES, ball, from, to } from './lampbody.js';
/** compile-time switches, set once from the quality preset before any material exists */
export const feat = { on: false, gi: true, ssr: true, slices: 2, steps: 4, rays: 22, scale: .5 };
const HF = THREE.HalfFloatType, target = name => { const t = new THREE.RenderTarget(8, 8, { type: HF, count: 3, depthBuffer: false }); t.textures.forEach((x, i) => { x.name = name + i; x.minFilter = x.magFilter = THREE.LinearFilter; }); return t; };
const out = target('light'), raw = target('raw'), old = target('old'); for (const t of [out, raw, old]) for (const x of t.textures) x.loadOnly = true;
/** the finished picture of a moment ago, and how the eye stood then: what glass and water mirror is seen in it as it looks, with its own glass, its lamps and its reflections */
export const late = new THREE.RenderTarget(8, 8, { type: HF, depthBuffer: false }), lateEye = uniform(new THREE.Matrix4()).setGroup(renderGroup); late.texture.name = 'A moment ago'; const lateMap = texture(late.texture);
export const mirrored = p => { const c = lateEye.mul(vec4(p, 1)).toVar(), u = c.xy.div(c.w.max(1e-4)).mul(vec2(.5, -.5)).add(.5); return min(lateMap.sample(clamp(u, vec2(.001), vec2(.999))).level(0).rgb, vec3(12)); };
/** called when a picture is finished */
export function keepLate(renderer, map, camera) { const { width, height } = map.image; if (late.width !== width || late.height !== height || late.texture.type !== map.type) { late.texture.type = map.type; late.setSize(width, height); } renderer.copyTextureToTexture(map, late.texture); lateEye.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); }
export const buffers = out; export const scrSize = uniform(new THREE.Vector2(8, 8)).setGroup(renderGroup), histOn = uniform(0).setGroup(renderGroup), frameNo = uniform(0).setGroup(renderGroup);
/** what the material currently being shaded received from the screen; whole and unlit when it never asked */
export const scA = property('vec4', 'ScreenA', vec4(1)), scB = property('vec4', 'ScreenB', vec4(0)), scC = property('vec4', 'ScreenC', vec4(0)), /** how much of the shine of the lamps is left */ scS = property('float', 'ScreenS', float(1));
/** a face that sun or lamps do not reach has nothing to say about their shadow (it holds -1): counted as unshaded, the dark side of a barrel lent its answer to the floor at its foot, and a bright line ran round everything that stood in a room */
const says = a => vec3(1, a.y.greaterThanEqual(0).select(float(1), float(0)), a.z.greaterThanEqual(0).select(float(1), float(0)));
/** floor or wall: where the two meet both are equally far away, and at half the size of the picture only this keeps the answer of the one from the other. It is kept as the sign of the ambient visibility. up: the vertical, as the eye has it */
const level = (n, up) => abs(dot(n, up)).greaterThan(.7).select(float(1), float(-1)), alike = (a, side) => a.x.mul(side).greaterThan(0).select(float(1), float(.03));
const FAR = 6e4, ign = (p, k) => fract(fract(dot(p.add(k.mul(5.588238)), vec2(.06711056, .00583715))).mul(52.9829189));
export const octEncode = n => { const s = abs(n.x).add(abs(n.y)).add(abs(n.z)), p = n.xy.div(s); return select(n.z.greaterThanEqual(0), p, abs(p.yx).oneMinus().mul(select(p.greaterThanEqual(0), vec2(1), vec2(-1)))); };
export const octDecode = Fn(([e]) => { const n = vec3(e, abs(e.x).add(abs(e.y)).oneMinus()).toVar(), t = n.z.negate().max(0); n.x.addAssign(select(n.x.greaterThanEqual(0), t.negate(), t)); n.y.addAssign(select(n.y.greaterThanEqual(0), t.negate(), t)); return normalize(n); });

// ------------------------------------------------------------------ reading side (inside every opaque material)
const tA = texture(out.textures[0]), tB = texture(out.textures[1]), tC = texture(out.textures[2]);
/** Written in the card's own words: every surface holds this, and put together piece by piece it was the seventh part of all that had to be written for each of them. A, B, C, S: where the answer goes; p: where this spot was in the picture before, z: how far; side: floor or wall (level); px: the pixel, k: the number of the picture */
const told = () => wgslFn(`fn screenLight( A : ptr<private, vec4<f32>>, B : ptr<private, vec4<f32>>, C : ptr<private, vec4<f32>>, S : ptr<private, f32>, tA : texture_2d<f32>, tB : texture_2d<f32>, tC : texture_2d<f32>, p : vec2<f32>, z : f32, side : f32, px : vec2<f32>, size : vec2<f32>, k : f32, on : f32 ) -> void {
	if ( ! ( on > 0.5 && all( p > vec2<f32>( 0.0 ) ) && all( p < vec2<f32>( 1.0 ) ) ) ) { return; }
	let q = p * size - 0.5; let i0 = floor( q ); let f = q - i0; let hi = size - 1.0; let tol = z * ( z * 0.0016 + 0.03 ) + 0.03; let n = vec2<f32>( 0.06711056, 0.00583715 );
	let r = vec2<f32>( fract( fract( dot( px + k * 5.588238, n ) ) * 52.9829189 ), fract( fract( dot( px.yx + ( k + 17.0 ) * 5.588238, n ) ) * 52.9829189 ) ); let want = floor( f + r );
	var acc = vec3<f32>( 0.0 ); var wv = vec3<f32>( 0.0 ); var sh = vec2<f32>( 0.0 ); var ws = 0.0; var bw = 0.0; var best = vec2<f32>( 0.0 );
	for ( var i = 0; i < 4; i ++ ) {
		let o = vec2<f32>( f32( i & 1 ), f32( i >> 1 ) ); let at = vec2<i32>( clamp( i0 + o, vec2<f32>( 0.0 ), hi ) ); let a = textureLoad( tA, at, 0 ); let glare = textureLoad( tC, at, 0 ).w; let m = mix( 1.0 - f, f, o );
		let w = select( 0.0, m.x * m.y + 0.002, abs( a.w - z ) < tol ); ws += w; let own = select( 0.03, 1.0, a.x * side > 0.0 ); let v = vec3<f32>( 1.0, select( 0.0, 1.0, a.y >= 0.0 ), select( 0.0, 1.0, a.z >= 0.0 ) ) * ( w * own );
		acc += vec3<f32>( abs( a.x ), a.yz ) * v; wv += v; if ( glare >= 0.0 ) { sh += vec2<f32>( glare, 1.0 ) * ( w * own ); }
		let s = ( w + select( 0.0, 2.0, all( want == o ) && w > 0.0 ) ) * own; if ( s > bw ) { bw = s; best = o; }
	}
	if ( ws > 0.004 ) {
		let c = vec2<i32>( clamp( i0 + best, vec2<f32>( 0.0 ), hi ) ); *A = vec4<f32>( select( vec3<f32>( 1.0 ), acc / max( wv, vec3<f32>( 1e-6 ) ), wv > vec3<f32>( 4e-5 ) ), 1.0 );
		${feat.ssr ? '*B = textureLoad( tB, c, 0 );' : ''} ${feat.gi ? '*C = vec4<f32>( textureLoad( tC, c, 0 ).rgb, 0.0 );' : ''} *S = select( ( *A ).z, sh.x / max( sh.y, 1e-6 ), sh.y > 4e-5 ); return;
	}
	/* a place that has only just been uncovered was not there a moment ago: it takes what the same surface received close by. Left in full light, a bright rim ran behind everything that moved */
	var all4 = vec4<f32>( 0.0 ); var near = vec2<f32>( 0.0 );
	for ( var i = 0; i < 14; i ++ ) {
		let j = f32( i ); let an = j * 2.39996 + r.x * 6.2832; let o = i0 + floor( vec2<f32>( cos( an ), sin( an ) ) * ( j * 2.0 + 2.5 ) + 0.5 ); let a = textureLoad( tA, vec2<i32>( clamp( o, vec2<f32>( 0.0 ), hi ) ), 0 );
		if ( abs( a.w - z ) < tol * 3.0 ) { if ( all4.w == 0.0 ) { near = o; } let w = 1.0 / ( j + 1.0 ); let b = vec3<f32>( abs( a.x ), a.yz ); all4 += vec4<f32>( select( b, vec3<f32>( 1.0 ), b < vec3<f32>( 0.0 ) ) * w, w ); }
	}
	if ( all4.w > 0.0 ) { *A = vec4<f32>( all4.xyz / all4.w, 1.0 ); ${feat.gi ? '*C = vec4<f32>( textureLoad( tC, vec2<i32>( clamp( near, vec2<f32>( 0.0 ), hi ) ), 0 ).rgb, 0.0 );' : ''} } else { /* nothing of the kind round about: a gap between things, and those are dim */ *A = vec4<f32>( 0.4, 0.6, 0.6, 1.0 ); }
	*S = ( *A ).z;
}`); let light = null;
const fetchScreen = Fn(() => { scA.assign(vec4(1)); scB.assign(vec4(0)); scC.assign(vec4(0)); scS.assign(1); light ??= told();
  light({ A: scA, B: scB, C: scC, S: scS, tA, tB, tC, p: screenUV.sub(velocity.mul(vec2(.5, -.5))), z: positionView.z.sub(velocityViewZ).negate(), side: level(normalView, cameraViewMatrix.mul(vec4(0, 1, 0, 0)).xyz), px: screenCoordinate.xy, size: scrSize, k: frameNo, on: histOn }).toStack();
}, 'void');
/** connects a material: its ambient visibility gains the screen's, its reflections and bounce light come from the scene around it */
export function useScreen(m, ao, soft) {
  m.aoNode = Fn(() => { fetchScreen(); /* what light passes through is shaded less by what stands before it */ if (soft) { scA.assign(mix(scA, vec4(1), soft)); scS.assign(mix(scS, float(1), soft)); } return scA.x.mul(ao ?? 1); })();
  let c = null; if (feat.ssr) c = builtinIndirectSpecularContext(scB, c); if (feat.gi) c = builtinIndirectDiffuseContext(scC, c); if (c) m.contextNode = c;
}

// ------------------------------------------------------------------ writing side
const LAMPS = 12, lampP = uniformArray(Array.from({ length: LAMPS }, () => new THREE.Vector4(0, -9e3, 0, 1))), lampI = uniformArray(new Array(LAMPS).fill(0)), lampM = uniformArray(new Array(LAMPS).fill(-1)), shades = texture(maps), balls = uniformArray(ball), pieceA = uniformArray(from), pieceB = uniformArray(to);
const Out = struct({ a: 'vec4', b: 'vec4', c: 'vec4' }, 'ScreenOut');
export class ScreenLight {
  constructor(renderer, camera, scenePass, colour) {
    this.renderer = renderer; this.camera = camera; this.pass = scenePass; this.colour = colour;
    const u = this.u = { size: uniform(new THREE.Vector2(8, 8)), proj: uniform(new THREE.Vector4(1, 1, 1, 1)), nf: uniform(new THREE.Vector2(.1, 1000)), view: uniform(new THREE.Matrix4()), world: uniform(new THREE.Matrix4()), prev: uniform(new THREE.Matrix4()), sun: uniform(new THREE.Vector3(0, 1, 0)), sunOn: uniform(0), fresh: uniform(1), k: frameNo };
    const T = n => texture(scenePass.getTexture(n)), depth = T('depth'), surf = T('normal'), vel = T('velocity');
    const dist = d => u.nf.x.mul(u.nf.y).div(d.mul(u.nf.y.sub(u.nf.x)).add(u.nf.x)), cell = p => ivec2(clamp(p.mul(u.size), vec2(0), u.size.sub(1)));
    const zAt = p => dist(depth.load(cell(p)).r), snap = p => floor(p.mul(u.size)).add(.5).div(u.size), place = (p, z) => vec3(p.x.mul(2).sub(1).mul(u.proj.x).mul(z), p.y.mul(-2).add(1).mul(u.proj.y).mul(z), z.negate()), project = v => vec2(v.x.mul(u.proj.z), v.y.mul(u.proj.w).negate()).div(v.z.negate()).mul(.5).add(.5);
    const inside = p => p.greaterThan(0).all().and(p.lessThan(1).all());
    /** short march toward a light: how much of it something close by blocks */
    const block = Fn(([P, L, len, jit, thick]) => {
      const hit = float(0).toVar(), N = 9;
      Loop(N, ({ i }) => {
        const t = float(i).add(jit).div(N), s = t.mul(t.mul(.6).add(.4)), q = P.add(L.mul(len.mul(s))).toVar(), p = project(q).toVar();
        If(inside(p).not().or(q.z.greaterThan(-.05)), () => { Break(); });
        const dz = q.z.negate().sub(zAt(p)).toVar();
        If(dz.greaterThan(q.z.negate().mul(.0012).add(.004)).and(dz.lessThan(thick)), () => { hit.assign(s.mul(s).oneMinus()); Break(); });
      });
      return hit.oneMinus();
    });
    /** whether a lamp shines as far as a point, by its own map of what stands about it and past the bodies round about; P: the point, v: from there to the lamp, k: which lamp, j: two chances, which make the edge soft */
    const shines = Fn(([P, v, l, k, j]) => {
      const lit = float(1).toVar(), m = lampM.element(k).toVar();
      If(m.greaterThanEqual(0), () => {
        const e = octEncode(u.world.mul(vec4(v.negate(), 0)).xyz.div(l)).mul(.5).add(.5).mul(MAP).add(j.sub(.5).mul(SOFT)).toVar(), t = shades.load(ivec2(clamp(e, vec2(0), vec2(MAP - 1)))).depth(int(m)).r.toVar();
        lit.assign(select(t.greaterThan(.998).or(l.lessThan(t.mul(t).mul(lampP.element(k).w).add(.03))), float(1), float(0)));
      });
      If(lit.greaterThan(0), () => {
        const X = u.world.mul(vec4(P, 1)).xyz.toVar(), D = lampP.element(k).xyz.add(vec3(j.x.sub(.5), j.y.sub(.5), j.x.add(j.y).sub(1)).mul(.14)).sub(X).toVar(), dd = dot(D, D).max(1e-4).toVar();
        Loop({ start: 0, end: BODIES, name: 'b' }, ({ b }) => {
          const c = balls.element(b).toVar(); If(c.w.lessThanEqual(0), () => { Break(); });
          const w = c.xyz.sub(X).toVar(); If(length(w.sub(D.mul(clamp(dot(w, D).div(dd), 0, 1)))).lessThan(c.w), () => {
            Loop({ start: 0, end: PIECES, name: 'q' }, ({ q }) => {
              const n = b.mul(PIECES).add(q), a = pieceA.element(n).toVar(), E = pieceB.element(n).xyz.sub(a.xyz).toVar(), R = X.sub(a.xyz).toVar(), e = dot(E, E).max(1e-5).toVar(), f = dot(E, R).toVar(), g = dot(D, R).toVar(), h = dot(D, E).toVar();
              const s0 = clamp(h.mul(f).sub(g.mul(e)).div(dd.mul(e).sub(h.mul(h)).max(1e-6)), 0, 1), t = clamp(h.mul(s0).add(f).div(e), 0, 1).toVar(), s = clamp(h.mul(t).sub(g).div(dd), 0, 1).toVar();
              /* what lies on the piece itself is not in its shadow */ If(length(R.add(D.mul(s)).sub(E.mul(t))).lessThan(a.w).and(s.mul(l).greaterThan(a.w.add(.05))), () => { lit.assign(0); Break(); });
            });
          });
          If(lit.lessThanEqual(0), () => { Break(); });
        });
      });
      return lit;
    });
    const trace = Fn(() => {
      const p = snap(uv()).toVar(), c = cell(p), d = depth.load(c).r.toVar(), A = vec4(1, -1, -1, FAR).toVar(), B = vec4(0).toVar(), C = vec4(0, 0, 0, -1).toVar();
      If(d.greaterThan(0), () => {
        const z = dist(d).toVar(), P = place(p, z).toVar(), s = surf.load(c).toVar(), N = octDecode(s.xy).toVar(), V = normalize(P.negate()).toVar(), rough = s.z;
        const n1 = ign(screenCoordinate.xy, u.k).toVar(), n2 = ign(screenCoordinate.yx.add(31), u.k.add(9)).toVar(), n3 = fract(n1.mul(7.13).add(n2.mul(3.7))).toVar(), lift = N.mul(z.mul(.0016).add(.004));
        A.w.assign(z);
        // ---- ambient visibility and first-bounce light: slices of the hemisphere swept for their horizon
        If(z.lessThan(150), () => {
          const S = feat.slices, K = feat.steps, R = z.mul(.012).add(1.35), ru = clamp(R.mul(u.proj.w).mul(.5).div(z), u.size.y.reciprocal().mul(5), .24).toVar(), asp = u.size.y.div(u.size.x), vis = float(0).toVar(), gi = vec3(0).toVar();
          Loop(S, ({ i }) => {
            const a = float(i).add(n1).mul(Math.PI / S), dir = vec2(cos(a), sin(a)).toVar(), D = vec3(dir, 0), X = normalize(D.sub(V.mul(dot(D, V)))).toVar(), M = cross(X, V).toVar(), pn = N.sub(M.mul(dot(N, M))).toVar(), pl = length(pn).max(1e-4).toVar(), cg = clamp(dot(pn, V).div(pl), -1, 1), g = sign(dot(pn, X)).mul(acos(cg)).toVar(), hz = vec2(0).toVar();
            Loop({ start: 0, end: 2, name: 'e' }, ({ e }) => {
              const sd = float(e).mul(2).sub(1), h = float(-1).toVar(), flat = sd.negate().mul(sin(g)).toVar(); /* cosine of the surface's own horizon on this side */
              Loop({ start: 0, end: K, name: 'k' }, ({ k }) => {
                const t = float(k).add(n2).div(K).toVar(), o = snap(p.add(vec2(dir.x.mul(asp), dir.y.negate()).mul(sd.mul(ru).mul(t.mul(t).mul(.85).add(t.mul(.15)))))).toVar();
                If(inside(o).not(), () => { Break(); });
                const q = place(o, zAt(o)).sub(P).toVar(), l2 = dot(q, q).max(1e-5).toVar(), w = q.div(sqrt(l2)).toVar(), hc = mix(float(-1), dot(w, V), clamp(l2.div(R.mul(R)).oneMinus(), 0, 1)).toVar();
                If(hc.greaterThan(h), () => {
                  if (feat.gi) { const L = min(this.colour.sample(o).level(0).rgb, vec3(5)); gi.addAssign(L.mul(max(dot(N, w).sub(.05), 0)).mul(hc.sub(max(h, flat)).max(0))); }
                  h.assign(hc);
                });
              });
              const ha = sd.mul(acos(clamp(h, -1, 1)));
              hz.addAssign(select(e.equal(0), vec2(ha, 0), vec2(0, ha)));
            });
            const h1 = g.add(hz.x.sub(g).max(-Math.PI / 2)), h2 = g.add(hz.y.sub(g).min(Math.PI / 2)), arc = h => h.mul(2).sub(g).cos().negate().add(cos(g)).add(h.mul(2).mul(sin(g))).mul(.25);
            vis.addAssign(pl.mul(arc(h1).add(arc(h2))));
          });
          const fade = z.sub(90).div(60).clamp(0, 1);
          /* what stands on something is held to it by the dark line where the two meet: a little more of it than the few samples find */ A.x.assign(mix(pow(clamp(vis.div(S), .02, 1), 1.55), float(1), fade));
          const g1 = gi.div(S).mul(Math.PI * .52).toVar(); C.xyz.assign(mix(vec3(dot(g1, vec3(.3, .55, .15))), g1, .7).mul(fade.oneMinus())); /* held back: the picture it samples already contains last frame's bounce */
        });
        A.x.mulAssign(level(N, u.view.mul(vec4(0, 1, 0, 0)).xyz));
        // ---- sun (or moon): fine contact the cascades are too coarse to hold, and everything beyond their reach
        If(u.sunOn.greaterThan(0).and(dot(N, u.sun).greaterThan(0)), () => { const len = z.mul(.035).add(.16).min(9); A.y.assign(block(P.add(lift), u.sun, len, n3, len.mul(.45).add(z.mul(.008)).add(.03))); });
        // ---- lamps: one is chosen per pixel in proportion to how much it lights the point, so the average is exact. The shine of a polished floor comes from another lamp than most of its light, and has its own choice: with one mean for both, a barrel right before a lamp let two thirds of its glare through
        const tot = float(0).toVar(), rnd = n2.toVar(), pick = vec3(0).toVar(), which = int(0).toVar(), tot2 = float(0).toVar(), rnd2 = fract(n3.add(n1.mul(3.1))).toVar(), pick2 = vec3(0).toVar(), which2 = int(0).toVar(), al2 = rough.mul(rough).max(.02).toVar(), a2 = al2.mul(al2).toVar(), polished = rough.lessThan(.85).toVar(), choice = vec2(n3, fract(n1.add(n2.mul(5.3)))).toVar();
        Loop(LAMPS, ({ i }) => {
          const l = lampP.element(i), v = u.view.mul(vec4(l.xyz, 1)).xyz.sub(P).toVar(), l2 = dot(v, v).toVar(), win = clamp(l2.div(l.w.mul(l.w)).oneMinus(), 0, 1), w = lampI.element(i).mul(win.mul(win)).div(l2.add(.05)).mul(max(dot(N, v).div(sqrt(l2)), 0)).toVar();
          If(w.greaterThan(0), () => { tot.addAssign(w); const r = w.div(tot).toVar(); If(rnd.lessThan(r), () => { pick.assign(v); which.assign(i); rnd.divAssign(r); }).Else(() => { rnd.assign(rnd.sub(r).div(r.oneMinus().max(1e-4))); });
            If(polished, () => { const nh = max(dot(N, normalize(v.div(sqrt(l2)).add(V))), 0), q = nh.mul(nh).mul(a2.sub(1)).add(1).toVar(), s = w.mul(a2).div(q.mul(q)).toVar(); tot2.addAssign(s); const r2 = s.div(tot2.max(1e-9)).toVar(); If(rnd2.lessThan(r2), () => { pick2.assign(v); which2.assign(i); rnd2.divAssign(r2); }).Else(() => { rnd2.assign(rnd2.sub(r2).div(r2.oneMinus().max(1e-4))); }); });
          });
        });
        If(tot.greaterThan(.002), () => { A.z.assign(1); const l = length(pick).toVar(), reach = min(l.sub(.32), z.mul(.05).add(1)).toVar(); A.z.assign(shines(P, pick, l, which, choice)); If(reach.greaterThan(.06).and(A.z.greaterThan(0)), () => { A.z.assign(block(P.add(lift), pick.div(l), reach, n1, float(.16).add(z.mul(.012)))); }); });
        If(tot2.greaterThan(1e-5), () => { const l = length(pick2).toVar(), reach = min(l.sub(.32), z.mul(.05).add(1)).toVar(); C.w.assign(shines(P, pick2, l, which2, choice.yx)); If(reach.greaterThan(.06).and(C.w.greaterThan(0)), () => { C.w.assign(block(P.add(lift), pick2.div(l), reach, n2, float(.16).add(z.mul(.012)))); }); });
        // ---- reflections
        if (feat.ssr) If(rough.lessThan(.56).and(z.lessThan(400)), () => {
          const al = rough.mul(rough).toVar(), e1 = n3.mul(.82), ct = sqrt(e1.oneMinus().div(al.mul(al).sub(1).mul(e1).add(1))), st = sqrt(ct.mul(ct).oneMinus().max(0)), ph = n1.mul(Math.PI * 2), t0 = normalize(cross(N, select(abs(N.y).lessThan(.9), vec3(0, 1, 0), vec3(1, 0, 0)))), H = t0.mul(cos(ph).mul(st)).add(cross(N, t0).mul(sin(ph).mul(st))).add(N.mul(ct)), R0 = reflect(V.negate(), normalize(H)).toVar(), Rn = reflect(V.negate(), N), R = normalize(select(dot(R0, N).greaterThan(.02), R0, Rn)).toVar();
          const O = P.add(lift.mul(1.5)).toVar(), far = z.mul(.9).add(12).min(120).toVar(); far.assign(select(R.z.greaterThan(0), min(far, z.sub(.12).div(R.z.max(1e-4))), far));
          const E = O.add(R.mul(far)).toVar(), k0 = O.z.negate().reciprocal().toVar(), k1 = E.z.negate().reciprocal().toVar(), a0 = project(O).toVar(), a1 = project(E).toVar(), over = max(abs(a1.x.sub(.5)), abs(a1.y.sub(.5))).max(.5001), cut = select(over.greaterThan(.5001), min(float(1), float(1).div(over.mul(2)).add(.35)), float(1)).toVar();
          const N2 = feat.rays, prev = float(0).toVar(), hit = float(-1).toVar();
          Loop(N2, ({ i }) => {
            const f = float(i).add(n2).div(N2), t = f.mul(f.mul(.55).add(.45)).mul(cut).toVar(), o = mix(a0, a1, t).toVar();
            If(inside(o).not(), () => { Break(); });
            const rz = mix(k0, k1, t).reciprocal().toVar(), dz = rz.sub(zAt(o)).toVar(), step = rz.sub(mix(k0, k1, prev).reciprocal()).abs();
            If(dz.greaterThan(rz.mul(.0008)).and(dz.lessThan(step.mul(1.2).add(rz.mul(.012)).add(.05))), () => { hit.assign(t); Break(); });
            prev.assign(t);
          });
          If(hit.greaterThan(0), () => {
            const lo = prev.toVar(), hi = hit.toVar(); Loop(4, () => { const m = lo.add(hi).mul(.5).toVar(); If(mix(k0, k1, m).reciprocal().greaterThan(zAt(mix(a0, a1, m))), () => { hi.assign(m); }).Else(() => { lo.assign(m); }); });
            const o = mix(a0, a1, hi).toVar(), back = dot(octDecode(surf.load(cell(o)).xy), R), e = min(min(o.x, o.x.oneMinus()), min(o.y, o.y.oneMinus())), L = this.colour.sample(o).level(0).rgb, cov = clamp(e.mul(12), 0, 1).mul(clamp(rough.sub(.56).negate().mul(8), 0, 1)).mul(clamp(back.negate().mul(4).add(1), 0, 1));
            B.assign(vec4(min(L, vec3(12)).mul(cov), cov));
          });
        });
      });
      return Out(A, B, C);
    });
    const quad = fn => { const m = new THREE.NodeMaterial(), r = fn(); m.fragmentNode = outputStruct(r.get('a'), r.get('b'), r.get('c')); m.depthTest = m.depthWrite = false; return new THREE.QuadMesh(m); };
    this.q1 = quad(trace); this.q1.name = 'Screen light / trace';
    // ---- accumulation: an edge-aware 3x3 of the new samples, blended into last frame's answer wherever that still belongs to the same surface
    const R0 = raw.textures.map(t => texture(t)), O0 = old.textures.map(t => texture(t)), res = scrSize;
    const settle = Fn(() => {
      const p = uv().toVar(), c = ivec2(p.mul(res)), hi = res.sub(1), a0 = R0[0].load(c).toVar(), z = a0.w.toVar(), A = a0.toVar(), B = R0[1].load(c).toVar(), C = R0[2].load(c).toVar();
      If(z.lessThan(FAR * .9), () => {
        const side = a0.x.greaterThan(0).select(float(1), float(-1)).toVar(), sa = vec3(0).toVar(), s2 = vec3(0).toVar(), sb = vec4(0).toVar(), sc = vec3(0).toVar(), wv = vec3(0).toVar(), gl = vec2(0).toVar(), ws = float(0).toVar(), wl = float(0).toVar(), bl = B.toVar(), bh = B.toVar(), ch = vec3(0).toVar(), tol = z.mul(z.mul(.001).add(.02)).add(.02);
        for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
          const q = ivec2(clamp(vec2(c).add(vec2(x, y)), vec2(0), hi)), a = R0[0].load(q).toVar(), b = R0[1].load(q).toVar(), g4 = R0[2].load(q).toVar(), g = g4.rgb, w = a.w.sub(z).abs().lessThan(tol).select(float(x && y ? .6 : x || y ? .8 : 1), float(0)).mul(alike(a, side)).toVar(), k = w.div(max(b.r, max(b.g, b.b)).add(1)).toVar();
          const v = says(a).mul(w).toVar(); a.x.assign(abs(a.x)); sa.addAssign(a.xyz.mul(v)); s2.addAssign(a.xyz.mul(a.xyz).mul(v)); wv.addAssign(v); sb.addAssign(b.mul(k)); sc.addAssign(g.mul(w)); If(g4.w.greaterThanEqual(0), () => { gl.addAssign(vec2(g4.w, 1).mul(w)); }); ws.addAssign(w); wl.addAssign(k); bl.assign(min(bl, b)); bh.assign(max(bh, b)); ch.assign(max(ch, g.mul(w)));
        }
        const known = wv.greaterThan(1e-3).toVar(), m = sa.div(wv.max(1e-4)).toVar(), dev = sqrt(max(s2.div(wv.max(1e-4)).sub(m.mul(m)), 0)).mul(vec3(1.1, 1.1, 1.8)).add(vec3(.03, .03, .06)); /* one lamp of many is looked at in each picture, and more of the past is needed for a quiet mean */ A.assign(vec4(select(known, m, vec3(-1)), z)); B.assign(sb.div(wl)); const shine = gl.y.greaterThan(1e-3).toVar(), gm = gl.x.div(gl.y.max(1e-4)).toVar(), gd = sqrt(max(gm.mul(gm.oneMinus()), 0)).mul(1.8).add(.06).toVar(); C.assign(vec4(sc.div(ws), select(shine, gm, float(-1))));
        const v = vel.load(cell(p)).xy.mul(vec2(.5, -.5)), h = p.sub(v).toVar(), wp = u.world.mul(vec4(place(p, z), 1)), ez = u.prev.mul(wp).z.negate().toVar();
        If(inside(h).and(u.fresh.lessThan(.5)), () => {
          const q = h.mul(res).sub(.5).toVar(), i0 = floor(q).toVar(), f = q.sub(i0).toVar(), oa = vec3(0).toVar(), ob = vec4(0).toVar(), oc = vec3(0).toVar(), ov = vec3(0).toVar(), og = vec2(0).toVar(), ow = float(0).toVar();
          for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const t = ivec2(clamp(i0.add(vec2(x, y)), vec2(0), hi)), a = O0[0].load(t).toVar(), w = (x ? f.x : f.x.oneMinus()).mul(y ? f.y : f.y.oneMinus()).mul(min(a.w.sub(ez).abs(), a.w.sub(z).abs() /* aboard a train or a horse the surface keeps its distance instead of its place */).lessThan(tol.mul(1.6).add(.03)).select(float(1), float(0))).mul(alike(a, side)).toVar(); const k = says(a).mul(w).toVar(); a.x.assign(abs(a.x)); oa.addAssign(a.xyz.mul(k)); ov.addAssign(k); ob.addAssign(O0[1].load(t).mul(w)); const o4 = O0[2].load(t).toVar(); oc.addAssign(o4.rgb.mul(w)); If(o4.w.greaterThanEqual(0), () => { og.addAssign(vec2(o4.w, 1).mul(w)); }); ow.addAssign(w); }
          If(ow.greaterThan(.06), () => { const move = clamp(length(v.mul(u.size)).div(40), 0, 1); const was = select(ov.greaterThan(.02), oa.div(ov.max(1e-4)), m); A.xyz.assign(select(known, mix(clamp(was, m.sub(dev), m.add(dev)), m, move.mul(.1).add(.085)), vec3(-1))); B.assign(mix(clamp(ob.div(ow), bl, bh), B, move.mul(.16).add(.11))); C.xyz.assign(mix(min(oc.div(ow), ch.mul(1.5).add(.02)), C.rgb, move.mul(.08).add(.06))); If(shine.and(og.y.greaterThan(.02)), () => { C.w.assign(mix(clamp(og.x.div(og.y), gm.sub(gd), gm.add(gd)), gm, move.mul(.1).add(.085))); }); });
        });
        A.x.mulAssign(side);
      });
      return Out(A, B, C);
    });
    this.q2 = quad(settle); this.q2.name = 'Screen light / settle'; this.resize();
  }
  resize() { const s = this.renderer.getDrawingBufferSize(new THREE.Vector2()), w = Math.max(8, s.x * feat.scale | 0), h = Math.max(8, s.y * feat.scale | 0); if (w === out.width && h === out.height) return; for (const t of [out, raw, old]) t.setSize(w, h); scrSize.value.set(w, h); this.u.fresh.value = 1; histOn.value = 0; this.wait = 2; }
  /** strongest lamps near the eye, from the live light pool */
  lamps(list) { const c = this.camera.position, L = []; for (const l of list) { if (!l.visible || l.intensity <= .01) continue; const e = l.matrixWorld.elements, d = Math.hypot(e[12] - c.x, e[13] - c.y, e[14] - c.z), k = l.intensity * Math.max(l.color.r, l.color.g, l.color.b); if (d < l.distance + 14) L.push([k / (d * d + 6), l, k]); } L.sort((a, b) => b[0] - a[0]); for (let i = 0; i < LAMPS; i++) { const x = L[i]; if (x) { const e = x[1].matrixWorld.elements; lampP.array[i].set(e[12], e[13], e[14], x[1].distance || 30); lampI.array[i] = x[2]; lampM.array[i] = x[1].userData.map ?? -1; } else lampI.array[i] = 0; } }
  render(sunLevel) { const R = this.renderer, C = this.camera, u = this.u, rt = this.pass.renderTarget, P = C.projectionMatrix.elements; u.size.value.set(rt.width, rt.height); u.proj.value.set(1 / P[0], 1 / P[5], P[0], P[5]); u.nf.value.set(C.near, C.far); u.view.value.copy(C.matrixWorldInverse); u.world.value.copy(C.matrixWorld); if (!this.was) { this.was = C.matrixWorldInverse.clone(); } u.prev.value.copy(this.was); u.sun.value.copy(U.sunDir.value).transformDirection(C.matrixWorldInverse); u.sunOn.value = sunLevel; frameNo.value = (frameNo.value + 1) % 64;
    const keep = R.getRenderTarget(); R.setRenderTarget(raw); this.q1.render(R); R.setRenderTarget(out); this.q2.render(R); R.setRenderTarget(keep); for (let i = 0; i < 3; i++) R.copyTextureToTexture(out.textures[i], old.textures[i]); this.was.copy(C.matrixWorldInverse); if (this.wait > 0) this.wait--; else { u.fresh.value = 0; histOn.value = 1; } }
  /** other cameras (mirrors, portraits) must not read this one's screen */
  static away(fn) { const h = histOn.value; histOn.value = 0; try { return fn(); } finally { histOn.value = h; } }
}
