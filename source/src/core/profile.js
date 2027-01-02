// Who is playing: a name, a face, and a record that outlives any single game.
import { bus } from './bus.js';

const KEY = 'hollow-meridian.profile';
const record = () => ({ time: 0, days: 0, foot: 0, ride: 0, rail: 0, shots: 0, met: [], marks: [], jobs: [], taken: [], ends: [], places: {} });
const blank = () => ({ name: '', look: 'me1', no: 10000 + (Math.random() * 89999 | 0), since: Date.now(), ...record() });

/** the faces a guest can arrive with */
export const LOOKS = { me1: 'Bone shirt, black vest', me2: 'Rust leather, braid', me3: 'Moss coat, silver temples', me4: 'Navy vest, red hair', me5: 'Ochre shirt, bowler', me6: 'Slate coat, white hat' };
export const PLACES = { station: 'Depot', town: 'Cinder Wells', ranch: 'Harrow Ranch', mine: 'Gallows Fork Mine', fork: 'Gallows Fork', tallow: 'Tallow Junction', paloma: 'Santa Paloma', landing: 'Stillwater Landing', orchard: 'Dry Orchard', acre: 'Long Acre', pine: 'Pine Ledger', farrow: 'Farrow', wells: 'Three Wells', hollow: 'Elk Hollow', highgate: 'Highgate', lastwater: 'Lastwater', orrin: 'Fort Orrin', raven: 'Raven Keep', abbey: 'Cold Abbey', swallow: 'The Swallow Houses', chapel: 'Saint Orrin', cabin: 'Ferryman\'s Cabin', lakecamp: 'Stillwater Camp', hideout: 'Sorrel Hideout', overlook: 'Meridian Overlook', gate: 'Service Gate 7', falls: 'Vesper Falls', castle: 'Vesper Castle', terrace: 'High Terrace', port: 'Port Meridian', lab: 'The Undercroft' };

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
export const profile = { ...blank(), ...load() };
if (!LOOKS[profile.look]) profile.look = 'me1';
export const saveProfile = () => { try { localStorage.setItem(KEY, JSON.stringify(profile)); } catch { } };
export const clearRecord = () => { Object.assign(profile, record(), { since: Date.now() }); saveProfile(); };
export const nameOr = other => profile.name.trim() || other;
export const photo = id => `${import.meta.env.BASE_URL}assets/ui/${id}.webp`;

/** the place somebody is at, or null */
export const placeOf = (P, poi) => { let best = null, bd = 1e9; for (const id in poi) { const q = poi[id], d = Math.hypot(P.x - q.x, P.z - q.z); if (d < q.r && !(P.y < q.y) && d / q.r < bd) { bd = d / q.r; best = id; } } return best; };

/** listens to the running game and keeps the record */
export class Recorder {
  constructor(g, poi) {
    this.g = g; this.poi = poi; this.t = 0; this.at = null; this.stale = 0;
    const once = (list, v) => { if (v != null && !profile[list].includes(v)) { profile[list].push(v); saveProfile(); } };
    bus.on('met', id => once('met', id)); bus.on('found', i => once('marks', i)); bus.on('settled', id => once('jobs', id));
    bus.on('bound', id => once('taken', id)); bus.on('ended', id => once('ends', id));
    bus.on('newday', () => { profile.days++; }); bus.on('shot', e => { if (e.who === g.player) profile.shots++; });
  }
  update(dt) {
    const g = this.g, p = g.player;
    if (g.state !== 'play' && g.state !== 'talk') { this.at = null; return; }
    profile.time += dt;
    if ((this.t -= dt) > 0) return;
    this.t = .5;
    const P = p.pos, a = this.at;
    if (a) { const d = Math.hypot(P.x - a[0], P.z - a[1]); if (d < 30 && p.mode !== 'free') profile[p.mount ? 'ride' : p.seat?.car ? 'rail' : 'foot'] += d; }
    this.at = [P.x, P.z];
    const here = this.where();
    if (here && !profile.places[here]) { profile.places[here] = g.env.day; this.stale = 99; bus.emit('stamped', here); }
    if ((this.stale += .5) > 15) { this.stale = 0; saveProfile(); }
  }
  /** the named place somebody is standing in, if any */
  where(P = this.g.player.pos) { return P.y < -100 ? 'lab' : this.g.arrival ? null : placeOf(P, this.poi); }
}
