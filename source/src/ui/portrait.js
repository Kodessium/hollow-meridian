// Wanted-bill portraits: the real character, photographed once against a plain sheet and printed in brown ink.
import { ScreenLight } from '../render/screen.js'; import * as THREE from 'three/webgpu'; import { Human, uploadBones } from '../actors/human.js'; import { B } from '../actors/skeleton.js';
const W = 256, H = 184, cache = new Map();
export async function portrait(g, id) {
  if (cache.has(id)) return cache.get(id);
  const p = (async () => {
    const R = g.G.renderer, scene = new THREE.Scene(); scene.background = new THREE.Color(.62, .62, .62);
    const key = new THREE.DirectionalLight(0xffffff, 3.4); key.position.set(-1.2, 1.6, 1.8); const fill = new THREE.HemisphereLight(0xffffff, 0x99806a, 1.7); scene.add(key, key.target, fill);
    const src = g.npc(id), h = new Human(scene, src.h.id, .4); h.pos.set(0, 400, 0); h.tame = true; key.position.y += 400; key.target.position.set(0, 401, 0); h.yaw = .32; h.play('idleD', 0, { at: 1 }); h.prev = null; h.fade = 1; /* the one stance that keeps facing forward */ h.look = new THREE.Vector3(.25, 401.62, 3); for (let i = 0; i < 24; i++) h.solve(.1); uploadBones();
    const head = h.bone(B.head), cam = new THREE.PerspectiveCamera(16, W / H, .1, 20); cam.layers.enable(3); cam.position.set(head.x, head.y + .06, head.z + 1.75); cam.lookAt(head.x, head.y + .045, head.z); scene.updateMatrixWorld(true); cam.updateMatrixWorld(true);
    const rt = new THREE.RenderTarget(W, H, { samples: 4 }), old = R.getRenderTarget(), mrt = R.getMRT(); R.setMRT(null); R.setRenderTarget(rt); ScreenLight.away(() => g.G.pipes.now(() => R.render(scene, cam))); R.setRenderTarget(old); R.setMRT(mrt);
    const px = await R.readRenderTargetPixelsAsync(rt, 0, 0, W, H); const flip = !R.backend.isWebGPUBackend, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H), L = new Float32Array(W * H); let lo = 1, hi = 0;
    for (let i = 0; i < W * H; i++) { L[i] = Math.pow((px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11) / 255, .5); lo = Math.min(lo, L[i]); hi = Math.max(hi, L[i]); }
    for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) { const s = (flip ? H - 1 - y : y) * W + i, o = (y * W + i) * 4; let v = (L[s] - lo) / (hi - lo || 1); const scr = .5 + .5 * Math.sin((i * .5 + y) * 1.7); v = Math.min(1, Math.max(0, (v - .12) * 1.3)); const ink = Math.min(1, Math.max(0, (1 - v) * 1.15 - scr * .3 * (1 - Math.abs(v * 2 - 1)))); im.data[o] = 214 - ink * 166; im.data[o + 1] = 190 - ink * 158; im.data[o + 2] = 146 - ink * 128; im.data[o + 3] = 255; }
    x.putImageData(im, 0, 0); h.dispose(); rt.dispose(); return c.toDataURL('image/png');
  })().catch(e => { console.warn('portrait', id, e); return null; });
  cache.set(id, p); return p;
}
