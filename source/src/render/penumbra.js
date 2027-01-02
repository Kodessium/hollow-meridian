// The soft edge of a shadow. three spreads five looks at random round every point: standing still that is smoothed out over the pictures, walking it is grain. Here a few looks are laid so that together they weigh every point of the shadow picture as a tent would (Ignacio Castaño, The Witness): the same softness, and nothing random in it.
import { Fn, texture, samplerComparison, vec2, floor, float, renderGroup, reference, wgslFn } from 'three/tsl';
const sizes = new WeakMap(), sizeOf = s => { let n = sizes.get(s); if (!n) sizes.set(s, n = reference('mapSize', 'vec2', s).setGroup(renderGroup)); return n; };
/** The same as below in the card's own words: every surface in the sun holds this four times, and as thirty-six single looks it was a quarter of all that had to be written for it */
const told = wide => { const n = wide ? 3 : 2, at = [0, 1, 2].slice(0, n); return wgslFn(`fn tent${n}( t : texture_depth_2d, s : sampler_comparison, uv : vec2<f32>, z : f32, size : vec2<f32> ) -> f32 {
	let at = uv * size + 0.5; let mid = floor( at ); let f = at - mid; let one = 1.0 / size; let base = ( mid - 0.5 ) * one;
	${wide ? 'let w0 = f * -3.0 + 4.0; let w1 = vec2<f32>( 7.0 ); let w2 = f * 3.0 + 1.0; let o0 = base + ( ( f * -2.0 + 3.0 ) / w0 - 2.0 ) * one; let o1 = base + ( f + 3.0 ) / 7.0 * one; let o2 = base + ( f / w2 + 2.0 ) * one;' : 'let w0 = f * -2.0 + 3.0; let w1 = f * 2.0 + 1.0; let o0 = base + ( ( 2.0 - f ) / w0 - 1.0 ) * one; let o1 = base + ( f / w1 + 1.0 ) * one;'}
	return ( ${at.map(j => `w${j}.y * ( ${at.map(i => `w${i}.x * textureSampleCompareLevel( t, s, vec2<f32>( o${i}.x, o${j}.y ), z )`).join(' + ')} )`).join(' + ')} ) / ${wide ? '144.0' : '16.0'};
}`); };
/** wide: nine looks over five points by five; otherwise four over three by three */
const tent = (wide, short = told(wide)) => Fn(({ depthTexture, shadowCoord, shadow, depthLayer }, builder) => { if (builder.renderer.backend.isWebGPUBackend && builder.isSampleCompare(depthTexture) && !depthTexture.isArrayTexture) { const t = texture(depthTexture); return short({ t, s: samplerComparison(t), uv: shadowCoord.xy, z: shadowCoord.z, size: sizeOf(shadow) }); }
  const size = sizeOf(shadow), one = vec2(1).div(size), look = (o, w) => { let d = texture(depthTexture, base.add(o.mul(one))); if (depthTexture.isArrayTexture) d = d.depth(depthLayer); return d.compare(shadowCoord.z).mul(w); };
  const at = shadowCoord.xy.mul(size).toVar(), mid = floor(at.add(.5)).toVar(), f = at.add(.5).sub(mid).toVar(), base = mid.sub(.5).mul(one).toVar();
  const w = wide ? [f.mul(-3).add(4), vec2(7), f.mul(3).add(1)] : [f.mul(-2).add(3), f.mul(2).add(1)], o = (wide ? [f.mul(-2).add(3).div(w[0]).sub(2), f.add(3).div(7), f.div(w[2]).add(2)] : [f.negate().add(2).div(w[0]).sub(1), f.div(w[1]).add(1)]).map(v => v.toVar());
  let sum = float(0); for (let j = 0; j < w.length; j++) for (let i = 0; i < w.length; i++) sum = sum.add(look(vec2(o[i].x, o[j].y), w[i].x.mul(w[j].y))); return sum.div(wide ? 144 : 16); });
export const penumbra = { fine: tent(true), plain: tent(false) };
