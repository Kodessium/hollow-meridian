// Deterministic noise + RNG shared by the bake tools and the runtime.
export function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const hash2 = (x, y, s = 0) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const P = new Uint8Array(512); { const r = mulberry32(90211), p = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0; [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
const GX = new Float64Array(256), GY = new Float64Array(256); for (let i = 0; i < 256; i++) { GX[i] = Math.cos(i / 256 * Math.PI * 2); GY[i] = Math.sin(i / 256 * Math.PI * 2); }
/** 2D gradient noise, roughly [-1, 1] */
export function noise2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
  const a = P[P[X] + Y], b = P[P[X + 1] + Y], c = P[P[X] + Y + 1], d = P[P[X + 1] + Y + 1];
  const n00 = GX[a] * xf + GY[a] * yf, n10 = GX[b] * (xf - 1) + GY[b] * yf, n01 = GX[c] * xf + GY[c] * (yf - 1), n11 = GX[d] * (xf - 1) + GY[d] * (yf - 1);
  const l = n00 + u * (n10 - n00), m = n01 + u * (n11 - n01); return (l + v * (m - l)) * 1.55;
}
export function fbm(x, y, o = 5, l = 2.03, g = .5) { let a = .5, s = 0, n = 0; for (let i = 0; i < o; i++) { s += a * noise2(x, y); n += a; const t = x * l * .8 - y * l * .6; y = x * l * .6 + y * l * .8 + 17.3; x = t + 9.1; a *= g; } return s / n; }
export function ridged(x, y, o = 5, l = 2.07, g = .5) { let a = .5, s = 0, n = 0, w = 1; for (let i = 0; i < o; i++) { let r = 1 - Math.abs(noise2(x, y)); r *= r; s += a * r * w; n += a; w = Math.min(1, r * 1.6); const t = x * l * .8 - y * l * .6; y = x * l * .6 + y * l * .8 + 31.7; x = t + 5.3; a *= g; } return s / n; }
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
