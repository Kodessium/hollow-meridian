// The one who tells it: an old voice over the whole story. It opens in the dark of the last tunnel, in the year 2121, says a few words whenever a chapter begins, and reads the end.
import { settings } from '../core/settings.js'; import { OPENING, CHAPTERS, ASIDES } from './telling.js';
export class Tale {
  constructor(g) { this.g = g; this.q = []; this.now = null; this.t = 0; this.wait = 6; /** the first words, when they were begun before the game was there (ui/prologue.js) */ this.said = null; }
  get told() { return this.g.story.f.told ??= ['valley']; }
  /** the chapter one is in */
  get chapter() { const T = this.told; return CHAPTERS.filter(c => T.includes(c.id)).at(-1) ?? CHAPTERS[0]; }
  get name() { const c = this.chapter; return `Chapter ${c.no.toLowerCase()}. ${c.title}`; }
  /** what has been told so far, for the journal */
  get past() { const T = this.told, k = this.g.kind; return CHAPTERS.filter(c => T.includes(c.id)).map(c => ({ ...c, t: c.t.any ?? c.t[k] ?? [...OPENING[k].dark, ...OPENING[k].ride] })); }
  get busy() { return !!this.said || !!this.now || this.q.length > 0; }
  length(t) { const L = this.g.sound?.voices.line('teller', t); return L ? L.d + .15 : 1.6 + t.length * .066; }
  /** how long the rest of it takes */
  get left() { return (this.said?.left ?? 0) + (this.now ? Math.max(0, this.t) : 0) + this.q.reduce((s, x) => s + x.d + x.gap, 0); }
  /** gap: silence before a line */
  tell(L, { gap = .55, first = 0, dark, mute } = {}) { for (const t of L) this.q.push({ t, d: this.length(t), gap: this.q.length || this.now ? gap : first, dark, mute }); this.g.sound?.voices.near('teller'); return new Promise(r => { this.q.at(-1).done = r; }); }
  /** the curtain is down and the train can be heard: the first words, if they are not being told already. Settles when they have been said, or somebody would rather not */
  dark() { const P = this.said; return P ? P.over.then(() => { if (this.said === P) this.said = null; }) : this.tell(OPENING[this.g.kind].dark, { dark: 1, first: .4, gap: .9 }); }
  ride() { return this.tell(OPENING[this.g.kind].ride, { first: 1, gap: .75 }); }
  stop() { this.said?.stop(); this.said = null; const L = [this.now, ...this.q]; this.q = []; this.now = this.speech = null; this.g.sound?.voices.off(); this.g.ui.told(null); for (const x of L) x?.done?.(); }
  aside(id) { const T = this.told; if (T.includes(id) || this.g.state !== 'play' || this.g.arrival || this.g.lab || this.busy) return; T.push(id); this.tell(ASIDES[id]); }
  /** a game taken up again: what lies behind is not told once more */
  resume() { this.stop(); const f = this.g.story.f; if (!f.told) { f.told = ['valley']; for (const c of CHAPTERS) if (c.if(this.g) && !f.told.includes(c.id)) f.told.push(c.id); } this.wait = 6; }
  chapters(dt) { const g = this.g; if (this.busy || g.arrival || g.state !== 'play' || g.player.down || g.talkWith || g.witness.open || g.npcs.some(n => n.speech && n.pd < 14 || n.state === 'fight' && n.pd < 40) || (this.wait -= dt) > 0) return; this.wait = .5; const T = this.told; /* never two at once: the latest of those that have begun, and the rest are behind you */ const L = CHAPTERS.filter(c => !T.includes(c.id) && c.if(g)); if (L.length) { const c = L.at(-1); for (const x of L) T.push(x.id); g.ui.chapter(c.no, c.title); this.wait = 20; this.tell(c.t.any ?? c.t[g.kind], { first: 1.6 }); return; }
    const W = g.env.cur; if (W.snow > .2) this.aside('snow'); else if (W.rain > .8) this.aside('storm'); }
  /** dt: 0 while the game stands still */
  update(dt) { const g = this.g; this.said?.hold(g.state === 'pause'); if (g.sound?.on) g.sound.voices.hold(!(dt > 0)); if (!(dt > 0)) return; this.chapters(dt); if (this.said || !this.busy) return; if (this.now?.dark && g.input.press('Enter')) { this.stop(); return; }
    if (this.now) { if ((this.t -= dt) <= 0) { const x = this.now; this.now = this.speech = null; if (!this.q.length || this.q[0].gap > .8) g.ui.told(null); x.done?.(); } return; }
    const x = this.q[0]; if ((x.gap -= dt) > 0 || g.state === 'talk') return; this.q.shift(); this.now = x; this.t = x.d; this.speech = { line: g.sound?.voices.line('teller', x.t) }; g.sound?.voices.tell(this.speech); if (!x.mute) g.ui.told(x.t, x.dark, !this.speech.line || settings.voices <= 0); }
}
