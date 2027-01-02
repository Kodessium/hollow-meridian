// What has been seen of the country. The map stays blank where nobody has been.
import { heightAt } from '../world/heightfield.js'; import { POI } from '../world/layout.js';
const N = 128, S = 64, HALF = 4096;
export class Veil {
  constructor() { this.v = new Uint8Array(N * N); this.last = [1e9, 1e9]; this.fresh = true; }
  /** a guest is handed a sheet with the town on it; the rest is up to the guest */
  start() { this.v.fill(0); this.show(0, 0, 330); this.show(0, -160, 200); this.last = [1e9, 1e9]; this.fresh = true; }
  show(x, z, r) { const a = (x + HALF) / S - .5, b = (z + HALF) / S - .5, q = r / S, v = this.v; let c = false; for (let j = Math.max(0, Math.floor(b - q - 1)); j <= Math.min(N - 1, b + q + 1); j++) for (let i = Math.max(0, Math.floor(a - q - 1)); i <= Math.min(N - 1, a + q + 1); i++) { const s = Math.max(0, Math.min(1, q + .5 - Math.hypot(i - a, j - b))) * 255 | 0, k = j * N + i; if (s > v[k]) { v[k] = s; c = true; } } if (c) this.fresh = true; return c; }
  /** from high ground one sees farther, from a train the land on both sides */
  walk(p, wide = false) { if (p.y < -100 || Math.hypot(p.x - this.last[0], p.z - this.last[1]) < 24) return; this.last = [p.x, p.z]; let up = 0; for (let k = 0; k < 8; k++) up += p.y - heightAt(Math.max(-4090, Math.min(4090, p.x + Math.cos(k * .785) * 420)), Math.max(-4090, Math.min(4090, p.z + Math.sin(k * .785) * 420))); this.show(p.x, p.z, Math.min(900, (wide ? 430 : 300) + Math.max(0, up / 8) * 3.2)); }
  seen(x, z) { const i = Math.round((x + HALF) / S - .5), j = Math.round((z + HALF) / S - .5); return i >= 0 && j >= 0 && i < N && j < N && this.v[j * N + i] > 118; }
  get share() { let n = 0; for (const a of this.v) if (a > 118) n++; return n / this.v.length; }
  save() { let s = ''; for (let k = 0; k < this.v.length; k += 8) { let b = 0; for (let q = 0; q < 8; q++) if (this.v[k + q] > 118) b |= 1 << q; s += String.fromCharCode(b); } return btoa(s); }
  /** a saved game from before knows only which places were stamped */
  load(s, stamped) { this.start(); if (s) { const b = atob(s); for (let k = 0; k < this.v.length; k++) if (b.charCodeAt(k >> 3) >> (k & 7) & 1) this.v[k] = 255; } else for (const id in stamped ?? {}) if (POI[id]) this.show(POI[id].x, POI[id].z, 420); this.fresh = true; }
}
