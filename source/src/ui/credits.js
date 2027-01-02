// The credits, rolling as they do at the end of a film. Everybody whose work is in the game, with the licence it came under and where to find it.
import { esc } from './parts.js';
const cut = 'Cut and levelled here.';
/** [part of the film, [what, who, licence and what was changed, where]] */
const REEL = [
  ['The people', [
    ['Faces and bodies', 'Made on Humanoit', 'They use MetaHuman technology. Unreal® is a trademark or registered trademark of Epic Games, Inc. in the United States of America and elsewhere. Unreal® Engine, Copyright 1998 - 2026, Epic Games, Inc. All rights reserved.', 'humanoit.dev'],
    ['Voices', 'Kokoro 82M', 'Apache 2.0. Computer voices, mixed so that everybody has their own.', 'huggingface.co/hexgrad/Kokoro-82M'],
    ['Skirts', 'MakeHuman community', 'CC0. Recut, hemmed and hung here.'],
    ['How clothes fall', 'NeDO', 'Apache 2.0. Every garment cut to its wearer and draped with it.', 'github.com/zhojyu/nedo'],
    ['Cloth, leather and thread', 'Matsynth', 'Mozilla Public License 2.0. Woven here from its generators.', 'github.com/xirtus/Matsynth']]],
  ['How they move', [
    ['Walking, running and standing', '100STYLE by Ian Mason, Sebastian Starke and Taku Komura', 'CC BY 4.0. Fitted to our skeleton, trimmed and blended.', 'zenodo.org/record/8127870'],
    ['Talking, listening, idling, sitting', 'Microsoft Rocketbox', 'MIT licence, © 2020 Microsoft. Fitted to our skeleton, fingers and all.', 'github.com/microsoft/Microsoft-Rocketbox'],
    ['Sharp turns', 'Ajian Motion', 'MIT licence. Recorded turns, fitted to our skeleton and to the speed one comes with.', 'github.com/Ajian-Motion/ajian-motion'],
    ['How an arm speeds up and slows down', 'EnglandRPG by SamG-Coder', 'MIT licence. The way its joints are driven, written anew here.', 'github.com/SamG-Coder/EnglandRPG'],
    ['Greetings, chores, dances, blows and falls', 'Kimodo by NVIDIA', 'NVIDIA Open Model License. Motions made from sentences we wrote, fitted to our skeleton.', 'github.com/nv-tlabs/kimodo'],
    ['Drinking, waving, getting up', 'Meshy', 'Clips made on meshy.ai, fitted to our skeleton.'],
    ['Other movement', 'Carnegie Mellon Motion Capture Database', 'Free to use.', 'mocap.cs.cmu.edu']]],
  ['The animals', [
    ['Coyotes, wolves, foxes, deer, bears, cats, hens, hawks and others', 'Bestiary, from Eidoverse by SkyeShark', 'GNU Affero General Public License 3.0. Coats mixed in smaller steps, depth and light fitted to our renderer.', 'github.com/SkyeShark/eidoverse-video'],
    ['Horse', 'BlueMesh', 'CC BY 4.0. Re-rigged; new coat, mane, eyes and tack.', 'sketchfab.com/VapTor'],
    ['Longhorn', '"Cow Skin" by GSCreations', 'CC BY 4.0. Recoloured; new horns, eyes and coat.', 'sketchfab.com/gscreations2508'],
    ['Saddle', '"Western Horse Saddle" by Nicole Gueli', 'CC BY 4.0. Cut down and fitted.', 'sketchfab.com/sirenorseraph']]],
  ['The gunsmith\'s wall', [
    ...[['Highpoly Colt Single Action Army .45', 'Blarb', 'b02548a3ecb84e3cbcfc6f4e2cf03992'], ['Colt Single Action Army .45', 'alexm00', '735743e96f0a48178b8d21cd4edacf48'], ['Schofield revolver 1875', 'PeterGaldik', 'ff67c5dcf1da4571aec8ba2e2adf9726'], ['Remington Model 1858', 'rivetech', '0ca1c88c62d047228562a4b26d95e686'], ['Colt Walker 1847 Revolver', 'Eduardo Kuhn', '8bbd34cb73704dbab754897bec33eeaf'], ['1851 Navy Revolver Engraved', 'Joseph Casetta', 'c684807d7e8b4528b7ec08b06a7f4c8b'], ['Winchester 1873 Free Model', 'Danya', 'c781f7f4ad8042f789b979ebbbe75944'], ['Remington Rolling Block Rifle', 'Doink', 'bffcd03c2b7448ae866b70e2608165ba'], ['Double Barrel Shotgun', 'Sebastian Kansik', '04741a40f2224cffafc343b0236d5bbe'], ['sawnoff animated', 'DJMaesen', '806f8327bed34fc3b0e3911d01f0566d'], ['Winchester Carbine model 1866 - free game asset', 'Andy woodhead', 'e3d07ced9b6846b495e162f23038f6be']].map(([n, by, u]) => [`"${n}"`, by, 'CC BY 4.0. Taken apart, made lighter, given working parts.', `sketchfab.com/3d-models/${u}`])]],
  ['Sound', [
    ['Gunfire', 'Free Firearm Sound Library, Ben Jaszczak and others', `CC0. ${cut}`, 'opengameart.org/content/the-free-firearm-sound-library'],
    ['The waterfall, the brook and the river', 'aktivfilm, ProductionNow, soundguyOndrej, Nox_Sound, RealSquink, klau78', `CC0. ${cut}`, 'freesound.org'],
    ['Barrels that fall and roll', 'craigsmith, cwmcnutt, Vrymaa', `CC0. ${cut}`, 'freesound.org'],
    ['Rain', 'JDEzekude, TRP, Sassaby', `CC0. ${cut}`, 'freesound.org'],
    ['Thunder', 'cognito perceptu, bastipictures, Fission9, Fran Freesound, Kragnour, TRP', `CC0. ${cut}`, 'freesound.org'],
    ['Blizzard and steps in snow', 'DBlover, SignatureSoundsOrg, kyles, mshahen', `CC0. ${cut}`, 'freesound.org']]],
  ['Things, surfaces and skies', [
    ['Trees, bushes, ferns and cacti', 'Free Tree', 'Free Tree Output License 1.0. Grown there, made lighter and coloured for this light here.', 'freetreegenerator.com'],
    ['Surfaces, skies, small plants, props', 'Poly Haven', 'CC0.', 'polyhaven.com'],
    ['Barrels, tools, crates, kitchen and workshop things', 'SimReady assets by NVIDIA', 'CC BY 4.0. Made lighter for the browser.', 'huggingface.co/datasets/nvidia/simready-assets'],
    ['Curtains, quilts, tablecloths and awnings', 'NVIDIA Warp', 'Apache 2.0. Hung and laid with it.', 'github.com/NVIDIA/warp'],
    ['Type', 'Besley and Instrument Sans', 'SIL Open Font License.']]],
  ['Light and weather', [
    ['Clouds and the relief of the ground', 'Tailfin by Felix Yang', 'MIT licence. The way it lights clouds and bends the ground, written anew here.', 'github.com/felixpy/tailfin'],
    ['How flakes flutter and snow glints, rings on puddles', 'SnowSystemThreeJS and BuildingGeneratorThreeJS by mohamedachrefelouafi', 'MIT licence, © 2026. Written anew here.', 'github.com/achrefelouafi'],
    ['Waves that run and throw back from the bank', 'threejs-water by Yong Su, after WebGL Water by Evan Wallace', 'MIT licence, © 2011 and 2026. Written anew here.', 'github.com/jeantimex/threejs-water'],
    ['How foam and ripples are carried along by a stream', 'ProceduralTerrains by ZyFou', 'MIT licence. Written anew here.', 'github.com/ZyFou/ProceduralTerrains'],
    ['Footprints, wheel ruts and wet earth', 'GroundsJS by Max Liebscher', 'Apache 2.0, © 2026. How a sole and a wheel press into the soil, written anew here.', 'github.com/maxliebscher/groundsjs'],
    ['Rough surfaces', 'OpenPBR by the Academy Software Foundation', 'Apache 2.0. How dust, plaster and wet films take the light.', 'github.com/AcademySoftwareFoundation/OpenPBR']]],
  ['The machinery', [
    ['Drawing', 'three.js', 'MIT licence.', 'threejs.org'],
    ['Falling, rolling and bumping', 'Rapier physics engine, Dimforge', 'Apache 2.0.', 'rapier.rs'],
    ['Square codes', 'qrcode-generator by Kazuhiko Arase', 'MIT licence.', 'github.com/kazuhikoarase/qrcode-generator']]],
  ['This game', [['Hollow Meridian', 'Kodessium', 'Free software under the GNU Affero General Public License 3.0. Everybody may read the source, change it and pass it on. The people and the other things named above keep their own licences.', 'github.com/Kodessium/hollow-meridian/tree/main/source']]] ];
/** opens over the whole screen and rolls by itself: the wheel or the arrow keys move it by hand, a pointer on a name holds it still */
export function rollCredits(host, { support, done } = {}) {
  const e = document.createElement('div'); e.className = 'roll'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Credits'); e.tabIndex = -1;
  e.innerHTML = `<div class="pane"><div class="reel"><h1>Hollow Meridian</h1><p class="first">The last valley on Earth was made with the work of</p>${REEL.map(([part, L]) => `<section><h2>${esc(part)}</h2>${L.map(([what, who, how, at]) => `<article><span>${esc(what)}</span><b>${esc(who)}</b><p>${esc(how)}</p>${at ? `<a href="https://${at}" target="_blank" rel="noopener">${esc(at)}</a>` : ''}</article>`).join('')}</section>`).join('')}<p class="last">Thank you for coming.<br>The train leaves in the morning. It always does.</p>${support ? '<button class="main sup-end">Support us</button>' : ''}</div></div><button class="link shut">Close</button>`;
  host.append(e); e.focus(); const pane = e.firstChild, reel = pane.firstChild; let y = null, v = 0, held = false, was = performance.now(), on = true, down = 0;
  const shut = () => { if (!on) return; on = false; removeEventListener('keydown', key, true); removeEventListener('keyup', up, true); e.remove(); done?.(); };
  const key = k => { if (k.code === 'Escape') { k.preventDefault(); k.stopImmediatePropagation(); shut(); } else if (k.code === 'ArrowDown' || k.code === 'Space') { if (k.target.closest?.('button,a')) return; k.preventDefault(); down = 1; } else if (k.code === 'ArrowUp') { k.preventDefault(); down = -1; } }, up = k => { if (/Arrow|Space/.test(k.code)) down = 0; };
  addEventListener('keydown', key, true); addEventListener('keyup', up, true); e.addEventListener('wheel', w => { v += w.deltaY * 3.2; }, { passive: true }); reel.addEventListener('pointerover', p => { held = !!p.target.closest('a,button'); }); e.querySelector('.shut').onclick = shut; const b = e.querySelector('.sup-end'); if (b) b.onclick = () => { shut(); support(); };
  /* somebody who goes from link to link with the keyboard gets to see the link */ reel.addEventListener('focusin', f => { pane.scrollTop = 0; const r = f.target.getBoundingClientRect(), h = e.getBoundingClientRect(); y += r.top - h.top - h.height * .55; held = true; }); reel.addEventListener('focusout', () => { held = false; });
  const tick = now => { if (!on) return; if (!e.isConnected) { shut(); return; } const dt = Math.min(.1, (now - was) / 1000), H = e.clientHeight, end = reel.offsetHeight - H * .62; was = now; y ??= -H * .72; y += ((held ? 0 : H * .068) + down * H * .9 + v) * dt; v *= Math.exp(-dt * 5); y = Math.max(-H * .9, Math.min(end, y)); reel.style.transform = `translate3d(0,${-y}px,0)`; requestAnimationFrame(tick); };
  requestAnimationFrame(tick); return shut;
}
