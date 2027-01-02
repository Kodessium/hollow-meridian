// What is near is drawn first, so that what stands behind it is never worked out: in a room its walls come before the street outside, the open country after every house, and the sky last of all.
import { grain, trim } from './far.js';
const list = []; export const nearFirst = m => { list.push(m); return m; }; /** a house that is no longer there */ export const gone = m => { const i = list.indexOf(m); if (i >= 0) list.splice(i, 1); };
const LATER = 30; /* things that do not say how far they are */
export const byNearness = (a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || (a.object.near ?? LATER) - (b.object.near ?? LATER) || a.z - b.z || a.id - b.id;
export function measure(cam) { const p = cam.position, one = grain(cam.fov || 72); for (const m of list) { const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const e = m.matrixWorld.elements, b = g.boundingBox, x = p.x - e[12], y = p.y - e[13], z = p.z - e[14], u = x * e[0] + y * e[1] + z * e[2], v = x * e[4] + y * e[5] + z * e[6], w = x * e[8] + y * e[9] + z * e[10]; /* from the eye to the box around it, in its own axes */ const dx = Math.max(b.min.x - u, 0, u - b.max.x), dy = Math.max(b.min.y - v, 0, v - b.max.y), dz = Math.max(b.min.z - w, 0, w - b.max.z); m.near = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-3 * g.boundingSphere.radius; if (g.userData.far) trim(g, one / m.near, m.near); } }
/** which of the four sun shadows can show something: each has a layer of its own */
export const SHADE = i => 1 << 6 + i, CASTS = 1 | 16 | 32;
