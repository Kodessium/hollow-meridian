// Settings. Everything here takes effect at once, except the few that need the game to load again.
import { settings, saveSettings, DEFAULTS, PRESETS } from '../core/settings.js';
import { machine } from '../core/machine.js'; import { saved, forget } from '../core/save.js'; import { clearRecord } from '../core/profile.js';
import { ACTIONS, FIXED, bound, changed, nameOf, rebind, resetKeys } from '../core/keys.js';
import { esc, level } from './parts.js';

const pct = v => `${Math.round(v * 100)}%`, x1 = v => v.toFixed(1);
const seg = (k, l, o, help) => ({ t: 'seg', k, l, o, help }), sw = (k, l, help) => ({ t: 'sw', k, l, help }), rng = (k, l, a, b, s, f, help) => ({ t: 'rng', k, l, a, b, s, f, help });
/** which graphics card draws the game, what was chosen for it, and what to do when the browser took the weaker of two */
const card = () => { const m = machine, w = PRESETS[m.preset]?.label; return `${m.name ? `Drawn by ${esc(m.name)}. ` : ''}${w ? `Automatic means ${w} on this computer.` : ''}${m.shared && m.ms > 6 ? ' If there is a stronger graphics card in it as well, open Windows Settings, then System, Display, Graphics, pick your browser there and choose High performance.' : ''}`; };
/** how many points the picture has at this moment */
const drawn = () => { const G = globalThis.__G; if (!G) return ''; const c = G.renderer.domElement, k = G.post?.scale ?? 1, n = v => Math.round(v), at = `${n(c.width)} by ${n(c.height)}`; return `The picture is ${at}${k < .985 ? `, and Dynamic resolution draws it at ${pct(k)} of that just now` : ''}. More points than the screen has make edges finer, and cost a great deal.`; };
const PAGES = {
  picture: ['Picture', [
    seg('preset', 'Quality', [['auto', 'Automatic'], ...Object.entries(PRESETS).map(([k, p]) => [k, p.label])], card),
    seg('output', 'Resolution', [['native', 'Match the screen'], ['1080', 'Full HD'], ['1440', '2K'], ['2160', '4K']], drawn),
    { t: 'full', l: 'Full screen' },
    seg('fps', 'Keep at least', [30, 45, 60, 90, 120].map(v => [v, v]), 'Frames a second. This is a floor, there is no ceiling: the game always runs as fast as your screen and your computer allow.'),
    sw('dynamic', 'Dynamic resolution', 'Softens the picture for a moment rather than let it stutter.'),
    rng('bright', 'Brightness', .7, 1.4, .05, pct),
    rng('ev', 'Exposure', -1.5, 1.5, .25, v => `${v > 0 ? '+' : ''}${v} EV`, 'Lighter or darker, the way a camera would do it.'),
    sw('meter', 'Automatic exposure', 'The eye adjusts when you step out of a dark room.'),
    seg('film', 'Film curve', [['aces', 'ACES'], ['agx', 'AgX']], 'ACES has deeper contrast and stronger colour, AgX is softer in the highlights.'),
    sw('lens', 'Lens character', 'Darker corners and a trace of colour at the edges.'),
    seg('motion', 'Motion blur', [['off', 'Off'], ['subtle', 'Subtle'], ['full', 'Full']]),
    sw('grain', 'Film grain'),
    sw('showFps', 'Show the frame rate'),
    seg('backend', 'Renderer', [['auto', 'WebGPU'], ['webgl', 'WebGL 2']], 'WebGL 2 is for browsers where WebGPU is missing or unstable.')]],
  camera: ['Camera', [
    rng('fov', 'Field of view', 55, 100, 1, v => `${v}°`),
    rng('sens', 'Look speed', .2, 3, .1, x1),
    rng('aimSens', 'Look speed while aiming', .3, 2, .1, x1),
    sw('invert', 'Invert up and down'),
    sw('headbob', 'Head movement', 'The small sway of walking.'),
    rng('shake', 'Camera shake', 0, 1, .1, pct)]],
  keys: ['Controls', [
    seg('crouch', 'Crouch', [['hold', 'Hold'], ['toggle', 'Press once']]),
    seg('aim', 'Aim', [['hold', 'Hold'], ['toggle', 'Press once']]),
    { t: 'keys' }]],
  sound: ['Sound', [
    rng('volume', 'Everything', 0, 1, .05, pct),
    rng('music', 'Music', 0, 1, .05, pct),
    rng('voices', 'Voices', 0, 1, .05, pct),
    rng('effects', 'Effects', 0, 1, .05, pct, 'Guns, hooves, trains, doors.'),
    rng('ambience', 'Surroundings', 0, 1, .05, pct, 'Wind, rain, insects, the hum downstairs.'),
    sw('hush', 'Quiet when you switch away')]],
  screen: ['On screen', [
    seg('bars', 'Health, stamina and water', [['always', 'Always'], ['auto', 'When they change'], ['off', 'Never']]),
    rng('hud', 'Overlay size', .8, 1.5, .05, pct),
    sw('reticle', 'Crosshair'),
    sw('tellCaps', 'Captions of the narrator', 'The words of the one who tells the story.'),
    sw('captions', 'Captions of everybody else', 'What people say, in passing and when you talk to them. Your answers stay to choose from.'),
    seg('capSize', 'Caption size', [['normal', 'Normal'], ['large', 'Large'], ['huge', 'Largest']])]],
  way: ['Finding the way', [
    seg('minimap', 'Map in the corner', [['on', 'Always'], ['dynamic', 'When of use'], ['off', 'Never']]),
    seg('mapSize', 'Its size', [['normal', 'Normal'], ['large', 'Large']]),
    sw('north', 'Keep north at the top'),
    seg('compass', 'Compass', [['on', 'Always'], ['dynamic', 'When of use'], ['off', 'Never']]),
    sw('route', 'Show the way', 'A gold line along the roads to your waypoint or your job.'),
    sw('turns', 'Say when to turn'),
    sw('beacon', 'Sign over the place itself')]],
  game: ['Game', [
    seg('dayMinutes', 'Length of a day', [[24, '24 min'], [48, '48 min'], [96, '96 min']]),
    seg('weather', 'Weather', [['auto', 'It changes'], ['clear', 'Clear'], ['rain', 'Rain'], ['storm', 'Storm'], ['snow', 'Snow'], ['blizzard', 'Blizzard']]),
    { t: 'act', l: 'Saved game', b: 'Delete', sure: 'Delete it for good', done: 'Deleted', if: m => saved() && m.mode === 'title', no: m => m.mode === 'title' ? 'Nothing saved' : 'From the title screen', f: () => forget() },
    { t: 'act', l: 'Your record and stamps', b: 'Clear', sure: 'Clear them for good', done: 'Cleared', f: () => clearRecord() }]],
};
const HEAVY = ['preset', 'backend', 'output']; let last = 'picture', stop = null;

export function settingsPage(menu, p, page = last) {
  last = page; stop?.();
  const S = settings, [name, rows] = PAGES[page];
  const control = r => {
    if (r.t === 'seg') return `<div class="seg" role="radiogroup" aria-label="${r.l}">${r.o.map(([v, t]) => `<button role="radio" data-k="${r.k}" data-o="${v}" aria-checked="${String(S[r.k]) === String(v)}">${t}</button>`).join('')}</div>`;
    if (r.t === 'sw' || r.t === 'full') return `<button class="sw" role="switch" aria-label="${r.l}" ${r.k ? `data-k="${r.k}"` : 'data-full'} aria-checked="${r.k ? !!S[r.k] : !!document.fullscreenElement}"><i></i></button>`;
    if (r.t === 'rng') return `<div class="rng"><span class="gauge slide"><i><b></b></i><input type="range" aria-label="${r.l}" data-k="${r.k}" min="${r.a}" max="${r.b}" step="${r.s}" value="${S[r.k]}"></span><output>${r.f(S[r.k])}</output></div>`;
    const on = !r.if || r.if(menu); return `<button class="btn" data-act ${on ? '' : 'disabled'}>${on ? r.b : r.no(menu)}</button>`;
  };
  p.innerHTML = `<div class="set p-${page}"><div class="cats" role="tablist" aria-label="Settings">${Object.entries(PAGES).map(([k, [l]]) => `<button role="tab" data-p="${k}" aria-selected="${k === page}">${l}</button>`).join('')}</div>
    <section aria-label="${name}"><div class="rows">${rows.map((r, i) => r.t === 'keys' ? keyList() : `<div class="row" data-i="${i}"><div><span>${r.l}</span>${r.help ? `<small>${typeof r.help === 'function' ? r.help() : r.help}</small>` : ''}</div>${control(r)}</div>`).join('')}</div>
    <div class="foot">${page === 'game' ? '' : `<button class="link reset">Reset ${name.toLowerCase()}</button>`}<div class="again" role="status"></div></div></section><button class="names">Credits</button></div>`; p.querySelector('.names').onclick = () => menu.credits();

  const apply = () => { saveSettings(); menu.g.applySettings(); again(); };
  const again = () => { const e = p.querySelector('.again'), on = JSON.stringify(HEAVY.map(k => S[k])) !== menu.started; e.classList.toggle('on', on); e.innerHTML = on ? `<p>The new picture settings need the game to load again.${menu.mode === 'pause' ? ' Your place is saved.' : ''}</p><button class="main">Load it now</button>` : ''; if (on) e.querySelector('button').onclick = () => { menu.g.save(); location.replace(location.pathname); }; };
  const slide = (i, r) => { level(i.previousElementSibling.firstChild, (i.value - r.a) / (r.b - r.a)); i.closest('.rng').querySelector('output').textContent = r.f(+i.value); };

  p.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { settingsPage(menu, p, b.dataset.p); p.querySelector('[aria-selected=true]').focus(); }; });
  p.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => { const k = b.dataset.k, v = b.dataset.o; S[k] = typeof DEFAULTS[k] === 'number' ? +v : v; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b)); apply(); }; });
  p.querySelectorAll('.sw[data-k]').forEach(b => { b.onclick = () => { S[b.dataset.k] = !S[b.dataset.k]; b.setAttribute('aria-checked', S[b.dataset.k]); apply(); }; });
  p.querySelectorAll('input[type=range]').forEach(i => { const r = rows[i.closest('.row').dataset.i]; slide(i, r); i.oninput = () => { S[r.k] = +i.value; slide(i, r); apply(); }; });
  const full = p.querySelector('[data-full]'); if (full) { const sync = () => full.setAttribute('aria-checked', !!document.fullscreenElement); full.onclick = async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); navigator.keyboard?.lock?.(['Escape', 'KeyW', 'KeyN', 'KeyT']).catch(() => { }); /* so that Esc pauses instead of leaving full screen */ } } catch { full.disabled = true; full.closest('.row').querySelector('div').insertAdjacentHTML('beforeend', '<small>This window does not allow it. Try F11.</small>'); } sync(); }; document.addEventListener('fullscreenchange', sync, { once: true }); }
  p.querySelectorAll('[data-act]').forEach(b => { const r = rows[b.closest('.row').dataset.i]; b.onclick = () => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = r.sure; b.onblur = () => { if (!b.disabled) { delete b.dataset.sure; b.textContent = r.b; } }; return; } r.f(menu); b.disabled = true; b.textContent = r.done; }; });
  p.querySelector('.reset')?.addEventListener('click', () => { for (const r of rows) if (r.k) S[r.k] = DEFAULTS[r.k]; if (page === 'keys') resetKeys(); apply(); settingsPage(menu, p, page); });
  p.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => listen(b, () => settingsPage(menu, p, 'keys')); });
  again();
}

const keyList = (note = '') => `<p class="hint" role="status">${note || 'Choose a line, then press the new key. If it is taken, the two trade places. The number keys pick a gun, the jump key climbs too.'}</p><div class="groups">${ACTIONS.map(([h, L]) => `<div><h2>${h}</h2><div class="binds">${L.map(([a, l]) => `<button data-a="${a}" class="${changed(a) ? 'new' : ''}"><span>${l}</span><kbd>${esc(nameOf(bound(a)))}</kbd></button>`).join('')}</div></div>`).join('')}</div>`;
/** waits for one key press and gives it to an action */
function listen(b, redraw) {
  stop?.(); const k = b.querySelector('kbd'), was = k.textContent, hint = document.querySelector('.hint'); b.classList.add('wait'); k.textContent = 'Press a key';
  const down = e => {
    e.preventDefault(); e.stopImmediatePropagation(); if (e.code === 'Escape') { stop(); return; }
    if (FIXED.test(e.code)) { hint.textContent = `${nameOf(e.code)} always does the same thing. Pick another key.`; return; }
    const a = b.dataset.a; stop(); rebind(a, e.code); redraw(); document.querySelector(`[data-a="${a}"]`)?.focus();
  };
  const away = e => { if (!b.contains(e.target)) stop(); };
  stop = () => { removeEventListener('keydown', down, true); removeEventListener('pointerdown', away, true); b.classList.remove('wait'); k.textContent = was; stop = null; };
  addEventListener('keydown', down, true); addEventListener('pointerdown', away, true);
}
