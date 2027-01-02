// Game skeleton. Rest pose = translations only (identity rotations), so clips store world-space deltas made local.
// 28 body bones move everyone; 280 more (18 in the face, 36 in the hands, 10 toes, 3 vertebrae, and 213 that carry the flesh between the joints, down to the pads of the fingers: see muscle.js) move only the people close enough to be read.
import { MUSCLES } from './muscle-data.js';
/** face bones: parent and the MakeHuman bone that carries their weights */
export const FACE = { eyeL: { p: 'head', mh: 'eye.L' }, eyeR: { p: 'head', mh: 'eye.R' }, lidUL: { p: 'head', mh: 'orbicularis03.L' }, lidUR: { p: 'head', mh: 'orbicularis03.R' }, lidDL: { p: 'head', mh: 'orbicularis04.L' }, lidDR: { p: 'head', mh: 'orbicularis04.R' }, browL: { p: 'head', mh: 'oculi01.L' }, browR: { p: 'head', mh: 'oculi01.R' }, lipU: { p: 'head', mh: 'oris05' }, lipD: { p: 'jaw', mh: 'oris01' }, lipUL: { p: 'head', mh: 'oris03.L' }, lipUR: { p: 'head', mh: 'oris03.R' }, lipDL: { p: 'jaw', mh: 'oris07.L' }, lipDR: { p: 'jaw', mh: 'oris07.R' }, cheekL: { p: 'head', mh: 'risorius03.L' }, cheekR: { p: 'head', mh: 'risorius03.R' }, nasL: { p: 'head', mh: 'levator05.L' }, nasR: { p: 'head', mh: 'levator05.R' } };
export const FACES = Object.keys(FACE).length;
/** the hands of those people: every finger has its three joints. From a distance the four fingers close as one (fing1, fing2) and the thumb is a single bone */
export const DIGIT = ['index', 'middle', 'ring', 'little'];
for (const s of 'LR') { DIGIT.forEach((n, i) => { /* the bone in the palm that carries it */ FACE['meta' + (i + 1) + s] = { p: 'hand' + s, mh: `metacarpal${i + 1}.${s}`, far: 'hand' + s }; for (const k of [1, 2, 3]) FACE[n + k + s] = { p: k === 1 ? 'meta' + (i + 1) + s : n + (k - 1) + s, mh: `finger${i + 2}-${k}.${s}`, far: (k === 1 ? 'fing1' : 'fing2') + s }; }); for (const k of [2, 3]) FACE['thumb' + k + s] = { p: k === 2 ? 'thumb' + s : 'thumb2' + s, mh: `finger1-${k}.${s}`, far: 'thumb' + s }; }
for (const s of 'LR') for (const k of [1, 2, 3, 4, 5]) FACE['toe' + k + s] = { p: 'toe' + s, mh: k === 1 ? [`toe1-1.${s}`, `toe1-2.${s}`] : [1, 2, 3].map(j => `toe${k}-${j}.${s}`), far: 'toe' + s };
/** and the vertebrae between those that move the body */
for (const [n, jo] of [['spine', 'spine04'], ['chest', 'spine01'], ['neck', 'neck02']]) FACE[n + 'B'] = { p: n, far: n, jo };
/** the ones that carry flesh hang from the bone they lie on */
for (const h of MUSCLES.help) if (h.s) { const p = MUSCLES.main[h.m].b; FACE[h.n] = { p, far: FACE[p]?.far ?? p, flesh: 1 }; }
const BODY = [['hips',-1],['spine',0],['chest',1],['neck',2],['head',3],['jaw',4],['clavL',2],['uarmL',6],['larmL',7],['handL',8],['fing1L',9],['fing2L',10],['thumbL',9],['clavR',2],['uarmR',13],['larmR',14],['handR',15],['fing1R',16],['fing2R',17],['thumbR',16],['thighL',0],['shinL',20],['footL',21],['toeL',22],['thighR',0],['shinR',24],['footR',25],['toeR',26]];
const NAMES = [...BODY.map(b => b[0]), ...Object.keys(FACE)];
export const NB = BODY.length, BONES = [...BODY, ...Object.entries(FACE).map(([k, f]) => [k, NAMES.indexOf(f.p)])];
/** the last bone of the head */
export const HEADEND = NB + FACES - 1;
export const B = Object.fromEntries(BONES.map((b, i) => [b[0], i])); export const PARENT = BONES.map(b => b[1]);
/** the body bone that stands in for a fine one at a distance */
export const COARSE = BONES.map(([n, p], i) => i < NB ? i : FACE[n].far ? B[FACE[n].far] : p); export const NF = BONES.length;
export const CLIP_BONES = ['hips','spine','chest','neck','head','clavL','uarmL','larmL','handL','clavR','uarmR','larmR','handR','thighL','shinL','footL','toeL','thighR','shinR','footR','toeR'].map(n => B[n]);
