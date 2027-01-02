// How long the screen shows one picture: 16.7 ms on most, 4.2 on the quickest. The browser does not say; but between two pictures of a page that has little to do lies just that, or a few times as much.
export const beat = { ms: 1000 / 60 };
let last = 0; const L = [], go = t => { const d = t - last; last = t; if (d > 2 && d < 40) L.push(d); if (L.length < 90) requestAnimationFrame(go); else { L.sort((a, b) => a - b); beat.ms = L[9]; } }; requestAnimationFrame(t => { last = t; requestAnimationFrame(go); });
