// bristle_tile.js: the tile of skin and bristles that bristled_hide.js lays over a hide, painted on a thread of its own (it takes a second or two, and nobody should wait for it).
// Taken out of bristled_hide.js for Hollow Meridian, December 2026; the painting itself is unchanged.
const N = 1024;

export function paint() {
    let seed = 20261223;
    const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const H = new Float32Array(N * N), cov = new Float32Array(N * N), own = new Float32Array(N * N).fill(0.5), wrap = (v) => ((v % N) + N) % N;
    // the skin's own net: small cells of 2 to 3 mm, longer along the lie than across it, with finer ones inside
    for (const [nx, ny, amp, wide] of [[46, 62, 1.0, 0.16], [104, 140, 0.42, 0.22]]) {
        const sx = new Float32Array(nx * ny), sy = new Float32Array(nx * ny), cw = N / nx, ch = N / ny;
        for (let i = 0; i < nx * ny; i++) { sx[i] = (i % nx + 0.10 + 0.80 * rnd()) * cw; sy[i] = (Math.floor(i / nx) + 0.10 + 0.80 * rnd()) * ch; }
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
            const cx = Math.floor(x / cw), cy = Math.floor(y / ch); let a = 1e9, b = 1e9;
            for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
                const k = ((cy + j + ny) % ny) * nx + (cx + i + nx) % nx; let dx = Math.abs(x + 0.5 - sx[k]), dy = Math.abs(y + 0.5 - sy[k]);
                if (dx > N / 2) dx = N - dx; if (dy > N / 2) dy = N - dy;
                const d = Math.hypot(dx / cw, dy / ch * 1.1); if (d < a) { b = a; a = d; } else if (d < b) b = d;
            }
            H[y * N + x] += amp * Math.min(1, (b - a) / wide * 0.5) ** 0.7;
        }
    }
    // bristles: 25 to 55 mm, a quarter of a millimetre thick, all one way with a little spread, in loose locks of a few, skin between them; each lies over the ones drawn before it
    const hair = (x0, y0, a, bend, len, wide, w) => {
        const steps = Math.ceil(len * 1.2), ca = Math.cos(a), sa = Math.sin(a);
        for (let i = 0; i <= steps; i++) {
            const s = i / steps, x = x0 + ca * len * s - sa * bend * len * s * s * 0.5, y = y0 + sa * len * s + ca * bend * len * s * s * 0.5, hw = 0.5 * wide * (s < 0.4 ? 1 : 1 - 0.80 * (s - 0.4) / 0.6) + 0.22, xi = wrap(Math.floor(x));
            for (let yy = Math.floor(y - hw - 0.5); yy <= y + hw + 0.5; yy++) {
                const o = (yy + 0.5 - y) / hw, k = wrap(yy) * N + xi, c = Math.min(1, Math.max(0, (hw - Math.abs(yy + 0.5 - y)) + 0.5));
                if (c <= 0) continue;
                cov[k] = Math.max(cov[k] * (1 - c), c); own[k] = own[k] * (1 - c) + w * c; H[k] = H[k] * (1 - c) + c * (1.5 + 0.9 * Math.sqrt(Math.max(0, 1 - Math.min(1, o * o))) + 0.4 * w);
            }
        }
    };
    for (let c = 0; c < 768; c++) {                                  // (roots on a loose lattice: no bald places a hand wide that would show as a pattern; a hair's number is mostly its own, so that far off no lock reads as a stripe)
        const cx = (c % 24 + rnd()) * N / 24, cy = (Math.floor(c / 24) + rnd()) * N / 32, a = (rnd() + rnd() - 1) * 0.22, w = rnd(), n = 2 + Math.floor(rnd() * 3);
        for (let i = 0; i < n; i++) hair(cx + (rnd() - 0.5) * 120, cy + (rnd() - 0.5) * 34, a + (rnd() + rnd() - 1) * 0.20, (rnd() - 0.5) * 0.50, 290 * (0.55 + 0.75 * rnd()), 1.7 * (0.7 + 0.6 * rnd()), Math.min(0.98, Math.max(0.02, 0.58 * w + 0.42 * rnd())));
    }
    const d = new Uint8Array(N * N * 4), q = (v) => Math.max(0, Math.min(255, Math.round(v)));
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const k = y * N + x, dx = H[y * N + wrap(x + 1)] - H[y * N + wrap(x - 1)], dy = H[wrap(y + 1) * N + x] - H[wrap(y - 1) * N + x];
        d[4 * k] = q(127.5 - 127.5 * Math.max(-1, Math.min(1, dx * 0.42))); d[4 * k + 1] = q(127.5 - 127.5 * Math.max(-1, Math.min(1, dy * 0.42))); d[4 * k + 2] = q(255 * cov[k]); d[4 * k + 3] = q(255 * own[k]);
    }
    return d;
}

if (typeof WorkerGlobalScope !== 'undefined' && globalThis instanceof WorkerGlobalScope) { const d = paint(); postMessage(d, [d.buffer]); close(); }
