// Where cattle and wild horses live: open, gentle grass away from roads, rails and houses. r: how far they spread. Found with .tmp/pasture.mjs, proven by .tmp/herdcheck.mjs.
import { AT, PENS } from '../realm/tallow-lay.js';
/** the ten pens of the stockyards at Tallow Junction */
const pens = () => { const w = (PENS.x1 - PENS.x0) / PENS.n, P = []; for (let i = 0; i < PENS.n; i++) for (const [a, b] of [[PENS.z0, PENS.alley[0]], [PENS.alley[1], PENS.z1]]) P.push([AT.x + PENS.x0 + i * w, AT.z + a, AT.x + PENS.x0 + (i + 1) * w, AT.z + b]); return P; };
export const HERDS = [
  /* four hundred and eleven, as Wick counts them every morning: a hundred and sixty in the yards, the others on the grass south of the line */
  { id: 'yards', kind: 'cow', n: 160, pens: pens(), x: AT.x + (PENS.x0 + PENS.x1) / 2, z: AT.z + (PENS.z0 + PENS.z1) / 2, r: 46 },
  { id: 'tallow', kind: 'cow', n: 251, x: -496, z: 1654, r: 92 },
  { id: 'harrow', kind: 'cow', n: 46, x: -1146, z: 1054, r: 52 }, { id: 'chapel', kind: 'cow', n: 38, x: 854, z: 554, r: 46 }, { id: 'wells', kind: 'cow', n: 24, x: 354, z: 304, r: 38 },
  { id: 'gallows', kind: 'cow', n: 30, x: -696, z: -746, r: 42 }, { id: 'farrow', kind: 'cow', n: 28, x: -2996, z: -846, r: 40 }, { id: 'soda', kind: 'cow', n: 34, x: -3146, z: 954, r: 44 },
  { id: 'acre', kind: 'cow', n: 42, x: 254, z: 2004, r: 50 }, { id: 'stillwater', kind: 'cow', n: 30, x: -746, z: 2904, r: 42 },
  { id: 'north', kind: 'horse', n: 14, x: 954, z: -1146, r: 34 }, { id: 'river', kind: 'horse', n: 18, x: 1054, z: -596, r: 38 }, { id: 'east', kind: 'horse', n: 12, x: 1204, z: 104, r: 32 }, { id: 'west', kind: 'horse', n: 24, x: -3796, z: -46, r: 44 }, { id: 'south', kind: 'horse', n: 16, x: 4, z: 3154, r: 36 }, { id: 'reeds', kind: 'horse', n: 20, x: -1896, z: 3404, r: 40 }, { id: 'bend', kind: 'horse', n: 15, x: -246, z: 2254, r: 34 }];
/** the middle of a herd at an hour: it drifts over its pasture, never faster than it can graze */
export const drift = (H, hour) => H.pens ? [H.x, H.z] : [H.x + 48 * Math.sin(hour * Math.PI / 12 + H.x), H.z + 48 * Math.sin(hour * Math.PI / 6 + H.z)];
