// Where something has been built overhead: the height of the topmost board, tin or stone over every fifth of a metre of the built places (tools/light/roofs.mjs). Rain and snow fall down to it and no farther.
import { VOLUMES, outward } from './volumes.js';
export const FINE = .2, RIM = 8, DEEP = 8, WIDE = 1664;
/** each place: x, z = its corner in the world; c, s = how it is turned; w, h = cells; u, v = where it lies in the picture; y = what a zero stands for */
export const LOTS = [...VOLUMES.filter(v => !v.lab), { id: 'foot', x: [-1732, -1717], z: [199, 209], y: 138.6 } /* the lower stop of the glass lift */].map(v => ({ id: v.id, ...(([x, z]) => ({ x, z }))(outward(v, v.x[0] - RIM, v.z[0] - RIM)), c: v.c ?? 1, s: v.s ?? 0, y: v.y - DEEP, w: Math.round((v.x[1] - v.x[0] + RIM * 2) / FINE), h: Math.round((v.z[1] - v.z[0] + RIM * 2) / FINE) }));
export const HIGH = (() => { let x = 0, y = 0, row = 0; for (const l of [...LOTS].sort((a, b) => b.h - a.h)) { if (x + l.w > WIDE) { x = 0; y += row; row = 0; } l.u = x; l.v = y; x += l.w; row = Math.max(row, l.h); } return y + row; })();
