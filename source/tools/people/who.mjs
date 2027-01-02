// Which complexion each person wears.
import fs from 'node:fs'; import { PK } from './mh.mjs'; import { SPECS } from '../../src/actors/cast-specs.js';
const all = fs.readdirSync(PK + 'skins').filter(d => fs.readdirSync(PK + 'skins/' + d).some(x => /diffuse.*\.png$/.test(x))); let turn = 0;
const pick = S => { const e = ['african', 'asian', 'caucasian'][S.eth.indexOf(Math.max(...S.eth))], a = S.age < .33 ? 'young' : S.age < .68 ? 'middleage' : 'old', g = S.f ? 'female' : 'male', c = all.filter(n => n.startsWith(`${a}_${e}_${g}`)); return c[turn++ % c.length]; };
const town = SPECS.filter(S => !/^me\d/.test(S.id)), mine = SPECS.filter(S => /^me\d/.test(S.id)); /* the town first: its numbers are already baked in */
const byId = Object.fromEntries([...town, ...mine].map(S => [S.id, pick(S)])); const first = [...new Set(town.map(S => byId[S.id]))].sort(); export const SKINS = [...new Set([...first, ...mine.map(S => byId[S.id])])]; 
export const skinOf = id => SKINS.indexOf(byId[id]);
