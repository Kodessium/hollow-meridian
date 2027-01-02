// Where light has been worked out beforehand (tools/light/bake.mjs) and how the points lie at which it was: a grid 1.2 m wide, ten layers that lie closer near the ground. Each volume is kept twice, once for what is under the open sky and once for what is inside a room, so that no daylight comes through a wall of planks.
export const CELL_L = 1.2, LAYERS = 10, RISE = 1.5, TOP = 13;
export const VOLUMES = [
  { id: 'town', x: [-155, 155], z: [-37, 36], y: 119.95 }, { id: 'station', x: [-42, 48], z: [-181, -148], y: 119.95 },
  { id: 'ranch', x: [-879, -811], z: [677, 769], y: 122 }, { id: 'mine', x: [-98, -50], z: [-1979, -1925], y: 188.5 },
  { id: 'hideout', x: [2305, 2357], z: [775, 826], y: 260.4 }, { id: 'chapel', x: [502, 547], z: [899, 938], y: 112.5 },
  { id: 'cabin', x: [625, 651], z: [-2061, -2035], y: 202.4 }, { id: 'gate', x: [-1733, -1697], z: [235, 261], y: 138.6 },
  { id: 'castle', x: [2866.4, 2944.4], z: [466, 530.2], y: 468.35 },
  { id: 'terrace', x: [-1887, -1737], z: [131, 281], y: 356.95 },
  /* turned like the town: x and z are in its own frame (realm/port-lay.js AT), and its points lie wider apart */ { id: 'port', at: [806, 1545, -2.37], x: [-126, 150], z: [-114, 110], y: 86.1, cell: 2 },
  { id: 'fork', x: [-168, -14], z: [-1160, -1014], y: 136.2, cell: 1.6 },
  { id: 'paloma', x: [-2472, -2324], z: [2416, 2564], y: 78.15, cell: 2 },
  { id: 'tallow', x: [-892, -662], z: [1350, 1486], y: 113.15, cell: 2 },
  { id: 'landing', x: [-962, -864], z: [3080, 3180], y: 66.35, cell: 2 }, { id: 'orchard', x: [1504, 1576], z: [2276, 2384], y: 82.95, cell: 2 }, { id: 'acre', x: [344, 456], z: [2530, 2584], y: 76.65, cell: 2 },
  { id: 'pine', x: [2082, 2182], z: [-1692, -1628], y: 141.55, cell: 2 }, { id: 'farrow', x: [-3246, -3164], z: [-1152, -1106], y: 136.65, cell: 2 }, { id: 'wells', x: [-3432, -3366], z: [1786, 1856], y: 85.65, cell: 2 },
  { id: 'hollow', x: [-2846, -2776], z: [-2340, -2282], y: 250.15, cell: 2 }, { id: 'highgate', x: [414, 454], z: [-3730, -3646], y: 249.25, cell: 2 }, { id: 'lastwater', x: [3590, 3684], z: [788, 848], y: 132.45, cell: 2 },
  { id: 'abbey', x: [-1142, -1090], z: [-3136, -3082], y: 450.45, cell: 2 }, { id: 'swallow', x: [2444, 2516], z: [568, 592], y: 165.95, cell: 2 },
  { id: 'lab', x: [-2205, -2085], z: [189, 302], y: -400.05, lab: 1 } ];
for (const v of VOLUMES) { v.cell ??= CELL_L; v.nx = Math.ceil((v.x[1] - v.x[0]) / v.cell) + 1; v.nz = Math.ceil((v.z[1] - v.z[0]) / v.cell) + 1; v.n = v.nx * v.nz * LAYERS; v.c = Math.cos(v.at?.[2] ?? 0); v.s = Math.sin(v.at?.[2] ?? 0); }
/** a place of the world in the frame of a block, and back */
export const inward = (v, x, z) => { if (!v.at) return [x, z]; x -= v.at[0]; z -= v.at[1]; return [v.c * x - v.s * z, v.s * x + v.c * z]; }, outward = (v, a, b) => v.at ? [v.at[0] + v.c * a + v.s * b, v.at[1] - v.s * a + v.c * b] : [a, b];
/** height above the floor of layer k, and back */
export const layerY = k => RISE * ((1 + TOP / RISE) ** (k / (LAYERS - 1)) - 1) + .12, SPAN = Math.log(1 + TOP / RISE);
/** the hours for which the sun's bounce was worked out */
export const HOURS = [6.45, 7.4, 8.8, 10.6, 13.4, 15.2, 16.6, 17.55];
export const sunAtHour = h => { const a = (h - 6) / 12 * Math.PI, e = Math.sin(a), c = Math.cos(a), v = [c * .96, e * .9, .28 + .3 * Math.max(0, e)], l = Math.hypot(...v); return v.map(x => x / l); };
/** from where to where a block reaches in the world: [x, x], [z, z] */
export const around = v => { const C = [0, 1, 2, 3].map(i => outward(v, v.x[i & 1], v.z[i >> 1])); return [0, 1].map(k => [Math.min(...C.map(p => p[k])), Math.max(...C.map(p => p[k]))]); };
