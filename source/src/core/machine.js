// How strong is this computer? A short picture test (trial.js) says it before anything is loaded. Nobody has to know what a preset is.
import { tryCard } from './trial.js'; const KEY = 'hollow-meridian-machine';
/** the name people know it by. Asking takes half a second, so nobody asks while the game loads */
function cardName() { try { const c = document.createElement('canvas').getContext('webgl'), e = c.getExtension('WEBGL_debug_renderer_info'), s = c.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : c.RENDERER); c.getExtension('WEBGL_lose_context')?.loseContext(); return (/ANGLE \([^,]*, *([^,(]*(?:\((?:TM|R)\)[^,(]*)*)/.exec(s)?.[1] ?? s).replace(/\((?:TM|R)\)/g, '').replace(/ (Direct3D|OpenGL|Vulkan).*/, '').replace(/ +/g, ' ').trim(); } catch { return ''; } }
let name = null; export const machine = { get name() { return name ??= cardName(); }, get shared() { return /Intel(?!.*Arc)|UHD|Iris|Vega|Radeon Graphics|Radeon \d{3}M|Adreno|Mali/i.test(this.name); }, ms: 0, preset: null };
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { return null; } }, keep = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* private window: it will be measured again */ } };
/** which of the picture qualities suits this card; measured once, and again when the card changes */
export async function suits() { const old = read(), beside = await new Promise(ok => { const w = new Worker(new URL('./trial.worker.js', import.meta.url), { type: 'module' }); w.onmessage = ({ data }) => ok(data); w.onerror = () => ok(null); w.postMessage(old); }), { m, slots } = beside ?? /* a browser that has no card for helpers */ await tryCard(old); judge(m); return { slots }; }
const judge = m => { keep(m); machine.ms = m.ms; machine.preset = LEVELS[Math.max(0, fits(m) - (m.down | 0))]; };
/** a browser without the new way to the card, or one told not to use it */ export async function tooOld() { const m = read(); judge(m?.k === 'old' ? m : { k: 'old', ms: 0, down: 0 }); return { slots: 0 }; }
const LEVELS = ['low', 'medium', 'high', 'ultra'];
/** what a picture of each quality costs the card, in units of the short test: a fixed part and one for every million points (measured in the street at Full HD, 2K and 4K); how much of the screen's points it should have at the least, and never fewer than so many million. The processor has no say: it needs the same time for every quality */
const COST = { medium: [1.6, 1.55, .4, 1.1], high: [2.5, 1.92, .55, 1.6], ultra: [5.4, 1.9, .9, 2] };
/** the best quality this computer can draw sharply on this very screen sixty times a second, with a little to spare. Dynamic resolution looks after the rest */
function fits({ ms }) { if (!ms) return 1; const mp = innerWidth * innerHeight * devicePixelRatio ** 2 / 1e6, few = (navigator.deviceMemory ?? 8) < 8; let i = 0; LEVELS.slice(1).forEach((l, k) => { const [a, b, part, least] = COST[l], need = ms * (a + b * Math.min(mp, Math.max(least, mp * part))); if (i === k && need < 14.5 && !(few && k > 0)) i = k + 1; }); return i; }
/** it kept up easily for a long while although it had been judged too slow once: one step back up from the next start on */
export function toSpare() { const m = read(); if (m && (m.down | 0) > 0) { m.down--; keep(m); return true; } return false; }
/** it did not keep up after all, with everything already turned down: one step simpler from the next start on */
export function tooMuch() { const m = read(); if (m && (m.down | 0) < 3) { m.down = (m.down | 0) + 1; keep(m); return true; } return false; }
