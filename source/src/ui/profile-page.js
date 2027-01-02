// The profile: the pass a guest carries. Name and face are chosen here, the stamps and the record are earned.
import { profile, saveProfile, photo, LOOKS, PLACES } from '../core/profile.js';
import { MARKS, JOBS, ENDINGS } from '../game/story.js';
import { esc } from './parts.js';

const span = s => s < 60 ? 'Under a minute' : s < 3600 ? `${s / 60 | 0} min` : `${s / 3600 | 0} h ${(s % 3600) / 60 | 0} min`;
const far = m => m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(m < 1e5 ? 1 : 0)} km`;
/** every place has its own stamp: shape, ink and tilt never change */
const SHAPE = ['round', 'box', 'oval'], INK = ['#a23a22', '#27594b', '#2b4163'];
const stamp = (id, i) => `<li class="${SHAPE[i % 3]}" style="--ink:${INK[(i * 2 + (i / 3 | 0)) % 3]};--tilt:${[-7, 4, -3, 8, -5, 2, 6, -8, 3, -4, 5, -6, 7, -2][i]}deg"><b>${PLACES[id]}</b><span>Day ${profile.places[id]}</span></li>`;

export function profilePage(menu, p) {
  const g = menu.g, title = menu.mode === 'title', ids = Object.keys(PLACES), seen = ids.filter(id => profile.places[id]);
  const wanted = g.npcs.filter(n => n.def.bounty).length, of = (list, n) => `${Math.min(list.length, n)} of ${n}`;
  const rows = [['Time in the basin', span(profile.time)], ['Days', profile.days], ['On foot', far(profile.foot)], ['In the saddle', far(profile.ride)], ['By rail and stage', far(profile.rail)], ['Shots fired', profile.shots], ['People met', of(profile.met, g.npcs.length)], ['Marks found', of(profile.marks, MARKS.length)], ['Jobs settled', of(profile.jobs, Object.keys(JOBS).length)], ['Outlaws brought in', of(profile.taken, wanted)], ['Endings seen', of(profile.ends, Object.keys(ENDINGS).length)]];
  p.innerHTML = `<div class="prof">
    <section class="pass" aria-label="Your pass"><header><b>Hollow Meridian</b><span>Admit one guest</span></header>
      <img src="${photo(profile.look)}" alt="Your photograph">
      <div class="facts"><label>Name<input type="text" maxlength="22" spellcheck="false" autocomplete="off" placeholder="Write your name" value="${esc(profile.name)}"></label>
        <dl><div><dt>Admitted</dt><dd>${new Date(profile.since).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</dd></div><div><dt>Pass</dt><dd>${profile.no}</dd></div></dl></div>
      <div class="stamps">${seen.length ? `<ul>${seen.map(id => stamp(id, ids.indexOf(id))).join('')}</ul>` : '<p>Stamped wherever you set foot. Fourteen places keep a stamp.</p>'}</div></section>
    <section class="faces"><h2>Your face</h2><div role="radiogroup" aria-label="Your face">${Object.entries(LOOKS).map(([id, l]) => `<button role="radio" data-id="${id}" aria-checked="${id === profile.look}" aria-label="${l}" title="${l}"><img src="${photo(id)}" alt=""></button>`).join('')}</div><p>${title ? 'You arrive looking like this. In town, a wardrobe lets you change.' : 'Used the next time you begin as a guest. To change now, find a wardrobe in town.'}</p></section>
    <section class="record"><h2>Your record</h2><dl>${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section></div>`;
  p.querySelector('input').oninput = e => { profile.name = e.target.value; saveProfile(); menu.badge(); };
  p.querySelectorAll('.faces button').forEach(b => { b.onclick = () => {
    if (profile.look === b.dataset.id) return;
    profile.look = b.dataset.id; saveProfile(); menu.badge(); p.querySelector('.pass img').src = photo(profile.look);
    p.querySelectorAll('.faces button').forEach(x => x.setAttribute('aria-checked', x === b)); if (title) g.booth(true);
  }; });
}
