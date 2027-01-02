import { JOBS } from './story.js'; import { bus } from '../core/bus.js';
export class Missions {
  constructor(g) { this.g = g; this.a = {}; this.track = null; this.paid = new Set(); this.t = 0; }
  has(id) { return !!this.a[id]; } at(id, s) { return this.a[id] && !this.a[id].done && this.a[id].step === s; }
  start(id, quiet) { if (this.a[id]) return false; this.a[id] = { step: 0 }; if (!this.track || this.a[this.track]?.done || id !== 'tally') this.track = id; if (!quiet) { this.g.ui.toast(`New in your journal: ${JOBS[id].title}`, 5, JOBS[id].color ?? ''); bus.emit('ui', 'job'); } return true; }
  done(id) { const m = this.a[id]; if (!m || m.done) return; m.done = true; bus.emit('settled', id); const J = JOBS[id]; if (J.pay) this.g.pay(J.pay); this.g.ui.toast(`${J.title}. ${J.done}`, 7, 'gold'); bus.emit('ui', 'job'); if (this.track === id) this.track = Object.keys(this.a).filter(k => !this.a[k].done).at(-1) ?? null; this.g.save(); }
  get owed() { return this.g.npcs.filter(n => n.bound && !this.paid.has(n.id)).reduce((s, n) => s + n.def.bounty, 0); }
  payBounties() { const o = this.owed; for (const n of this.g.npcs) if (n.bound) this.paid.add(n.id); this.g.pay(o); this.g.ui.toast(`Paid $${o}`, 4, 'gold'); }
  info(id) { const m = this.a[id], J = JOBS[id], g = this.g, s = J.steps[Math.min(m.step, J.steps.length - 1)]; let at = null; if (!m.done) try { at = s.at?.(g) ?? null; } catch { } return { id, title: J.title, color: J.color, text: typeof s.t === 'function' ? s.t(g) : s.t, at, done: m.done, doneText: J.done }; }
  current() { const ride = this.g.arrival?.card ?? this.g.riding; if (ride) return ride; return this.track && this.a[this.track] ? this.info(this.track) : null; } list(all) { return Object.keys(this.a).filter(k => all || !this.a[k].done).map(k => this.info(k)); }
  update(dt) { if ((this.t -= dt) > 0) return; this.t = .3; for (const id in this.a) { const m = this.a[id]; if (m.done) continue; const S = JOBS[id].steps; let n = 0; while (m.step < S.length && S[m.step].ok(this.g) && n++ < 5) { S[m.step].on?.(this.g); m.step++; if (m.step < S.length && this.track === id) { this.g.ui.toast(this.info(id).text, 5); bus.emit('ui', 'click'); } } if (m.step >= S.length) this.done(id); } }
}
