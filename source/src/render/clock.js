// How long the graphics card really works on a picture. From the first pass to the last is not it: in between the card waits for the script, and a slow script would look like a slow card.
// Every pass writes down when it began and ended; what counts is the time during which at least one of them was running.
const PASSES = 128;
export class CardClock {
  constructor(renderer) { const d = this.dev = renderer.backend.device; this.on = !!d?.features.has('timestamp-query'); this.busy = false; if (!this.on) return; this.set = d.createQuerySet({ type: 'timestamp', count: PASSES * 2 }); this.sum = d.createBuffer({ size: PASSES * 16, usage: 0x200 | 4 }); this.out = d.createBuffer({ size: PASSES * 16, usage: 1 | 8 }); }
  begin() {
    const d = this.dev, make = d.createCommandEncoder; this.busy = true; this.n = 0;
    d.createCommandEncoder = o => { const e = make.call(d, o); for (const k of ['beginRenderPass', 'beginComputePass']) { const open = e[k]; e[k] = p => { const i = this.n; if (i >= PASSES || p?.timestampWrites) return open.call(e, p); this.n++; const pass = open.call(e, { ...p, timestampWrites: { querySet: this.set, beginningOfPassWriteIndex: i * 2, endOfPassWriteIndex: i * 2 + 1 } }); return pass; }; } return e; };
  }
  /** milliseconds, or 0 when nothing could be read */
  async end() {
    const d = this.dev, n = this.n; delete d.createCommandEncoder; if (!n) { this.busy = false; return 0; }
    try { const e = d.createCommandEncoder(); e.resolveQuerySet(this.set, 0, n * 2, this.sum, 0); e.copyBufferToBuffer(this.sum, 0, this.out, 0, n * 16); d.queue.submit([e.finish()]); await this.out.mapAsync(1); const T = new BigInt64Array(this.out.getMappedRange()), L = []; for (let i = 0; i < n; i++) if (T[i * 2] && T[i * 2 + 1] > T[i * 2]) L.push([Number(T[i * 2] - T[0]) / 1e6, Number(T[i * 2 + 1] - T[0]) / 1e6]); this.out.unmap(); L.sort((a, b) => a[0] - b[0]); let sum = 0, to = -1e9; for (const [a, b] of L) { if (b <= to) continue; sum += b - Math.max(a, to); to = b; } return sum; }
    finally { this.busy = false; }
  }
}
