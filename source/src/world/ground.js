// The ground on the processor's side: how high it lies, how steep it is and what covers it. Nothing here needs the renderer, so the helpers that work beside the page use it too.
import { HALF, HN, CELL } from './layout.js';
export const field = { H: null, M: null, AO: null, layout: null };
/** bilinear terrain height (matches the GPU vertex path) */
export function heightAt(x, z) { const fx = Math.min(HN - 1.001, Math.max(0, (x + HALF) / CELL - .5)), fz = Math.min(HN - 1.001, Math.max(0, (z + HALF) / CELL - .5)), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * HN + i, H = field.H; return (H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + HN] * (1 - u) + H[k + HN + 1] * u) * v; }
export function slopeAt(x, z, out, e = 1.5) { return out.set(heightAt(x - e, z) - heightAt(x + e, z), 2 * e, heightAt(x, z - e) - heightAt(x, z + e)).normalize(); }
export function maskAt(x, z, c) { const n = 2048, i = Math.min(n - 1, Math.max(0, (x + HALF) / 4 | 0)), j = Math.min(n - 1, Math.max(0, (z + HALF) / 4 | 0)); return field.M[(j * n + i) * 4 + c] / 255; }
/** the same as the card sees it, between the dots */
export function maskSoft(x, z, c) { const n = 2048, u = Math.min(n - 1.001, Math.max(0, (x + HALF) / 4 - .5)), v = Math.min(n - 1.001, Math.max(0, (z + HALF) / 4 - .5)), i = u | 0, j = v | 0, f = u - i, g = v - j, k = (j * n + i) * 4 + c, M = field.M, r = n * 4; return ((M[k] * (1 - f) + M[k + 4] * f) * (1 - g) + (M[k + r] * (1 - f) + M[k + r + 4] * f) * g) / 255; }
