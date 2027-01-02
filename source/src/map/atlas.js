// What the player knows of the country and where the player wants to go: the survey, the way, the markers. The map, the tablet in the corner and the compass all read it from here.
import { bus } from '../core/bus.js'; import { settings } from '../core/settings.js'; import { models } from '../render/book.js'; import { heightAt } from '../world/heightfield.js';
import { Chart } from './chart.js'; /** half the width of a tree of this kind, as it grows out there */ const crown = k => { const V = models[k]?.variants?.filter(v => v.box); return V?.length ? V.reduce((a, { box: b }) => a + (b.max.x - b.min.x + b.max.z - b.min.z) / 4, 0) / V.length : 0; }; import { Veil } from './veil.js'; import { groves } from './groves.js'; import { find, build, turns } from './route.js'; import { gather, living } from './places.js'; import { outline } from '../realm/castle-plan.js'; import { outline as terrace } from '../realm/terrace-plan.js'; import { outline as port } from '../realm/port-plan.js'; import { outline as fork } from '../realm/fork-plan.js'; import { outline as tallow } from '../realm/tallow-plan.js'; import { outline as paloma } from '../realm/paloma-plan.js'; import { outline as hamlet } from '../realm/hamlet-plan.js'; import { IDS as HAMLETS } from '../realm/hamlets-lay.js'; import { outline as ruin } from '../realm/ruins-plan.js'; import { KEPT as RUINS } from '../realm/ruins-lay.js';
const hyp = Math.hypot;
export class Atlas {
  constructor(g) { this.g = g; this.veil = new Veil(); this.pins = []; this.known = new Set(); this.to = null; this.way = null; this.items = gather(g); this.drawn = null; this.off = 0; this.done = 0; this.seg = 1; this.job = this.work = null; this.ver = 0; this.veil.start(); bus.on('met', id => this.known.add(id)); }
  /** the map itself, made when somebody first wants to look at it */ get chart() { return this.sheet().whole(); }
  /** the same for whoever can wait: null as long as it is not made, and a piece of it is made each time */ get soon() { if (this.g.arrival?.fresh) return null; const c = this.sheet(); return c.part() ? c : null; }
  sheet() { const g = this.g; return this.drawn ??= new Chart([...g.places.rooms.filter(r => !r.car && r.id !== 'tunnel'), ...outline(), ...terrace(), ...port(), ...fork(), ...tallow(), ...paloma(), ...HAMLETS.flatMap(hamlet), ...RUINS.flatMap(ruin)], !g.lean, () => { const T = g.scatter?.trees; return T?.length ? T.concat(groves()) : T; }, crown); }
  /** everything there is to show just now: of a place nobody has been to no more than its name */
  all() { const V = this.veil; return [...this.items.filter(i => i.poi || V.seen(i.x, i.z)).map(i => i.poi === 'town' || V.seen(i.x, i.z) ? i : (this.dark ??= {})[i.id] ??= { ...i, glyph: 'ask', look: 'ask', name: i.lab ? 'Unknown' : i.name, text: i.lab ? 'There is something on this side of the mesa.' : 'You have not been there yet.', offers: [], keep: [], hours: null, unknown: true }), ...living(this.g).filter(i => i.always || V.seen(i.x, i.z)), ...this.pins.map((p, i) => ({ id: 'pin:' + i, group: 'own', glyph: 'flag', name: p.name ?? `Marker ${i + 1}`, text: 'Yours.', x: p.x, z: p.z, y: heightAt(p.x, p.z), look: p.c, near: 99, always: true, pin: i }))]; }
  go(x, z, name, id) { this.to = { x, z, name, id }; this.fresh = null; this.aim = null; bus.emit('ui', 'click'); } stop() { this.to = null; this.aim = null; this.set(null); }
  pin(x, z, c) { if (this.pins.length > 11) this.pins.shift(); this.pins.push(this.fresh = { x, z, c }); }
  /** the marker put down last, if that was after the waypoint and it is still there */
  get mark() { return this.fresh && this.pins.includes(this.fresh) ? this.fresh : null; }
  /** the waypoint comes first, then the job one is on */
  target() { const g = this.g, p = g.player; if (g.lab || g.arrival || p.car || p.seat?.car && !p.seat.veh?.hire) return null; if (this.to) return this.to; const j = g.missions?.current(); return j?.at ? { x: j.at[0], z: j.at[1], name: j.title, job: j.id } : null; }
  set(P) { if (!P) { if (!this.way) return; this.way = null; } else this.way = { P, ...turns(P) }; this.seg = 1; this.done = 0; this.off = 0; this.ver++; this.sheet().route(P); }
  /** where one is on the way: { left: metres to go, turn: the next one, in: metres to it } */
  read() { const w = this.way; if (!w) return null; const t = w.T.find(t => t.d > Math.max(8, this.done + 4)); return { left: Math.max(0, w.total - this.done) + this.gap, turn: t ?? null, in: t ? t.d - this.done : 0 }; }
  update(dt, open) { const g = this.g, p = g.player.pos;
    if (g.state === 'play' || g.state === 'talk') this.veil.walk(p, !!g.player.car || !!g.player.seat?.car); this.veil.fresh = false;
    const T = this.target(); this.goal = T; if (!T) { this.work = null; this.aim = null; if (this.way) this.set(null); return; }
    if (this.to && hyp(p.x - T.x, p.z - T.z) < 14 && !open) { g.ui.toast(T.name ? `${T.name}. You are there.` : 'You are there.', 4, 'gold'); this.stop(); return; }
    if (!settings.route && !open) { this.work = this.aim = null; if (this.way) this.set(null); return; }
    if (!this.aim || hyp(this.aim.x - T.x, this.aim.z - T.z) > 25) { this.aim = { x: T.x, z: T.z }; this.work = find(p.x, p.z, T.x, T.z); }
    if (this.work) { const t0 = performance.now(), most = open ? 30 : 1.1; do { const r = this.work.next(); if (r.done) { this.work = null; this.set(r.value); break; } } while (performance.now() - t0 < most); }
    const w = this.way; if (!w) return; let best = 1e9, at = this.seg, d = 0; for (let i = Math.max(1, this.seg - 4); i < Math.min(w.P.length, this.seg + 26); i++) { const a = w.P[i - 1], b = w.P[i], dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.z - a[1]) * dz) / l)), q = hyp(a[0] + dx * u - p.x, a[1] + dz * u - p.z); if (q < best) { best = q; at = i; d = w.L[i - 1] + Math.sqrt(l) * u; } } this.seg = at; this.done = d; this.gap = best;
    /* somebody who goes another way is not told off, only led on from there */ this.off = best > 42 ? this.off + dt : 0; if (this.off > 1.2 && !this.work) { this.off = 0; this.work = find(p.x, p.z, T.x, T.z); } }
  save() { return { seen: this.veil.save(), pins: this.pins, known: [...this.known], to: this.to }; }
  load(s, stamped) { this.veil.load(s?.seen, stamped); this.pins = s?.pins ?? []; this.known = new Set(s?.known ?? []); this.to = s?.to ?? null; this.aim = null; }
  /** done while the game loads, so that the first way costs nothing */
  *ready() { yield* build(); }
}
