// The smallest Ogg Opus files there are: two headers and the sound. Used for the voices and for everything that was recorded.
import OpusScript from 'opusscript';
const CRC = Uint32Array.from({ length: 256 }, (_, i) => { let r = i << 24; for (let k = 0; k < 8; k++) r = r & 0x80000000 ? r << 1 ^ 0x04c11db7 : r << 1; return r >>> 0; });
/** channels: [Float32Array, ...] at sr (24000 or 48000); rate: bits a second. In frames of 20 ms */
export function opus(channels, sr, rate) {
  const ch = channels.length, a = channels[0], F = sr / 50, up = 48000 / sr, enc = new OpusScript(sr, ch, OpusScript.Application.AUDIO); enc.setBitrate(rate); const packets = [];
  for (let i = 0; i < a.length + F; i += F) { const b = Buffer.alloc(F * 2 * ch); for (let q = 0; q < F; q++) for (let c = 0; c < ch; c++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round((channels[c][i + q] ?? 0) * 32767))), (q * ch + c) * 2); packets.push(Buffer.from(enc.encode(b, F))); } enc.delete();
  const pages = []; let seq = 0; const page = (list, gran, type) => { const seg = []; for (const p of list) { let n = p.length; while (n >= 255) { seg.push(255); n -= 255; } seg.push(n); } const h = Buffer.alloc(27 + seg.length); h.write('OggS', 0, 'latin1'); h[5] = type; h.writeBigUInt64LE(BigInt(gran), 6); h.writeUInt32LE(7, 14); h.writeUInt32LE(seq++, 18); h[26] = seg.length; Buffer.from(seg).copy(h, 27); const b = Buffer.concat([h, ...list]); let c = 0; for (const x of b) c = (c << 8 ^ CRC[(c >>> 24 ^ x) & 255]) >>> 0; b.writeUInt32LE(c, 22); pages.push(b); };
  const head = Buffer.alloc(19); head.write('OpusHead', 0, 'latin1'); head[8] = 1; head[9] = ch; head.writeUInt16LE(312, 10); head.writeUInt32LE(sr, 12); const tags = Buffer.alloc(8 + 4 + 2 + 4); tags.write('OpusTags', 0, 'latin1'); tags.writeUInt32LE(2, 8); tags.write('hm', 12, 'latin1'); page([head], 0, 2); page([tags], 0, 0);
  let cur = [], size = 0, done = 0; for (const p of packets) { const s = Math.floor(p.length / 255) + 1; if (size + s > 255) { page(cur, done * 960, 0); cur = []; size = 0; } cur.push(p); size += s; done++; } page(cur, Math.min(done * 960, a.length * up + 312), 4); return Buffer.concat(pages);
}
