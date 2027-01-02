// The lifts in the white cores of the smaller towers: whoever lives upstairs steps in here and is gone. Two leaves of brushed steel, one behind the other, slide aside in front of a small lit cabin; a leg between them opens them again.
import { forget } from '../render/share.js'; import { Kit } from '../render/kit.js'; import { STEEL } from './glazing.js'; import { bus } from '../core/bus.js';
const { abs, max, min, sin, cos } = Math;
/** in metres from the middle of the core: x to the middle of the doorway, z from the front of its frame inwards */ export const CAR = { x: .68, w: 1.06, h: 2.2, leaf: .16, deep: 1.31, proud: .04 };
const TIME = 1.15;
export class HomeLift {
  /** o: id, x, y, z, a: the tower; core: the radius of its core */
  constructor({ scene, phys }, o) { Object.assign(this, { scene, phys, o }); this.c = cos(o.a); this.s = sin(o.a); this.R = o.core + CAR.proud; this.open = 0; this.want = 0; this.pair = this.leaf([0, 1]); this.two = [this.leaf([0]), this.leaf([1])]; const [x, z] = this.at(CAR.x, this.R - CAR.leaf); this.gate = phys.add({ x, z, yaw: o.a, hx: CAR.w / 2, hz: .06, y0: o.y, y1: o.y + CAR.h, kind: 1 }); this.place(); }
  /** the far leaf runs behind the near one */
  leaf(L) { const k = new Kit(78); for (const i of L) { k.box((i ? .5 : -.5) * CAR.w / 2, 0, -i * .045, CAR.w / 2 + .012, CAR.h, .035, STEEL, { tint: [.8, .8, .82] }); k.box((i ? .5 : -.5) * CAR.w / 2, 1.02, -i * .045 + .02, CAR.w / 2 - .06, .012, .004, STEEL, { tint: [.5, .5, .52] }); } const g = k.build({ shadow: false }); g.name = 'homelift'; g.rotation.y = this.o.a; this.scene.add(g); return g; }
  at(x, z) { return [this.o.x + x * this.c + z * this.s, this.o.z - x * this.s + z * this.c]; }
  get front() { return this.at(CAR.x, this.R + .95); } get inside() { return this.at(CAR.x, this.R - .84); }
  place() { const u = this.open * this.open * (3 - 2 * this.open), shut = !this.open; this.pair.visible = shut; this.two.forEach((g, i) => { g.visible = !shut; const [x, z] = this.at(CAR.x - u * CAR.w * (i ? 1 : .5), this.R - CAR.leaf); g.position.set(x, this.o.y, z); }); if (shut) { const [x, z] = this.at(CAR.x, this.R - CAR.leaf); this.pair.position.set(x, this.o.y, z); } this.gate.y1 = this.open > .45 ? this.o.y - 9 : this.o.y + CAR.h; this.gate.y0 = this.gate.y1 - CAR.h; }
  /** between the leaves, or anywhere in the cabin */
  holds(p, all) { const dx = p.x - this.o.x, dz = p.z - this.o.z, x = dx * this.c - dz * this.s - CAR.x, z = dx * this.s + dz * this.c - this.R; return abs(x) < CAR.w / 2 + .1 && z < .3 && z > (all ? -CAR.deep : -.52) && abs(p.y - this.o.y) < 1; }
  /** keeps the doors open for as long as somebody goes on asking */ ask() { if (!this.want && !this.open) bus.emit('hoist', { p: this.pair.position, bell: 1 }); this.want = .2; }
  update(dt, p, folk) { if (this.want > 0) this.want = max(0, this.want - dt); if (!this.want && !this.open) return; const on = this.want > 0 || this.holds(p, true) || folk.some(n => this.holds(n.pos)), was = this.open; this.open = on ? min(1, was + dt / TIME) : max(0, was - dt / TIME); if (this.open !== was) { if (!on && was === 1) bus.emit('hoist', { p: this.pair.position, doors: 1 }); this.place(); } }
  show(on) { if (!on) { this.pair.visible = false; for (const g of this.two) g.visible = false; } else this.place(); }
  dispose() { for (const g of [this.pair, ...this.two]) { this.scene.remove(g); g.traverse(m => { forget(m); m.geometry?.dispose(); }); } this.phys.remove([this.gate]); } }
