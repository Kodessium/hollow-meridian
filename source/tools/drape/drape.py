"""Cloth let fall over furniture, lines and rails until it lies still (NVIDIA Warp, Apache-2.0). Every piece is a woven grid of points held together by threads that do not stretch,
laid over solid shapes under gravity, with friction and without passing through itself. Written as assets-src/drape/<name>.f32; tools/drape/pack.mjs makes them light enough for the game.
usage: python drape.py [names]"""
import sys, os, math, time
import numpy as np, warp as wp
wp.config.quiet = True; wp.init(); DEV = 'cuda:0' if wp.is_cuda_available() else 'cpu'
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'assets-src', 'drape'); os.makedirs(OUT, exist_ok=True)

@wp.struct
class Shape:
    kind: int      # 0 box, 1 upright drum, 2 rod
    c: wp.vec3
    h: wp.vec3     # box: half sizes; drum: radius, half height; rod: half vector
    r: float       # rounding, or the rod's radius
    mu: float

@wp.func
def outside(s: Shape, p: wp.vec3):
    """distance to the surface and the way out"""
    d = p - s.c
    if s.kind == 0:
        q = wp.vec3(wp.abs(d[0]) - s.h[0] + s.r, wp.abs(d[1]) - s.h[1] + s.r, wp.abs(d[2]) - s.h[2] + s.r)
        o = wp.vec3(wp.max(q[0], 0.0), wp.max(q[1], 0.0), wp.max(q[2], 0.0)); l = wp.length(o); g = wp.vec3(wp.sign(d[0]), wp.sign(d[1]), wp.sign(d[2]))
        if l > 1e-6: return wp.vec4(o[0] / l * g[0], o[1] / l * g[1], o[2] / l * g[2], l - s.r)
        m = wp.max(q[0], wp.max(q[1], q[2]))
        if q[1] == m: return wp.vec4(0.0, g[1], 0.0, m - s.r)
        if q[0] == m: return wp.vec4(g[0], 0.0, 0.0, m - s.r)
        return wp.vec4(0.0, 0.0, g[2], m - s.r)
    if s.kind == 1:
        a = wp.sqrt(d[0] * d[0] + d[2] * d[2]) + 1e-6; q0 = a - s.h[0] + s.r; q1 = wp.abs(d[1]) - s.h[1] + s.r; o0 = wp.max(q0, 0.0); o1 = wp.max(q1, 0.0); b = wp.sqrt(o0 * o0 + o1 * o1); gy = wp.sign(d[1])
        if b > 1e-6: return wp.vec4(d[0] / a * o0 / b, gy * o1 / b, d[2] / a * o0 / b, b - s.r)
        if q1 > q0: return wp.vec4(0.0, gy, 0.0, q1 - s.r)
        return wp.vec4(d[0] / a, 0.0, d[2] / a, q0 - s.r)
    t = wp.clamp(wp.dot(d, s.h) / wp.max(wp.dot(s.h, s.h), 1e-9), -1.0, 1.0); e = d - s.h * t; k = wp.length(e) + 1e-9
    return wp.vec4(e[0] / k, e[1] / k, e[2] / k, k - s.r)

@wp.kernel
def fall(x: wp.array(dtype=wp.vec3), p: wp.array(dtype=wp.vec3), v: wp.array(dtype=wp.vec3), w: wp.array(dtype=float), push: wp.array(dtype=wp.vec3), dt: float, keep: float):
    i = wp.tid(); p[i] = x[i]
    if w[i] > 0.0: v[i] = v[i] * keep + (wp.vec3(0.0, -9.81, 0.0) + push[i]) * dt; x[i] = x[i] + v[i] * dt
@wp.kernel
def thread(x: wp.array(dtype=wp.vec3), w: wp.array(dtype=float), a: wp.array(dtype=int), b: wp.array(dtype=int), rest: wp.array(dtype=float), soft: float):
    k = wp.tid(); i = a[k]; j = b[k]; d = x[i] - x[j]; l = wp.length(d) + 1e-9; s = w[i] + w[j]
    if s == 0.0: return
    c = d * ((l - rest[k]) / l / (s + soft)); x[i] = x[i] - c * w[i]; x[j] = x[j] + c * w[j]
@wp.kernel
def touch(x: wp.array(dtype=wp.vec3), p: wp.array(dtype=wp.vec3), w: wp.array(dtype=float), S: wp.array(dtype=Shape), n: int, th: float, floor: float):
    i = wp.tid()
    if w[i] == 0.0: return
    q = wp.vec3(x[i])
    for k in range(n):
        s = S[k]; o = outside(s, q); e = th - o[3]
        if e > 0.0:
            m = wp.vec3(o[0], o[1], o[2]); q = q + m * wp.min(e, 0.02); t = q - p[i]; t = t - m * wp.dot(t, m); l = wp.length(t); q = q - t * wp.min(1.0, s.mu * wp.min(e, 0.02) / (l + 1e-9))
    if q[1] < floor: q = wp.vec3(p[i][0] + (q[0] - p[i][0]) * 0.4, floor, p[i][2] + (q[2] - p[i][2]) * 0.4)
    x[i] = q
@wp.kernel
def apart(g: wp.uint64, x: wp.array(dtype=wp.vec3), w: wp.array(dtype=float), nx: int, th: float, out: wp.array(dtype=wp.vec3)):
    i = wp.tid(); q = x[i]; s = wp.vec3(0.0); n = int(0)
    for j in wp.hash_grid_query(g, q, th):
        if j == i or (wp.abs(i % nx - j % nx) < 3 and wp.abs(i // nx - j // nx) < 3): continue
        d = q - x[j]; l = wp.length(d)
        if l < th and l > 1e-7: s = s + d * ((th - l) / l * 0.5); n += 1
    out[i] = s / float(wp.max(n, 1)) * 1.4 if w[i] > 0.0 else wp.vec3(0.0)
@wp.kernel
def add(x: wp.array(dtype=wp.vec3), d: wp.array(dtype=wp.vec3)): i = wp.tid(); x[i] = x[i] + d[i]
@wp.kernel
def speed(x: wp.array(dtype=wp.vec3), p: wp.array(dtype=wp.vec3), v: wp.array(dtype=wp.vec3), dt: float):
    i = wp.tid(); u = (x[i] - p[i]) / dt; l = wp.length(u); v[i] = u * wp.min(1.0, 4.0 / (l + 1e-6))
@wp.kernel
def hold(x: wp.array(dtype=wp.vec3), i: wp.array(dtype=int), t: wp.array(dtype=wp.vec3)): k = wp.tid(); x[i[k]] = t[k]
@wp.kernel
def blow(x: wp.array(dtype=wp.vec3), out: wp.array(dtype=wp.vec3), nx: int, nz: int, f: float):
    i = wp.tid(); c = i % nx; r = i // nx; a = x[r * nx + wp.min(c + 1, nx - 1)] - x[r * nx + wp.max(c - 1, 0)]; b = x[wp.min(r + 1, nz - 1) * nx + c] - x[wp.max(r - 1, 0) * nx + c]; out[i] = wp.normalize(wp.cross(b, a)) * f

box = lambda x, y, z, hx, hy, hz, r=.02, mu=.5: (0, (x, y, z), (hx, hy, hz), r, mu); drum = lambda x, y, z, r, hy, e=.01, mu=.4: (1, (x, y, z), (r, hy, 0), e, mu); rod = lambda a, b, r, mu=.4: (2, tuple((np.add(a, b)) / 2), tuple(np.subtract(b, a) / 2), r, mu)

def drape(name, w, l, start, shapes, pins=None, frames=260, step=.0125, bend=.02, th=.006, floor=.004, air=0., settle=.996, turns=1, gap=0.):
    """w, l: size of the cloth in metres; start(u, v): where its points begin; pins(u, v, t) -> (which, where): what is held, t from 0 to 1"""
    t0 = time.time(); nx, nz = int(round(w / step)) + 1, int(round(l / step)) + 1; U, V = np.meshgrid(np.linspace(-w / 2, w / 2, nx), np.linspace(0, l, nz)); u, v = U.ravel(), V.ravel(); n = nx * nz; rng = np.random.default_rng(abs(hash(name)) % 9999 if False else sum(map(ord, name)))
    P0 = np.asarray(start(u, v), np.float32).T + rng.normal(0, .0006, (n, 3)).astype(np.float32); inv = np.ones(n, np.float32); idx = np.arange(n).reshape(nz, nx); hx, hz = w / (nx - 1), l / (nz - 1); G = []
    def pair(A, B, r, soft, col):
        A, B, col = A.ravel(), B.ravel(), col.ravel()
        for c in np.unique(col): m = col == c; G.append((wp.array(A[m].astype(np.int32), device=DEV), wp.array(B[m].astype(np.int32), device=DEV), wp.full(int(m.sum()), float(r), dtype=float, device=DEV), soft, int(m.sum())))
    C, R = np.meshgrid(np.arange(nx), np.arange(nz))
    pair(idx[:, :-1], idx[:, 1:], hx, 0., C[:, :-1] % 2); pair(idx[:-1], idx[1:], hz, 0., R[:-1] % 2); dg = math.hypot(hx, hz); pair(idx[:-1, :-1], idx[1:, 1:], dg, .25, R[:-1, :-1] % 2); pair(idx[:-1, 1:], idx[1:, :-1], dg, .25, R[:-1, :-1] % 2)
    for q, s in ((2, 1.), (5, 2.)): pair(idx[:, :-q], idx[:, q:], hx * q, s / bend * .04, (C[:, :-q] // q) % 2); pair(idx[:-q], idx[q:], hz * q, s / bend * .04, (R[:-q] // q) % 2)
    if pins: which, _ = pins(u, v, 0.); which = np.nonzero(which)[0]; inv[which] = 0; ia = wp.array(which.astype(np.int32), device=DEV)
    x = wp.array(P0, dtype=wp.vec3, device=DEV); p = wp.clone(x); vel = wp.zeros(n, dtype=wp.vec3, device=DEV); W = wp.array(inv, dtype=float, device=DEV); push = wp.zeros(n, dtype=wp.vec3, device=DEV); move = wp.zeros(n, dtype=wp.vec3, device=DEV); grid = wp.HashGrid(96, 96, 96, device=DEV)
    S = []
    for k, c, h, r, mu in shapes: s = Shape(); s.kind = k; s.c = wp.vec3(*c); s.h = wp.vec3(*h); s.r = r; s.mu = mu; S.append(s)
    S = wp.array(S or [Shape()], dtype=Shape, device=DEV); sub = 18; dt = 1 / 60 / sub; near = gap or max(step * .92, th * 2)
    for f in range(frames):
        if pins: _, to = pins(u, v, min(1., f / (frames * .55))); T = wp.array(np.asarray(to, np.float32).T[which], dtype=wp.vec3, device=DEV)
        if air: wp.launch(blow, n, [x, push, nx, nz, air(f) if callable(air) else air], device=DEV)
        for s in range(sub):
            if s % 3 == 0: grid.build(x, near)
            wp.launch(fall, n, [x, p, vel, W, push, dt, settle if f < frames * .8 else .97], device=DEV)
            if pins: wp.launch(hold, len(which), [x, ia, T], device=DEV)
            for a, b, r, soft, m in G * turns: wp.launch(thread, m, [x, W, a, b, r, soft], device=DEV)
            wp.launch(apart, n, [grid.id, x, W, nx, near, move], device=DEV); wp.launch(add, n, [x, move], device=DEV); wp.launch(touch, n, [x, p, W, S, len(shapes), th, floor], device=DEV); wp.launch(speed, n, [x, p, vel, dt], device=DEV)
    X = x.numpy(); E = X.reshape(nz, nx, 3); st = np.linalg.norm(np.diff(E, axis=1), axis=2) / hx; np.concatenate([[nx, nz], np.concatenate([E, np.stack([U, V], 2)], 2).ravel()]).astype(np.float32).tofile(os.path.join(OUT, name + '.f32'))
    print(f'{name}: {nx}x{nz} points, thread stretch {st.mean():.3f} (most {np.percentile(st, 99.5):.3f}), y {X[:,1].min():.3f}..{X[:,1].max():.3f}, speed left {np.linalg.norm(vel.numpy(), axis=1).mean():.3f}, {time.time()-t0:.0f} s', flush=True)

fold = lambda s: (np.where(s > 0, s, 0), s)
def quilt(seed, turn, skew):
    """on a bed whose mattress is 1.14 x 1.94 and .56 high: pulled up from the foot, its top edge turned down"""
    a, b, c = np.random.default_rng(seed).uniform(-1, 1, (3, 3))
    def start(u, v):
        z = .925 - v; over = -(z + turn); y = .60 + .05 * np.sin(3.1 * u + a[0] * 3) * np.sin(4.3 * z + a[1] * 3) + .03 * np.sin(9 * u + 5 * z * b[0] + b[1]); q = np.clip(over / .05, 0, 1); z2 = np.where(over > 0, -turn - .02 * np.sin(np.pi * np.clip(over / .05, 0, 1)) + np.clip(over - .05, 0, None), z); return u * .97 + skew * (z + .4), y + .055 * q + .0 * c[0], z2
    bed = [box(0, .28, 0, .57, .28, .97, .045, .7), box(0, .35, 0, .6, .05, 1., .01), box(0, .55, .98, .55, .14, .025, .01), box(-.58, .375, .98, .035, .375, .035, .01), box(.58, .375, .98, .035, .375, .035, .01), box(0, .6, -.75, .33, .055, .19, .05)]
    return dict(w=1.92, l=1.78, start=start, shapes=bed, frames=230, bend=.09, th=.011, step=.0135)
def wave(wide, rail, N, ph, deep=1.):
    """how a width of cloth gathers on a shorter rail: folds just deep enough to use it all up"""
    s = np.linspace(0, 1, 4001); f = lambda a: a * np.sin(s * N * 2 * np.pi + ph[0]) * (1 + .3 * np.sin(5 * s + ph[1])); L = lambda a: np.concatenate([[0], np.cumsum(np.hypot(np.diff(s * rail), np.diff(f(a))))]); lo, hi = 0., .5
    for _ in range(40): m = (lo + hi) / 2; lo, hi = (m, hi) if L(m)[-1] < wide * .995 else (lo, m)
    l = L(lo); z = f(lo); return lambda u: (np.interp((u / wide + .5) * l[-1], l, s * rail), np.interp((u / wide + .5) * l[-1], l, z))
def curtain(seed, h=1.6, wide=.95, rail=.4, tie=.62):
    """gathered on a rail, drawn aside by a band"""
    r = np.random.default_rng(seed); ph = r.uniform(0, 6.28, 3); N = 7
    rowTop = wave(wide, rail, N, ph)
    def start(u, v): x, z = rowTop(u); return x, h - v, z
    band = h * (1 - tie)
    def pins(u, v, t):
        top = v < 1e-6; at = np.abs(v - h * tie) < .007; x, z = rowTop(u); k = t * t * (3 - 2 * t); s = u / wide + .5; bx = x * (1 - k) + k * (.035 + .075 * s); bz = z * (1 - .55 * k) + k * .02 * np.sin(s * 9 + ph[2]); by = (h - v) * 1. + k * (.045 - .0 * s); return top | at, (np.where(top, x, bx), np.where(top, h, by), np.where(top, z, bz))
    return dict(w=wide, l=h, start=start, pins=pins, shapes=[], frames=300, bend=.03, th=.004, step=.0115, floor=-9, turns=2, gap=.0052)
def stage(seed):
    h, wide, rail, N = 4.35, 3.1, 1.36, 9; ph = np.random.default_rng(seed).uniform(0, 6.28, 3)
    top = wave(wide, rail, N, ph)
    def start(u, v): x, z = top(u); return x, h - v, z
    return dict(w=wide, l=h, start=start, pins=lambda u, v, t: (v < 1e-6, start(u, v)), shapes=[], frames=130, bend=.016, th=.008, step=.026, floor=.01, turns=2, gap=.012, settle=.985)
def tablecloth():
    a = .35; return dict(w=1.42, l=1.42, start=lambda u, v: (u * math.cos(a) - (v - .71) * math.sin(a), .80 + 0 * u + .01 * np.sin(u * 7) * np.cos(v * 5), u * math.sin(a) + (v - .71) * math.cos(a)), shapes=[drum(0, .39, 0, .548, .39, .012, .5)], frames=240, bend=.02, th=.004, step=.0105)
def line(name, w, l, off, seed, peg):
    """hung over a line 1.85 m up, a little more of it on one side"""
    r = np.random.default_rng(seed).uniform(0, 6.28, 4)
    def start(u, v): s = v - off; return u * .985, 1.858 - np.abs(s), np.sign(s) * np.minimum(np.abs(s), .012) + .012 * np.sin(u * 6 + r[0]) * np.clip(np.abs(s) * 2, 0, 1)
    def pins(u, v, t): m = np.zeros(len(u), bool); [m.__ior__((np.abs(u - q) < .012) & (np.abs(v - off) < .016)) for q in peg]; x, y, z = start(u, v); return m, (x * (1 - .02 * t), y, z)
    return dict(w=w, l=l, start=start, pins=pins, shapes=[rod((-2, 1.85, 0), (2, 1.85, 0), .004, .6)], frames=260, bend=.018, th=.004, step=.0115, air=lambda f: .9 * math.sin(f * .07 + seed) + .5)
def bunting():
    """half a wheel of pleated cloth hung by its straight edge"""
    R, N = .62, 11
    def start(u, v):
        a = (u / 2.6 + .5) * np.pi; q = v / .62; r = .05 + v * .97; return -np.cos(a) * r, -np.sin(a) * r * .98, .012 + .026 * (.35 + .65 * q) * (1 + np.sin(a * N * 2)) 
    return dict(w=2.6, l=.62, start=start, pins=lambda u, v, t: ((np.abs(np.abs(u) - 1.3) < .012) | (v < .012) | ((v > .608) & (np.sin((u / 2.6 + .5) * np.pi * N * 2) < -.93)) | (np.abs(v - .32) < .008) & (np.sin((u / 2.6 + .5) * np.pi * N * 2) < -.93), start(u, v)), shapes=[box(0, -.4, -.05, 1.2, .8, .05, .005, .3)], frames=150, bend=.05, th=.004, step=.0125, floor=-9, turns=2, gap=.0052)
def tarpaulin():
    return dict(w=2.7, l=2.5, start=lambda u, v: (u, 1.16 + .02 * np.sin(u * 4) * np.sin(v * 5), v - 1.25), shapes=[box(-.42, .29, .1, .4, .29, .52, .015, .7), box(.44, .24, -.05, .42, .24, .6, .015, .7), box(-.3, .8, .06, .36, .22, .4, .015, .7), box(.42, .62, -.1, .3, .14, .34, .015, .7)], frames=260, bend=.12, th=.009, step=.0165)
def pillow():
    """the upper half of a pillow: its seam lies on the sheet, feathers press up from below"""
    return dict(w=.72, l=.5, start=lambda u, v: (u, .57 + .10 * np.cos(u / .36 * 1.5) * np.cos((v - .25) / .25 * 1.5), v - .25), pins=lambda u, v, t: ((np.abs(np.abs(u) - .36) < .004) | (np.abs(np.abs(v - .25) - .25) < .004), (u * (1 - .09 * t), np.full_like(u, .567), (v - .25) * (1 - .1 * t))), shapes=[box(0, .28, 0, .57, .28, .97, .02, .25)], frames=170, bend=.05, th=.004, step=.0095, air=26.)
JOBS = dict(quilt_a=lambda: quilt(3, .5, .02), quilt_b=lambda: quilt(11, .38, -.05), curtain_a=lambda: curtain(2), curtain_b=lambda: curtain(5, tie=.66), stage=lambda: stage(4), tablecloth=tablecloth, sheet=lambda: line('sheet', 1.45, 2.2, 1.02, 1, [-.7, -.24, .24, .7]), towel=lambda: line('towel', .62, 1.0, .46, 3, [-.29, .29]), bunting=bunting, tarpaulin=tarpaulin, pillow=pillow)
for n in sys.argv[1:] or JOBS: drape(n, **JOBS[n]())
