// The browser took the graphics card away: a driver was updated or restarted, or the computer ran short. Nothing can be drawn any more, so the place is kept and the player told what to do.
import { tooMuch } from '../core/machine.js';
export function lostCard(renderer) {
  const was = renderer.onDeviceLost;
  renderer.onDeviceLost = info => {
    was.call(renderer, info); if (info.reason === 'destroyed' || document.querySelector('.lost')) return;
    try { window.__game?.save(); } catch { /* the last kept place has to do */ } tooMuch(); document.exitPointerLock?.();
    const d = document.createElement('div'); d.className = 'over on lost'; d.innerHTML = '<div class="sheet"><header><h1>The picture stopped</h1></header><p>The browser lost hold of the graphics card. Your place is saved. The next start is one step simpler.</p><button class="btn">Start again</button></div>';
    d.querySelector('button').onclick = () => location.reload(); (document.getElementById('ui') ?? document.body).append(d);
  };
}
