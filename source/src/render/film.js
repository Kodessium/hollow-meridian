// From light to picture: the ACES curve (reference and output transform, fitted), then a print stock kept as a 3D table.
// Four stocks are graded here (day, low sun, night, underground); the table on the card is the mixture the hour asks for.
import * as THREE from 'three/webgpu'; import { Fn, vec3, mat3, float, clamp, max, pow, mix, dot, log2, exp2, texture3D, uniform } from 'three/tsl';
const lum = c => dot(c, vec3(.2126, .7152, .0722));
/** ACES in the fit by Stephen Hill: sRGB -> AP1 with the white point and the desaturation of the RRT, the curve of RRT and ODT, back to sRGB. `power` is contrast round mid grey, `sat` saturation, both on the scene side. */
export const aces = Fn(([col, power, sat]) => {
  const into = mat3(vec3(.59719, .076, .0284), vec3(.35458, .90834, .13383), vec3(.04823, .01566, .83777)), out = mat3(vec3(1.60475, -.10208, -.00327), vec3(-.53108, 1.10813, -.07276), vec3(-.07367, -.00605, 1.07602));
  const c = max(col, vec3(1e-6)).toVar(); c.assign(exp2(log2(c.div(.18)).mul(power)).mul(.18)); c.assign(max(mix(vec3(lum(c)), c, sat), vec3(0)));
  const v = into.mul(c.mul(1.42)).toVar(); v.assign(v.mul(v.add(.0245786)).sub(.000090537).div(v.mul(v.mul(.983729).add(.432951)).add(.238081))); return clamp(out.mul(v), 0, 1); });

const N = 32, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, L = (r, g, b) => .2126 * r + .7152 * g + .0722 * b;
/** one stock, as a function of a display colour 0..1. toe: how far black is lifted and towards what; shoulder: colour of white; mid: gamma per channel; sat; green and blue: where foliage and sky are pushed */
function stock({ toe = [0, 0, 0], white = [1, 1, 1], mid = [1, 1, 1], curve = .1, sat = 1, dense = .2, leaf = 0, sky = 0 }) {
  const D = new Float32Array(N * N * N * 3); let k = 0;
  for (let b = 0; b < N; b++) for (let g = 0; g < N; g++) for (let r = 0; r < N; r++) {
    let c = [r, g, b].map(v => v / (N - 1)); const mx = Math.max(...c), mn = Math.min(...c), ch = mx - mn;
    /* dyes: greens lean to olive, blues to teal, strong colours are denser (darker) than light would be */
    if (ch > 1e-4) { const green = Math.max(0, c[1] - Math.max(c[0], c[2])) / mx, blue = Math.max(0, c[2] - Math.max(c[0], c[1])) / mx; c = [c[0] + leaf * green * mx * .5, c[1] - leaf * green * mx * .12 + sky * blue * mx * .3, c[2] - leaf * green * mx * .25]; const d = 1 - dense * ch * ch; c = c.map(v => v * d); }
    let l = L(...c); const s = sat * (1 - .28 * sm(.8, 1, l)) * (1 - .3 * sm(.14, 0, l)); c = c.map(v => l + (v - l) * s);
    c = c.map((v, i) => { v = Math.min(1, Math.max(0, v)) ** mid[i]; v += (sm(0, 1, v) - v) * curve; return toe[i] + v * (white[i] - toe[i]); });
    for (let i = 0; i < 3; i++) D[k++] = Math.min(1, Math.max(0, c[i])); }
  return D; }
const STOCKS = [
  stock({ toe: [.008, .011, .013], white: [1, .992, .97], mid: [.98, 1, 1.03], curve: .1, sat: 1.02, dense: .16, leaf: .3, sky: .35 }),
  stock({ toe: [.012, .009, .02], white: [1, .982, .93], mid: [.95, 1.005, 1.06], curve: .14, sat: 1.05, dense: .2, leaf: .4, sky: .25 }),
  stock({ toe: [.006, .012, .022], white: [.97, .99, 1], mid: [1.04, 1, .95], curve: .06, sat: .94, dense: .1, leaf: .15, sky: .3 }),
  stock({ toe: [.008, .013, .014], white: [.985, 1, .995], mid: [1.02, .99, 1], curve: .08, sat: .96, dense: .12, leaf: .1, sky: .4 })];
export class Print { constructor() { this.data = new Uint8Array(N * N * N * 4).fill(255); const t = this.tex = new THREE.Data3DTexture(this.data, N, N, N); t.format = THREE.RGBAFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping; t.unpackAlignment = 1; this.w = [0, 0, 0, 0]; this.amount = uniform(1); this.set([1, 0, 0, 0]);
    this.apply = c => mix(c, texture3D(t, c.mul((N - 1) / N).add(.5 / N)).level(0).rgb, this.amount); }
  /** mixes the stocks; does nothing until the mixture has moved */
  set(w) { let d = 0; for (let i = 0; i < 4; i++) d = Math.max(d, Math.abs(w[i] - this.w[i])); if (d < .012) return; this.w = [...w]; const D = this.data; for (let i = 0, j = 0; j < D.length; i += 3, j += 4) for (let c = 0; c < 3; c++) D[j + c] = 255 * (w[0] * STOCKS[0][i + c] + w[1] * STOCKS[1][i + c] + w[2] * STOCKS[2][i + c] + w[3] * STOCKS[3][i + c]) + .5; this.tex.needsUpdate = true; } }
