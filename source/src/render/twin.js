// The water and a looking glass draw the country a second time. Into a target of another make every surface needs a second program for that: ninety of them before the glass at the bar, a quarter of a minute of work in which it stayed dark. Into a target of the very make of the picture's own it takes the programs that are there already, and two small sheets that nobody reads come along.
let main = null;
/** post.js: the picture all programs are written for. Where it is a single sheet (WebGL) the mirrors keep their own make */
export const like = pass => { main = pass; };
const alike = (renderer, rt) => { main._setupRenderTarget(renderer); const L = main.renderTarget.textures; for (let i = rt.textures.length; i < L.length; i++) { const t = rt.texture.clone(); t.isRenderTargetTexture = true; rt.textures.push(t); } L.forEach((t, i) => { const q = rt.textures[i]; q.name = t.name; q.type = t.type; q.format = t.format; }); rt.alike = true; };
/** f draws, or makes ready, into rt */
export const into = (renderer, rt, f) => { const old = renderer.getRenderTarget(), m = renderer.getMRT(); if (main && !rt.alike) alike(renderer, rt); renderer.setRenderTarget(rt); renderer.setMRT(main ? main._mrt : null); try { return f(); } finally { renderer.setRenderTarget(old); renderer.setMRT(m); } };
