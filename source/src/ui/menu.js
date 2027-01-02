// The one menu, on the title screen and in the middle of a game: a bar of places along the top and a page under it.
import { bus } from '../core/bus.js';
import { settings } from '../core/settings.js';
import { profile, saveProfile, photo, nameOr, PLACES } from '../core/profile.js';
import { ACTIONS, canon, key } from '../core/keys.js';
import { esc } from './parts.js';
import { profilePage } from './profile-page.js';
import { settingsPage } from './settings-page.js';
import { saved, savedAt } from '../core/save.js';
import { rollCredits } from './credits.js';
import { supportPage, cup } from './support.js';

const BARS = { title: [['home', 'Play'], ['settings', 'Settings']], pause: [['game', 'Game'], ['map', 'Map'], ['journal', 'Journal'], ['settings', 'Settings']] };
const clock = h => `${String(h | 0).padStart(2, '0')}:${String((h % 1) * 60 | 0).padStart(2, '0')}`;

export class Menu {
  /** g: the gate, until the game itself takes over */
  constructor(g) {
    this.g = g; g.menu = this; this.mode = null; this.view = null; this.kind = 'guest';
    this.started = JSON.stringify([settings.preset, settings.backend, settings.output]);
    this.e = document.createElement('div'); this.e.className = 'menu'; document.getElementById('ui').append(this.e);
    this.e.addEventListener('click', e => { if (e.target.closest('button')) { this.g.sound.start(); bus.emit('ui', 'click'); } });
    addEventListener('keydown', e => this.keydown(e));
    this.eye = new MutationObserver(() => this.fit()); addEventListener('resize', () => this.fit());
  }

  /** the game is there: sheet is its map */
  join(g, sheet) { const mirror = this.g.mirror; this.g = g; this.sheet = sheet; if (navigator.userActivation?.hasBeenActive) g.sound.start(); if (mirror) g.booth(true); }

  // ------------------------------------------------------------------ frame
  title() { this.open('title', 'home'); }
  pause(view = 'game') { this.open('pause', view); }
  hide() { this.g.booth(false); this.sheet?.close(); this.mode = this.view = null; this.e.className = 'menu'; this.e.innerHTML = ''; this.gone?.(); }
  open(mode, view) {
    this.mode = mode;
    this.e.innerHTML = `<nav class="rail" aria-label="Menu"><div>${BARS[mode].map(([v, l]) => `<button data-v="${v}">${l}</button>`).join('')}</div><button class="who" data-v="profile"></button></nav><main class="page"></main>`;
    this.e.querySelectorAll('.rail [data-v]').forEach(b => { b.onclick = () => this.show(b.dataset.v); });
    this.badge(); this.eye.disconnect(); this.eye.observe(this.e.querySelector('.page'), { childList: true, subtree: true, characterData: true }); this.show(view);
  }
  /** the corner of the bar that is you */
  badge() { const w = this.e.querySelector('.who'); if (w) w.innerHTML = `<img src="${photo(profile.look)}" alt=""><span><b>${esc(nameOr('No name yet'))}</b>Profile</span>`; }
  show(view) {
    this.sheet?.close();
    this.view = view; this.e.className = `menu on ${this.mode} v-${view}`;
    this.e.querySelectorAll('.rail [data-v]').forEach(b => { b.dataset.v === ({ new: 'home', support: this.mode === 'title' ? 'home' : 'game' }[view] ?? view) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
    const p = this.page = this.e.querySelector('.page'); p.innerHTML = ''; p.scrollTop = 0; p.onclick = null;
    this.g.booth(this.mode === 'title' && view === 'profile');
    if (view === 'map') this.sheet.open(p); else if (view === 'journal') this.g.ui.open(view, p);
    else if (view === 'profile') profilePage(this, p);
    else if (view === 'settings') settingsPage(this, p);
    else this[view](p);
    this.fit();
  }
  keydown(e) {
    if (!this.view || e.defaultPrevented || this.rolling) return;
    const typing = e.target?.type === 'text', k = e.code === 'Escape' ? 'Escape' : typing ? null : canon(e.code);
    if (!['Escape', 'KeyM', 'KeyJ'].includes(k)) return;
    if (k === 'Escape' && typing) { e.target.blur(); return; }
    if (this.mode === 'title') { if (k === 'Escape' && this.view !== 'home') this.show('home'); return; }
    const to = { KeyM: 'map', KeyJ: 'journal' }[k];
    if (!to || this.view === to) { this.g.resume(); this.g.input.hit.clear(); } else this.show(to);
  }

  // ------------------------------------------------------------------ title: play
  home(p) {
    const s = saved();
    p.innerHTML = `<div class="home"><h1>Hollow Meridian</h1><div class="acts">${s ? `<button class="act first" data-a="cont"><b>Continue</b><span>Day ${s.day}, ${clock(s.hour)}. ${savedAt(s)}, ${s.kind === 'awake' ? 'as Wren' : 'as a guest'}.</span></button>` : ''}<button class="act ${s ? '' : 'first'}" data-a="new"><b>New game</b><span>${s ? 'Your saved game is kept until you begin.' : 'The morning train leaves when you do.'}</span></button></div><div class="low"><button class="tip">${cup}<span>Support us</span></button><p class="open"><a href="https://github.com/Kodessium/hollow-meridian/tree/main/source" target="_blank" rel="noopener">Source code</a>, free under the AGPL 3.0</p></div></div>`; p.querySelector('.tip').onclick = () => this.show('support');
    p.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => b.dataset.a === 'cont' ? this.g.continue() : this.show('new'); });
  }
  new(p) {
    const who = [['guest', profile.look, 'Arrive as a guest', 'You paid to be here. The Regulars do not know that.'], ['awake', 'wren', 'Wake as a Regular', 'You are Wren. You were mended last night, and this time it did not take.']];
    p.innerHTML = `<div class="col"><h1>Who are you?</h1><div class="kinds" role="radiogroup" aria-label="Who are you">${who.map(([k, id, a, b]) => `<button role="radio" data-k="${k}"><img src="${photo(id)}" alt=""><span><b>${a}</b>${b}</span></button>`).join('')}</div>
      <div class="named"><label>Name on your pass<input type="text" maxlength="22" spellcheck="false" autocomplete="off" placeholder="Leave it blank and be nobody" value="${esc(profile.name)}"></label><button class="link" data-v="profile">Change your face</button></div>
      <div class="go"><button class="main">Begin</button><button class="link back">Back</button>${saved() ? '<p>This replaces your saved game.</p>' : ''}</div></div>`;
    const q = s => p.querySelectorAll(s), mark = () => { q('[data-k]').forEach(b => b.setAttribute('aria-checked', b.dataset.k === this.kind)); q('.named')[0].classList.toggle('off', this.kind !== 'guest'); };
    q('[data-k]').forEach(b => { b.onclick = () => { this.kind = b.dataset.k; mark(); }; });
    q('input')[0].oninput = e => { profile.name = e.target.value; saveProfile(); this.badge(); };
    q('[data-v]')[0].onclick = () => this.show('profile'); q('.back')[0].onclick = () => this.show('home');
    q('.main')[0].onclick = () => this.g.begin(this.kind); mark();
  }

  // ------------------------------------------------------------------ in the middle of a game
  game(p) {
    const g = this.g, j = g.missions.current(), at = g.record.where();
    p.innerHTML = `<div class="pair"><section><h1>${at ? PLACES[at] : g.arrival ? 'On the train' : 'Open country'}</h1><p class="now">Day ${g.env.day}, ${clock(g.env.hour)}. $${g.money} in your pocket.</p>
      <div class="go"><button class="main">Resume</button><button class="link leave">Save and leave</button></div>
      <h2>${esc(g.tale.name)}</h2>${j ? `<div class="under"><b>${esc(j.title)}</b><p>${esc(j.text)}</p></div>` : ''}<button class="tip">${cup}<span>Support us</span></button></section>
      <section><h2>Keys</h2><div class="sets">${[...ACTIONS, ['Always the same', [['Left mouse', 'Fire'], ['Right mouse', 'Aim'], ['Tab', 'Hold: the weapon wheel'], ['1 to 0', 'Pick a gun'], ['Enter', 'Skip a story or a ride'], ['[ and ]', 'Lens, in free camera'], ['Esc', 'This menu']]]].map(([h, L], i) => `<div><h3>${h}</h3><dl class="keys">${L.map(([k, l]) => `<div><dt><kbd>${esc(i < ACTIONS.length ? key(k) : k)}</kbd></dt><dd>${l}</dd></div>`).join('')}</dl></div>`).join('')}</div></section></div>`;
    p.querySelector('.main').onclick = () => g.resume(); p.querySelector('.leave').onclick = () => g.quit(); p.querySelector('.tip').onclick = () => this.show('support');
  }
  support(p) { const back = this.mode === 'title' ? 'home' : 'game'; supportPage(p, () => this.show(back)); }
  credits() { this.rolling = true; rollCredits(this.e, { support: () => this.show('support'), done: () => { /* the key that closed it means nothing else */ setTimeout(() => { this.rolling = false; }); this.page?.querySelector('.names')?.focus(); } }); }

  // ------------------------------------------------------------------ every page is seen whole
  /** what does not fit into the window is drawn a little smaller, and nobody has to scroll. Only a window as small as a telephone's may */
  fit() {
    const p = this.page, c = p?.firstElementChild; if (!c || this.view === 'map' || this.view === 'home') return; const over = () => p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1; p.classList.remove('small');
    let k = 1; c.style.zoom = ''; while (over() && k > .56) { k -= .02; c.style.zoom = k.toFixed(2); } if (over()) { c.style.zoom = .8; p.classList.add('small'); }
  }
}
