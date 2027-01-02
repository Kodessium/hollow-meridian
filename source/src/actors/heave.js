// Flesh has weight. The front of a grown woman's chest follows her ribs a moment later, held by corset and waistcoat: next to nothing while she walks, one to two centimetres from end to end while she runs.
// Skin and every layer of cloth hang there on the same two small bones (clavicle_pec), about half of their weight, so a push on those two moves all of it together and nothing comes through anything.
// Numbers: without support 4 cm walking and 15 cm running, half of it up and down (Scurr and others 2011); a corset of the time leaves a small part of that.
import { B } from './skeleton.js'; import { SPECS } from './cast-specs.js';
const PEC = [B.clavicle_pecL, B.clavicle_pecR], TUNE = 27, CALM = .3, MOST = .024;
/* grown women, by the age written in the cast list; whoever is not in it, or a child, has none of this */ const GROWN = new Set(SPECS.filter(s => s.f && !s.kid && s.years >= 18).map(s => s.id));
export const heaves = h => GROWN.has(h.id);
export class Heave {
  constructor() { this.y = this.v = this.d = 0; this.was = null; }
  /** P the places of the bones, dt the time gone by, S how tall the person is drawn */
  run(P, dt, S) { const to = P[B.chest * 3 + 1]; /* set down somewhere else, or a picture that took too long */ if (this.was === null || Math.abs(to - this.was) > .25 || dt > .12) { this.y = to; this.v = this.d = 0; this.was = to; return; } if (dt > 0) { const up = (to - this.was) / dt, n = Math.max(1, Math.ceil(dt / .006)), h = dt / n; for (let i = 1; i <= n; i++) { const at = this.was + (to - this.was) * i / n; this.v += (TUNE * TUNE * (at - this.y) + 2 * CALM * TUNE * (up - this.v)) * h; this.y += this.v * h; } this.was = to; this.d = MOST * Math.tanh((this.y - to) / MOST); } for (const b of PEC) P[b * 3 + 1] += this.d * S; }
}
