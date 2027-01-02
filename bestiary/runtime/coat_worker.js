// coat_worker.js: the thread on which cat_coat.js and wolf_coat.js mix their pages. It knows no scene: a list of materials by name stands in for the model, and what comes out goes back as plain bytes.
// Written for Hollow Meridian, December 2026.
globalThis.THREE = { DataTexture: class { constructor(data, width, height) { this.image = { data, width, height }; } } };
/* files are asked for through the page, which may have them already */
const asked = new Map(), wait = new Map();
globalThis.fetch = async (url) => { if (!asked.has(url)) asked.set(url, new Promise((ok, no) => { wait.set(url, { ok, no }); postMessage({ want: url }); })); return new Response(await asked.get(url)); };
const PAINT = { cat: async () => (await import('./cat_coat.js')).catCoat, wolf: async () => (await import('./wolf_coat.js')).wolfCoat };
onmessage = async ({ data: m }) => {
    if (m.give) { const w = wait.get(m.give); wait.delete(m.give); if (m.blob) w.ok(m.blob); else { asked.delete(m.give); w.no(new Error(m.give)); } return; }
    try {
        const wear = await (await PAINT[m.kind]())({ scene: { traverse: (f) => m.mats.forEach((material) => f({ isMesh: true, material })) } }, m.o), T = {};
        if (wear.ends) { for (const P of wear.pages) T[P.material] = { image: { data: new Uint8Array(P.m * P.m * 4), width: P.m, height: P.m } }; wear.ends(T); }
        const pages = wear.pages.map((P) => ({ material: P.material, mips: P.mips, ends: T[P.material]?.image }));
        postMessage({ id: m.id, names: wear.names, now: wear.now, pages }, pages.flatMap((P) => [...P.mips.map((l) => l.data.buffer), ...(P.ends ? [P.ends.data.buffer] : [])]));
    } catch (e) { postMessage({ id: m.id, error: String(e?.stack ?? e) }); }
};
