// A mirror draws the country a second time. What of its programs is not there yet is written before the first look into it, in the same small slices as everything else that is new (render/share.js), not a whole one at a time in the middle of a step.
import { ScreenLight } from './screen.js'; import { into } from './twin.js';
/** hide: what must not see itself. Resolves when everything the camera has before it can be drawn into the target */
export const ahead = (renderer, scene, cam, target, hide) => { hide.visible = false; let job; try { job = into(renderer, target, () => ScreenLight.away(() => renderer.pen ? renderer.pen.ready(scene, cam, scene, undefined, hide) : renderer.compileAsync(scene, cam))); } finally { hide.visible = true; } return job.catch(e => console.warn('ahead', e)); };
