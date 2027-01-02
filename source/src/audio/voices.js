// The recorded voices: one file for each person, fetched when they come near, played from their mouth, and heard on their lips.
import * as THREE from 'three/webgpu'; import { close, lineOf } from './desk.js'; import { settings } from '../core/settings.js'; import { B } from '../actors/skeleton.js';
/** what is said of a line that can be chosen: the price behind it is not. [words, price] */
export const spoken = q => { const m = q.match(/^(.*?)\s*\((\$\d+)\)$/); return m ? [m[1], m[2]] : [q, '']; };
const V = new THREE.Vector3(), STEP = .012;
export class Voices {
  constructor(sound) { this.s = sound; this.I = null; this.files = new Map(); this.live = []; fetch('./assets/voice/index.json').then(r => r.ok ? r.json() : null).then(j => { this.I = j; }).catch(() => { }); }
  /** what a sentence sounds like from this person: null when nobody has recorded it */
  line(id, text) { return lineOf(this.I, id, text); }
  file(id) { let f = this.files.get(id); if (!f) this.files.set(id, f = fetch('./assets/voice/' + id + '.bin').then(r => { if (!r.ok) throw new Error('voice ' + id); return r.arrayBuffer(); }).catch(() => { this.files.delete(id); return null; })); return f; }
  /** someone is within earshot: have their file ready */
  near(id) { if (this.I?.[id]) this.file(id); }
  /** starts the sentence of a say event; false when there is no recording of it */
  say(e) { const S = this.s, c = S.c, n = e.n, L = n.speech?.line; if (!L || settings.voices <= 0) return !!L; const v = { n, sp: n.speech, L, env: null, k: 1 }; n.speech.v = v; this.file(L.id).then(b => b && c.decodeAudioData(b.slice(L.off, L.off + L.len))).then(a => { if (!a || n.speech !== v.sp) return; this.start(v, a); }).catch(err => console.warn('voice', L.id, err)); return true; }
  /** the one who tells it: from nowhere in particular, close, warm, and everything else steps back while it lasts */
  tell(sp) { const S = this.s, L = sp.line; this.off(); if (!S.on || !L || settings.voices <= 0) return; const c = S.c, v = this.told = { sp, L }; this.file(L.id).then(b => b && c.decodeAudioData(b.slice(L.off, L.off + L.len))).then(a => { if (!a || this.told !== v) return; const { src, away } = Object.assign(v, close(c, a, this.held ? 0 : L.r, S.master, S.rev.hall)); src.start(); this.duck(true); src.onended = () => { away(); if (this.told === v) { this.told = null; this.duck(false); } }; }).catch(e => console.warn('teller', e)); }
  duck(on) { const S = this.s, t = S.c.currentTime, k = on ? .5 : 1; for (const n of [S.sfx, S.amb, S.mus]) n.gain.setTargetAtTime(k, t, on ? .25 : .9); }
  /** the game stands still, and so does he */
  hold(on) { if (this.held === on) return; this.held = on; const v = this.told; if (!v?.src) return; const t = this.s.c.currentTime; v.g.gain.setTargetAtTime(on ? 0 : 1.5 * settings.voices, t, .02); v.src.playbackRate.setValueAtTime(on ? 0 : v.L.r, on ? t + .08 : t); }
  off() { const v = this.told; this.told = null; if (!v?.src) return; const t = this.s.c.currentTime; v.g.gain.setTargetAtTime(0, t, .05); v.src.stop(t + .3); this.duck(false); }
  start(v, a) { const S = this.s, c = S.c, d = a.getChannelData(0), W = a.sampleRate * STEP | 0, n = Math.ceil(d.length / W), E = v.env = new Float32Array(n); let top = 1e-4; for (let i = 0; i < n; i++) { let s = 0; const o = i * W, m = Math.min(W, d.length - o); for (let k = 0; k < m; k += 3) s += d[o + k] ** 2; E[i] = Math.sqrt(s / (m / 3)); if (E[i] > top) top = E[i]; } for (let i = 0; i < n; i++) E[i] = Math.min(1, E[i] / top * 1.35);
    const s = v.src = c.createBufferSource(), g = v.g = c.createGain(), f = v.f = c.createBiquadFilter(), p = v.p = S.pan(this.mouth(v.n), 2.2, 1.15, 200, true), w = v.w = c.createGain(); s.buffer = a; s.playbackRate.value = v.L.r; f.type = 'lowpass'; f.frequency.value = 18000; g.gain.value = 0; w.gain.value = 0; s.connect(g).connect(f).connect(p).connect(S.sfx); f.connect(w); w.connect(S.rev.room); v.t0 = c.currentTime; s.start(); this.live.push(v); this.tune(v, true); s.onended = () => { v.over = 1; }; }
  mouth(n) { return n.h.dist < 60 && n.h.body.mesh.visible ? n.h.bone(B.head, V) : V.set(n.pos.x, n.pos.y + 1.55, n.pos.z); }
  tune(v, now) { const S = this.s, c = S.c, t = c.currentTime, n = v.n, p = this.mouth(n), L = S.g.camera.position, d = Math.hypot(p.x - L.x, p.y - L.y, p.z - L.z), wl = S.wall(p.clone()), set = (q, x, k = .06) => now ? q.setValueAtTime(x, t) : q.setTargetAtTime(x, t, k), me = S.g.talkWith === n || S.g.player === n; S.setP(v.p, p); set(v.g.gain, (me ? 1.35 : 1.1) * settings.voices * (1 - wl * .75)); /* words lose their edges with distance, and most of the rest behind a wall */ set(v.f.frequency, Math.max(700, 16000 / (1 + d * .045)) * (1 - wl) + 520 * wl); set(v.w.gain, S.shut > .3 ? .05 : S.g.places.inside * .28 + (L.y < -100 ? .4 : 0)); }
  /** how open the mouth is right now, 0..1 */
  level(v) { if (!v?.env || v.over) return v?.env ? 0 : .0; const i = (this.s.c.currentTime - v.t0) * v.L.r / STEP | 0; return i < v.env.length ? v.env[i] : 0; }
  update() { for (let i = this.live.length - 1; i >= 0; i--) { const v = this.live[i]; if (v.over) { v.p.disconnect(); v.w.disconnect(); this.live.splice(i, 1); continue; } if (v.n.speech !== v.sp || v.n.gone) { if (!v.cut) { v.cut = 1; const t = this.s.c.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, .035); v.src.stop(t + .2); } continue; } this.tune(v); /* a Regular that slips a tooth */ if (v.n.glitchT > 0) v.src.playbackRate.setTargetAtTime(v.L.r * (Math.random() < .12 ? .55 : 1 + (Math.random() - .5) * .14), this.s.c.currentTime, .02); } }
}
