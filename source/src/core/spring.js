/** A weight on a spring that loses some of its swing each time, worked out exactly for any length of picture: d = how far off its place it is, v = how fast it moves, w = how quickly it would swing, z = how much of the swing is lost (below 1). The new d and v go into o. */
export const swing = (o, d, v, w, z, dt) => { const k = w * Math.sqrt(1 - z * z), E = Math.exp(-z * w * dt), c = Math.cos(k * dt), s = Math.sin(k * dt), B = (v + z * w * d) / k; o[0] = E * (d * c + B * s); o[1] = E * (v * c - (z * w * B + k * d) * s); };
const o = [0, 0];
/** a soft place that hangs from a hard one: p = where the hard one is now; its state { d, v, p } stays with the caller. Returns how far behind it is in s.d */
export const lag = (s, x, y, z, w, loss, dt, still) => { const p = s.p, n = [x, y, z]; for (let c = 0; c < 3; c++) { const go = dt > 0 ? (n[c] - p[c]) / dt : 0; if (still || dt <= 0) { s.d[c] = 0; s.v[c] = still ? 0 : go; } else { swing(o, s.d[c], s.v[c] - go, w, loss, dt); s.d[c] = o[0]; s.v[c] = o[1] + go; } p[c] = n[c]; } return s.d; };
export const soft = () => ({ d: [0, 0, 0], v: [0, 0, 0], p: [0, 0, 0] });
