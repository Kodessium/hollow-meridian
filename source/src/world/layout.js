// Authored geography of the park. +x east, +z south, metres. Shared by bake + runtime.
export const WORLD = 8192, HALF = 4096, HN = 4096, CELL = 2;
export const TOWN = { x: 0, z: 0, y: 120, r: 300 };
export const RIVER_CTRL = [[1000,-4300,420],[820,-3500,360],[960,-2700,290],[720,-2000,220],[1080,-1250,160],[1230,-560,112],[1420,60,98],[1290,760,90],[820,1330,84],[260,1820,78],[-520,2230,72],[-1250,2760,66],[-1500,3150,64],[-1900,3700,63],[-2050,4300,62]];
export const LAKE = { x: -1430, z: 3020, rx: 520, rz: 360, y: 65.2 };
export const RAIL_CTRL = [[-260,-172],[0,-172],[300,-172],[820,-230],[1240,-420],[1750,-560],[2280,-330],[2560,240],[2440,980],[1960,1560],[1240,1800],[640,1640],[-160,1420],[-900,1360],[-1640,1560],[-2420,1500],[-2960,900],[-3050,60],[-2700,-760],[-2050,-1270],[-1350,-1120],[-820,-560],[-520,-230]];
export const ROADS = [
  { name: 'main', w: 9, pts: [[-300,0],[-150,0],[0,0],[150,0],[300,0]] },
  { name: 'east', w: 5, pts: [[300,0],[520,30],[800,10],[1080,-40],[1340,-10],[1500,30],[1750,120],[1990,330],[2150,640],[2310,800]] },
  { name: 'west', w: 5, pts: [[-300,0],[-560,40],[-900,120],[-1220,170],[-1520,215],[-1660,240]] },
  { name: 'ranch', w: 4.5, pts: [[-560,40],[-640,260],[-760,480],[-796,620],[-804,690],[-808,750],[-842,810],[-900,880],[-1080,1360],[-1120,1900],[-1060,2450],[-1120,2620]] },
  { name: 'mine', w: 4, pts: [[0,0],[30,-60],[60,-172],[120,-400],[60,-760],[-60,-1100],[120,-1420],[60,-1720],[-80,-1920]] },
  { name: 'chapel', w: 3.5, pts: [[300,0],[420,180],[560,420],[620,700],[586,795],[543,865]] },
  { name: 'port', w: 5, pts: [[543,865],[543,884],[551,908],[566,937],[592,965],[632,1020],[651,1080],[668,1160],[674,1225],[694,1265],[722,1291],[752,1309]] },
  { name: 'cattle', w: 5, pts: [[722,1291],[640,1352],[540,1428],[410,1468],[230,1462],[50,1418],[-160,1368],[-330,1332],[-500,1318],[-610,1322],[-652,1356],[-664,1397]] },
  { name: 'junction', w: 5, pts: [[-896,1397],[-950,1409],[-1020,1432],[-1098,1470]] },
  { name: 'doves', w: 5, pts: [[-1120,2620],[-1250,2592],[-1420,2566],[-1600,2572],[-1800,2600],[-2000,2612],[-2200,2604],[-2330,2592],[-2388,2580],[-2400,2562]] },
  { name: 'orchards', w: 4.5, pts: [[890,1650],[950,1710],[1000,1795],[1070,1865],[1150,1912],[1215,1970],[1275,2045],[1335,2108],[1420,2170],[1495,2225],[1540,2276]] },
  { name: 'acre', w: 4.5, pts: [[890,1650],[862,1728],[830,1800],[775,1870],[725,1950],[675,2050],[630,2150],[570,2250],[510,2350],[470,2440],[480,2520],[462,2560]] },
  { name: 'timber', w: 4.5, pts: [[1750,120],[1668,68],[1634,-54],[1620,-190],[1552,-270],[1528,-390],[1472,-490],[1506,-650],[1412,-950],[1490,-1110],[1990,-1490],[2048,-1578],[2056,-1640],[2080,-1668]] },
  { name: 'sheep', w: 4, pts: [[-560,40],[-650,72],[-710,70],[-950,-50],[-1070,-110],[-1210,-130],[-1530,-310],[-1610,-410],[-2170,-670],[-2350,-690],[-2750,-930],[-3050,-1050],[-3136,-1130]] },
  { name: 'dunes', w: 4, pts: [[-2388,2580],[-2430,2592],[-2490,2572],[-2536,2504],[-2564,2424],[-2624,2344],[-2710,2290],[-2810,2256],[-2850,2240],[-2912,2172],[-3030,2108],[-3130,1938],[-3180,1946],[-3240,1926],[-3354,1840]] },
  { name: 'lakeside', w: 4, pts: [[340,2560],[200,2604],[20,2680],[-180,2765],[-400,2850],[-620,2960],[-780,3066],[-862,3134]] },
  { name: 'hollow', w: 4, pts: [[-3085.4,-1072.02],[-3086,-1084],[-3092,-1240],[-3092,-1548],[-3108,-1580],[-3108,-1868],[-3140,-1932],[-3140,-1980],[-3124,-2012],[-3124,-2108],[-3076,-2220],[-3028,-2204],[-2996,-2268],[-2964,-2252],[-2884,-2284],[-2852,-2289]] } ];
/** half the width in which the river may stand; at the quay of Port Meridian it was dug out as far as the wall */
export const riverHalf = (x, z) => { const d = Math.hypot(x - 780, z - 1470), t = Math.min(1, Math.max(0, (210 - d) / 60)); return 30 + 24 * t; };
export const POI = {
  town: { name: 'Cinder Wells', x: 0, z: 0, r: 300 }, station: { name: 'Cinder Wells Depot', x: 0, z: -160, r: 60 },
  ranch: { name: 'Harrow Ranch', x: -850, z: 720, r: 110, pad: 60 }, mine: { name: 'Gallows Fork Mine', x: -80, z: -1960, r: 90, pad: 45 },
  falls: { name: 'Vesper Falls', x: 2703, z: 514, r: 70 }, castle: { name: 'Vesper Castle', x: 2905, z: 498, r: 56, keep: 56 }, terrace: { name: 'High Terrace', x: -1800, z: 204, r: 95, keep: 90, y: 340 /* what lies under this height is not the place, only beneath it */ },
  orrin: { name: 'Fort Orrin', x: 1987, z: -701, r: 64, keep: 60 }, raven: { name: 'Raven Keep', x: 3121, z: 3050, r: 46, keep: 34 }, abbey: { name: 'Cold Abbey', x: -1110, z: -3106, r: 54, keep: 40, cold: 1000 }, swallow: { name: 'The Swallow Houses', x: 2480, z: 577, r: 46, keep: 36 },
  hideout: { name: 'Sorrel Gang Hideout', x: 2330, z: 800, r: 80, pad: 40 }, chapel: { name: 'Chapel of Saint Orrin', x: 520, z: 930, r: 60, pad: 32 },
  lakecamp: { name: 'Stillwater Camp', x: -1120, z: 2650, r: 70, pad: 34 }, gate: { name: 'Service Gate 7', x: -1690, z: 248, r: 50, pad: 26 },
  port: { name: 'Port Meridian', x: 806, z: 1545, r: 165, keep: 165 }, tallow: { name: 'Tallow Junction', x: -780, z: 1417, r: 125, keep: 118 }, paloma: { name: 'Santa Paloma', x: -2400, z: 2484, r: 112, keep: 104 }, landing: { name: 'Stillwater Landing', x: -900, z: 3130, r: 78, keep: 66 }, orchard: { name: 'Dry Orchard', x: 1563, z: 2330, r: 92, keep: 84 }, acre: { name: 'Long Acre', x: 402, z: 2584, r: 96, keep: 88 }, pine: { name: 'Pine Ledger', x: 2133, z: -1659, r: 78, keep: 70, /* no cactus stands the winters here */ cold: 700 }, farrow: { name: 'Farrow', x: -3194, z: -1129, r: 84, keep: 76, cold: 800 }, hollow: { name: 'Elk Hollow', x: -2810, z: -2314, r: 82, keep: 74, cold: 900 }, highgate: { name: 'Highgate', x: 435, z: -3692, r: 72, keep: 62, cold: 1000 }, lastwater: { name: 'Lastwater', x: 3641, z: 821, r: 92, keep: 80 }, wells: { name: 'Three Wells', x: -3398, z: 1821, r: 70, keep: 62 }, fork: { name: 'Gallows Fork', x: -94, z: -1086, r: 95, keep: 62 }, cabin: { name: "Ferryman's Cabin", x: 640, z: -2050, r: 50, pad: 24 }, overlook: { name: 'Meridian Overlook', x: 1900, z: -900, r: 50, pad: 0 } };
export const BUTTES = [[1950,60,95,150],[2260,-60,60,175],[2020,-250,42,120],[2900,520,170,190],[1720,960,80,130],[2700,1500,210,160],[3300,-300,260,210],[3150,1150,120,220],[1150,2700,150,120],[2100,2500,230,180],[1750,-900,120,140],[-1250,-300,46,70]];
export const MESA = { x: -2230, z: 250, rx: 520, rz: 620, h: 215 };
export function catmull(p, t, closed) { const n = p.length, m = closed ? n : n - 1, f = t * m, i = Math.min(Math.floor(f), m - 1), u = f - i; const g = k => closed ? p[((k % n) + n) % n] : p[Math.max(0, Math.min(n - 1, k))]; const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u)); }
/** resample control points to ~step metres of arc length */
export function resample(ctrl, step, closed = false) { const raw = []; const N = ctrl.length * 60; for (let i = 0; i <= N; i++) raw.push(catmull(ctrl, Math.min(i / N, closed ? 1 : 1), closed)); const L = [0]; for (let i = 1; i < raw.length; i++) L.push(L[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1])); const T = L.at(-1), n = Math.round(T / step), out = []; let j = 0; for (let i = 0; i < (closed ? n : n + 1); i++) { const s = i / n * T; while (j < L.length - 2 && L[j + 1] < s) j++; const u = (s - L[j]) / (L[j + 1] - L[j] || 1); out.push(raw[j].map((v, k) => v + (raw[j + 1][k] - v) * u)); } out.length_m = T; return out; }
