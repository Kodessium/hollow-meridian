// Shared uniforms, texture arrays and shading helpers used by every material.
import * as THREE from 'three/webgpu';
import { velocity, uniform, texture, vec2, vec3, vec4, float, int, Fn, positionWorld, normalWorld, cameraPosition, normalize, max, min, mix, smoothstep, clamp, exp, length, dot, abs, fract, floor, sin, cos, pow, renderGroup, positionPrevious, positionLocal, uniformArray, Loop, If, attribute, varying, time, ivec2, textureLoad, asin, atan, sqrt, saturate, step, mrt, normalView, roughness } from 'three/tsl';
import { HALF, WORLD } from '../world/layout.js'; import { TERRAIN_LAYERS, ARCH_LAYERS } from '../core/layers.js';
const HF = THREE.HalfFloatType;
/** the light up where the clouds are, for the processor only: the sun stays with them for a while after it has left the ground */
export const high = { sun: true, light: new THREE.Color() };
export const U = { time: uniform(0), sunDir: uniform(new THREE.Vector3(.4, .6, .3)), skySun: uniform(new THREE.Vector3(.4, .6, .3)), moonDir: uniform(new THREE.Vector3(-.4, .6, -.3)), sunColor: uniform(new THREE.Color(1, 1, 1)), night: uniform(0), wind: uniform(new THREE.Vector3(1, 0, .3)), gust: uniform(.4), blow: uniform(new THREE.Vector2()), /* where the clouds are when a game begins: chosen for the sky over the street behind the title */ drift: uniform(new THREE.Vector2(3000, 9000)), wet: uniform(0), dust: uniform(.1), rain: uniform(0), flakes: uniform(0), snow: uniform(0), veil: uniform(0), overcast: uniform(1.6), cloud: uniform(.35), fogDensity: uniform(1), lab: uniform(0), camPos: uniform(new THREE.Vector3()), ambient: uniform(1), snowLine: uniform(560), sunLight: uniform(new THREE.Color(1, 1, 1)), lamp: uniform(0), inside: uniform(0), glitch: uniform(0), roomLight: uniform(new THREE.Color(.09, .09, .09)) };
for (const k in U) U[k].setGroup(renderGroup); // one shared write per pass instead of one per object
export const tex = { hdri: null, skyLUT: null, sunShadow: null, noise: null, terrain: null, arch: null, fieldH: null, fieldN: null, fieldM: null };
/** how far the lamps indoors count: at night they are all there is, by day the windows outshine them */
export const lampsNow = () => .16 + 1.44 * Math.max(U.night.value, U.lamp.value);
// ------------------------------------------------------------------ loaders

// ------------------------------------------------------------------ shader helpers
export const worldUV = p => p.xz.add(HALF).div(WORLD);
export const noise = (uv, lod) => lod === undefined ? texture(tex.noise, uv) : texture(tex.noise, uv).level(lod);
export const hash12 = Fn(([p]) => { const q = fract(vec3(p.x, p.y, p.x).mul(.1031)).toVar(); q.addAssign(dot(q, q.yzx.add(33.33))); return fract(q.x.add(q.y).mul(q.z)); });
/** bilinear height fetch for vertex shaders */
export const terrainHeight = Fn(([xz]) => { const f = clamp(xz.add(HALF).div(2).sub(.5), 0, 4094.99).toVar(), i = floor(f).toVar(), u = f.sub(i).toVar(), a = ivec2(i); const t = o => textureLoad(texture(tex.fieldH), a.add(o)).r; return mix(mix(t(ivec2(0, 0)), t(ivec2(1, 0)), u.x), mix(t(ivec2(0, 1)), t(ivec2(1, 1)), u.x), u.y); });
export const skyUV = d => vec2(atan(d.z, d.x).div(Math.PI * 2).add(.5), sqrt(abs(asin(clamp(d.y, -1, 1))).div(Math.PI / 2)).mul(step(0, d.y).mul(2).sub(1)).mul(.5).add(.5));
export const skyRadiance = d => texture(tex.skyLUT, skyUV(d)).level(0).rgb;
/** colour of dust in the air: tan in a light haze, brown when a storm carries it */
export const dustTint = (sky, mu) => mix(sky, mix(vec3(.86, .62, .42).mul(1.25), vec3(.78, .47, .25).mul(1.02), smoothstep(.25, 1.2, U.dust)).mul(dot(sky, vec3(.33))), mix(float(.62), float(.94), smoothstep(.25, 1.2, U.dust))).add(U.sunColor.mul(pow(mu, 9).mul(.05)));
/** the same for driven snow: the light of the sky from all sides */
export const snowAir = sky => dot(sky, vec3(.3, .5, .2)).mul(vec3(1.04, 1.1, 1.17));
/** where the clouds gather, for the sky and for their shadows on the ground; q travels with the wind */
export const coverOf = Fn(([q, cloud]) => clamp(noise(q.div(26000), 0).a.sub(float(.94).sub(smoothstep(0, 1, cloud).mul(1.25))).div(.34), 0, 1)), cloudCover = q => coverOf(q, U.cloud);
export const cloudShadow = Fn(([p]) => { const h = p.xz.add(U.sunDir.xz.div(max(U.sunDir.y, .18)).mul(float(1900).sub(p.y))); return smoothstep(.3, .8, cloudCover(h.sub(U.drift))).mul(.8).oneMinus(); });
export const terrainShade = Fn(([p]) => { const uv = p.xz.add(HALF).div(WORLD); const s = texture(tex.sunShadow, uv).level(0).r; return smoothstep(-1.5, 5, p.y.sub(s)); });
/** interior volumes: axis-aligned in a rotated frame. a=(cx,cz,cos,sin) b=(hx,hz,y0,y1) */
export const ROOMS = 14, roomA = uniformArray(Array.from({ length: ROOMS }, () => new THREE.Vector4(0, 0, 1, 0))).setGroup(renderGroup), roomB = uniformArray(Array.from({ length: ROOMS }, () => new THREE.Vector4(0, 0, -9e3, -9e3))).setGroup(renderGroup);
export const skyVis = Fn(([p]) => { const v = float(1).toVar(); Loop(ROOMS, ({ i }) => { const a = roomA.element(i), b = roomB.element(i), d = p.xz.sub(a.xy), q = vec2(d.x.mul(a.z).add(d.y.mul(a.w)), d.y.mul(a.z).sub(d.x.mul(a.w))); const side = min(b.x.sub(abs(q.x)), b.y.sub(abs(q.y))), up = min(p.y.sub(b.z), b.w.sub(p.y)); v.mulAssign(smoothstep(-.3, -.03, side).mul(smoothstep(-.3, -.03, up)).mul(.96).oneMinus()); }); return mix(v, float(.03), U.lab); });
/** aerial perspective: distance + height fog coloured by the sky LUT */
/** open: 0 for what stands in a room; nothing blows about in there while one is in it oneself */
export const applyFog = Fn(([col, p, open]) => { const v = p.sub(U.camPos).toVar(), d = length(v).toVar(), dir = v.div(max(d, .001)).toVar(); const hd = vec3(dir.x, max(dir.y, .015).mul(.6).add(.012), dir.z); const sky = skyRadiance(normalize(hd)).toVar(); const mu = max(dot(dir, U.skySun), 0); const beta = vec3(.000052, .000078, .000125).mul(U.fogDensity); const hf = exp(max(p.y, U.camPos.y).sub(110).max(0).mul(-.0016)); const air = exp(beta.mul(d).mul(hf).negate()).toVar(); const low = exp(p.y.add(U.camPos.y).mul(.5).sub(118).max(-30).mul(-.018)); const dn = noise(p.xz.mul(.0007).sub(U.wind.xz.mul(U.time.mul(.0012))), 0).r; /* what the wind carries: dust near the ground, driven snow at any height; it comes in sheets */ const snowy = U.veil.mul(.0165).mul(noise(p.xz.sub(U.blow).mul(.0031).add(p.y.mul(.004)), 0).g.mul(1.3).add(.35)).toVar(), dusty = low.mul(U.dust.mul(.0042).mul(dn.mul(1.5).add(.25))).toVar(); const dst = exp(d.mul(dusty.add(snowy)).mul(open.oneMinus().mul(U.inside).oneMinus()).negate()).toVar(); const dustCol = mix(dustTint(sky, mu), snowAir(sky), snowy.div(dusty.add(snowy).add(1e-7))); const c1 = mix(sky, col, air); return mix(mix(dustCol, c1, dst), col, U.lab); });
export const staticPosition = node => Fn(() => { const p = vec3(node).toVar(); positionPrevious.assign(p); return p; })();
/** wires a material into the shared environment (fog, terrain/cloud shadow, interior occlusion) */
export const sunShade = Fn(() => mix(terrainShade(positionWorld).mul(cloudShadow(positionWorld)), float(1), U.lab).mul(scA.y).mul(reliefSun));
/** how open to the sky each material's surface is; kept apart because the renderer reads every node on a material as part of its shader key */
export const seenBy = new WeakMap();
export function finish(m, { ao, vis = true, fog = true, indoor = true, screen = true, seen, soft, near = true, soil, snow = vis && near && 'still' } = {}) { if (near && !m.transparent) matt(m); const v = seen ?? (vis ? varying(skyVis(positionWorld.add(vec3(0, .45, 0)))) : float(1)); seenBy.set(m, v); if (snow && !m.transparent && !m.isMeshBasicNodeMaterial) snowed(m, v, typeof snow === 'string' ? { how: snow } : snow); if (feat.on) { if (m.transparent) m.mrtNode = mrt({ normal: vec4(0) }); else if (!m.isMeshBasicNodeMaterial) { m.mrtNode = mrt({ normal: vec4(octEncode(normalView), roughness, 1) }); if (screen) useScreen(m, ao, soft); } } if (ao && !m.aoNode) m.aoNode = ao; if (!m.isMeshBasicNodeMaterial) m.envNode = !indoor ? outside : vis ? mix(room.mul(U.roomLight), soil ? below(outside, soil) : outside, v.mul(v)) : mix(outside, room.mul(U.roomLight), U.lab); if (volume.on && near && indoor && !m.isMeshBasicNodeMaterial) lit(m, m.envNode, vis || seen ? v : U.lab.mul(.97).oneMinus(), outside, room); if (fog) m.outputNode = Fn(() => { const o = outputVar; return vec4(applyFog(o.rgb, positionWorld, v), o.a); })(); return m; }
/** a see-through surface whose picture is never the same twice, like water: it is not to be blended with the pictures before (steady.js). k: how much */
export function lively(m, k = float(1)) { const o = m.mrtNode ?? mrt({}); m.mrtNode = mrt({ ...o.outputNodes, velocity: vec4(velocity, float(k).mul(outputVar.a), outputVar.a) }); return m; }
import { output as outputVar } from 'three/tsl'; import { outside, room, below } from './light.js'; import { feat, useScreen, octEncode, scA } from './screen.js'; import { reliefSun } from './relief.js'; import { matt } from './openpbr.js'; import { volume, lit } from './volume.js'; import { snowed } from './weather.js';
export { HF, TERRAIN_LAYERS, ARCH_LAYERS };
