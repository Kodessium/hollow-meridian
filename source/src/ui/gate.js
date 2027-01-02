// Before the game: the menu stands within a second or two in front of a picture of the street, while the country itself is still being built behind it. One can read, choose, and write a name; whoever wants to go in is led in as soon as there is something to step into.
import { saved } from '../core/save.js'; import { written } from '../core/settings.js'; import { gauge } from './parts.js'; import { Prologue, fetchVoice } from './prologue.js'; import { CAST } from '../game/cast.js'; import { PASSENGERS } from '../game/passengers.js'; import { FOLK } from '../game/settlers.js';
const el = (cls, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; };
/** what the menu asks of the game, answered by nobody yet */
export class Gate {
  constructor() { written(); this.npcs = [...CAST, ...PASSENGERS, ...FOLK].map(def => ({ def })); this.sound = { start() { } }; this.wish = null; /** whether the way leads into the train: whoever has never been here can go nowhere else */ this.aboard = !saved(); this.closed = new Promise(ok => { this.told = ok; }); const ui = document.getElementById('ui'); this.still = el('still'); this.wait = el('load', `<h1>Hollow Meridian</h1>${gauge()}<p></p>`); this.foot = el('coming', `${gauge()}<p></p>`); ui.append(this.still, this.wait, this.foot); this.got = this.made = 0; this.show(); setTimeout(fetchVoice, 1200); }
  /** half of the line is what has come over the wire, half what has been made of it */
  show() { for (const e of [this.wait, this.foot]) e.querySelector('b').style.transform = `translateX(${((this.got + this.made) / 2 - 1) * 100}%)`; }
  part(f) { this.got = f; this.show(); }
  step(f, t) { this.made = f; this.show(); for (const e of [this.wait, this.foot]) e.querySelector('p').textContent = t; }
  booth(on) { this.mirror = on; } applySettings() { } save() { }
  /** the story begins at once: it is dark in the tunnel anyway */ begin(kind) { this.aboard = true; const P = new Prologue(kind, this.wait.parentNode); this.wait.classList.add('quiet'); this.go(g => { g.begin(kind, P); }); } continue() { this.aboard = false; this.go(g => g.continue()); }
  /** somebody wants to go in: the curtain comes down now, and goes up on the other side */
  go(wish) { this.wish = wish; this.wait.classList.add('on'); this.menu.hide(); }
  /** the country is there: the picture of it goes */
  open() { this.foot.remove(); this.still.classList.add('out'); setTimeout(() => this.still.remove(), 1400); }
  /** nobody waits any more */
  close() { this.gone = true; this.told(); this.wait.remove(); this.foot.remove(); this.still.remove(); }
}
