// The one saved game, as it lies in the browser. The menu reads it long before there is a country to put it into.
import { PLACES, placeOf } from './profile.js'; import { POI } from '../world/layout.js';
const KEY = 'hollow-meridian.save';
export const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
export const keep = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* full, or not allowed */ } };
export const forget = () => localStorage.removeItem(KEY);
/** where the saved game stands, in words */ export const savedAt = s => s.lab ? PLACES.lab : PLACES[placeOf({ x: s.pos[0], y: s.pos[1], z: s.pos[2] }, POI)] ?? 'Open country';
