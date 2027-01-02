// coat_thread.js: the coats of numbers (cat_coat.js, wolf_coat.js) mixed on a thread of their own, so that no picture waits for a cat to be painted. The same door: await catCoat(gltf, { path, coat, ... }) gives a function that changes the coat later.
// Written for Hollow Meridian, December 2026.
const THREE = globalThis.THREE, open = new Map(); let thread = null, last = 0, idle = 0;
/* what it has read and mixed takes a hundred megabytes: half a minute after the last coat it goes, and comes again with the next */
const rest = () => { clearTimeout(idle); idle = setTimeout(() => { if (open.size) return rest(); thread?.terminate(); thread = null; }, 30e3); };
function call(m, take) {
    if (!thread) { thread = new Worker(new URL('./coat_worker.js', import.meta.url), { type: 'module' }); thread.onmessage = async ({ data: d }) => { if (d.want) { let blob = null; try { const r = await fetch(d.want); if (r.ok) blob = await r.blob(); } catch { /* the painter hears of it */ } thread.postMessage({ give: d.want, blob }); return; } const j = open.get(d.id); open.delete(d.id); rest(); if (d.error) j.no(new Error(d.error)); else j.ok(d); }; thread.onerror = (e) => { for (const j of open.values()) j.no(new Error('coat_worker: ' + e.message)); open.clear(); }; }
    return new Promise((ok, no) => { open.set(++last, { ok, no }); thread.postMessage({ ...m, id: last }, take); });
}
const copy = async (im) => (im.data ? { data: im.data, width: im.width, height: im.height } : createImageBitmap(im, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }));
const half = (a, b) => { for (let y = 0; y < b.height; y++) for (let x = 0; x < b.width; x++) for (let c = 0; c < 4; c++) { const p = Math.min(a.height - 1, 2 * y) * a.width, q = Math.min(a.height - 1, 2 * y + 1) * a.width, l = Math.min(a.width - 1, 2 * x), r = Math.min(a.width - 1, 2 * x + 1); b.data[4 * (y * b.width + x) + c] = (a.data[4 * (p + l) + c] + a.data[4 * (p + r) + c] + a.data[4 * (q + l) + c] + a.data[4 * (q + r) + c] + 2) >> 2; } };
/* the small page that tells the hair cards which of them end black, laid out at the size they have */
function ends(E, t) {
    const W = t.image.width, H = t.image.height, M = t.mipmaps?.length ? t.mipmaps : null, a = M || t.image.data ? null : new Uint8ClampedArray(W * H * 4), d = a || (M ? M[0].data : t.image.data), from = new Uint32Array(E.data.buffer), to = new Uint32Array(d.buffer, d.byteOffset, W * H), k = E.width / W;
    for (let y = 0; y < H; y++) { const r = Math.min(E.height - 1, Math.floor((y + 0.5) * k)) * E.width; for (let x = 0; x < W; x++) to[y * W + x] = from[r + Math.min(E.width - 1, Math.floor((x + 0.5) * k))]; }
    if (a) { const c = new OffscreenCanvas(W, H); c.getContext('2d').putImageData(new ImageData(a, W, H), 0, 0); t.image = c; } else if (M) for (let i = 1; i < M.length; i++) half(M[i - 1], M[i]);
    t.needsUpdate = true;
}
const painter = (kind) => async (gltf, o) => {
    const mats = [], pages = new Map(); gltf.scene.traverse((x) => { if (x.isMesh && !mats.includes(x.material)) mats.push(x.material); });
    const maps = mats.map((m) => m.map); let state = o, tips = null, job = 0;
    const mix = async () => {
        const sent = await Promise.all(mats.map(async (m, i) => ({ name: m.name, map: maps[i] ? { image: kind === 'wolf' ? await copy(maps[i].image) : null } : null }))), my = ++job, r = await call({ kind, mats: sent, o: { ...JSON.parse(JSON.stringify(state)), steps: 1 } }, sent.map((m) => m.map?.image).filter((im) => im instanceof ImageBitmap));
        if (my !== job) return;
        for (const P of r.pages) {
            const i = mats.findIndex((m) => m.name === P.material), old = maps[i]; let t = pages.get(P.material)?.t;
            if (!t) {
                t = new THREE.DataTexture(P.mips[0].data, P.mips[0].width, P.mips[0].height, THREE.RGBAFormat, THREE.UnsignedByteType); t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; t.flipY = false;
                t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 16; if (old) { t.wrapS = old.wrapS; t.wrapT = old.wrapT; t.channel = old.channel; }
                mats.forEach((m, k) => { if (k === i || (kind === 'wolf' && old && maps[k] === old)) m.map = t; });
            } else t.image.data = P.mips[0].data;
            t.mipmaps = P.mips; t.needsUpdate = true; pages.set(P.material, { t, ends: P.ends });
        }
        wear.now = r.now; wear.names = r.names; wear.changed?.(r.now); if (tips) wear.ends(tips);
    };
    const wear = (n = {}) => { if (typeof n === 'string') n = { coat: n }; state = n.coat !== undefined ? { path: o.path, ...n } : { ...state, ...n }; return mix(); };
    if (kind === 'wolf') wear.ends = (T) => { tips = T; for (const [m, P] of pages) if (T[m]) ends(P.ends, T[m]); };
    await mix(); return wear;
};
export const catCoat = painter('cat'), wolfCoat = painter('wolf');
