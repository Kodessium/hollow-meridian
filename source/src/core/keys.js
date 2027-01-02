// The keys a player can change. The game itself only ever hears the standard key of an action; this file translates.
import { settings, saveSettings } from './settings.js';

export const ACTIONS = [
  ['Moving', [['KeyW', 'Forward'], ['KeyS', 'Back'], ['KeyA', 'Left'], ['KeyD', 'Right'], ['ShiftLeft', 'Run, gallop'], ['AltLeft', 'Walk slowly'], ['Space', 'Jump'], ['ControlLeft', 'Crouch']]],
  ['People and things', [['KeyE', 'Talk, use, mount'], ['KeyT', 'Hold to read a loop'], ['KeyH', 'Whistle for your horse'], ['KeyG', 'Call a coach'], ['KeyX', 'Drink from the canteen'], ['KeyL', 'Lantern']]],
  ['Guns', [['KeyQ', 'Draw or put away'], ['KeyR', 'Reload']]],
  ['View', [['KeyC', 'Look behind you'], ['KeyV', 'Change camera'], ['KeyM', 'Map'], ['KeyJ', 'Journal'], ['KeyZ', 'Range of the small map'], ['KeyU', 'Hide the overlay']]],
];
const ALL = ACTIONS.flatMap(([, L]) => L.map(([k]) => k)), SAME = { ShiftRight: 'ShiftLeft', AltRight: 'AltLeft', ControlRight: 'ControlLeft' };
/** keys that always mean the same thing */
export const FIXED = /^(Escape|Enter|NumpadEnter|Tab|Digit\d|Arrow\w+|F\d+|Meta\w+|ContextMenu)$/;

/* crouching used to be on C: a key somebody chose for it goes with it */
if (!settings.ctrl) { const K = settings.keys ??= {}, was = K.KeyC; delete K.KeyC; if (was && was !== 'ControlLeft') K.ControlLeft = was; const free = c => !Object.values(K).includes(c); if (!free('KeyC')) K.KeyC = ['KeyB', 'KeyN', 'KeyO'].find(free); settings.crouch = 'toggle'; settings.ctrl = 1; saveSettings(); }
let table = null;
const build = () => { table = new Map(); const K = settings.keys ??= {}; for (const a of ALL) table.set(K[a] ?? a, a); return table; };
/** physical key -> the action's standard key, or null when that key now does nothing */
export const canon = code => { const c = SAME[code] ?? code, t = table ?? build(); return t.get(c) ?? (ALL.includes(c) ? null : c); };
export const bound = action => settings.keys?.[action] ?? action;
/** puts an action on a key; whatever was there takes the old key */
export function rebind(action, code) {
  const c = SAME[code] ?? code; if (FIXED.test(c)) return false;
  const K = settings.keys ??= {}, old = bound(action), other = ALL.find(a => a !== action && bound(a) === c);
  K[action] = c; if (other) K[other] = old;
  for (const a in K) if (K[a] === a) delete K[a];
  table = null; saveSettings(); return true;
}
export function resetKeys() { settings.keys = {}; table = null; saveSettings(); }
export const changed = action => bound(action) !== action;

let layout = null; navigator.keyboard?.getLayoutMap?.().then(m => { layout = m; }).catch(() => { });
const NAMES = { ShiftLeft: 'Shift', AltLeft: 'Alt', ControlLeft: 'Ctrl', Space: 'Space', Backspace: 'Backspace', CapsLock: 'Caps Lock', Escape: 'Esc', PageUp: 'Page Up', PageDown: 'Page Down' };
export const nameOf = code => NAMES[code] ?? (/^(Key|Bracket|Semicolon|Quote|Backquote|Backslash|Slash|Comma|Period|Minus|Equal|Intl)/.test(code) && layout?.get(code)?.toUpperCase() || code.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num '));
/** the label to print for an action's key */
export const key = action => nameOf(bound(action));
