"""The tailor: cuts and drapes the clothes of everybody, by script, one layer after the other from the skin outwards.
  python tailor.py [id ...]      reads assets-src/humanoit/worn/<id>.fig and *.cut (measure.mjs), writes worn/<id>.<k>.on and worn/<id>.txt
The way of Bolt (NVIDIA, arXiv 2504.17614): 1. the garment is carried from the stand to the wearer, 2. its flat pattern grows or shrinks by exactly as much as the cloth had to,
3. it falls in NeDO (Apache-2.0), over one closed solid made of the body and all that is already worn. Nothing is corrected afterwards."""
import json, os, sys, time, gc
import numpy as np, scipy.sparse as sp, scipy.sparse.linalg
from scipy.sparse.csgraph import connected_components
from scipy.ndimage import binary_dilation, distance_transform_edt, gaussian_filter, grey_dilation, map_coordinates
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, '../../../assets-src/humanoit')); OUT = os.path.join(ROOT, 'worn'); RT = os.path.join(ROOT, 'home/Runtimes/cloth-bake')
os.environ.setdefault('NEDO_PATH', os.path.join(RT, 'source')); os.environ.setdefault('HUMANOIT_CUDA_GRAPH', '1')
for p in (os.path.join(RT, 'metal/src'), os.path.join(RT, 'source'), os.path.join(ROOT, 'solver')): sys.path.insert(0, p)
import warp as wp
wp.config.quiet = True
import garment_portable as gp
from nedo_metal.two_layers.scene import Sequence
from nedo_metal.two_layers.geometry import contact_plane
HZ = 300
# grams a square metre, stiffness against bending and stretching, how soon it is still, friction (a lined garment slides), width and length against the pattern
STUFF = {'Trousers': (340, 7, 4, 3, .3, 1, 1), 'Shirt': (170, 1.2, 2.6, 2, .35, .93, .96), 'Blouse': (150, .8, 2.6, 2, .35, .95, .97), 'Bodice': (260, 3, 3.5, 3, .3, 1, 1), 'Vest': (330, 14, 4, 3, .15, .97, 1),
         'Jacket': (380, 12, 4, 3, .15, 1, 1), 'Coat': (420, 8, 4.5, 4, .15, 1, 1), 'Frock': (420, 8, 4.5, 4, .15, 1, 1), 'Duster': (420, 7, 4.5, 4, .2, 1, 1), 'Cassock': (300, 5, 3.6, 3, .2, 1, 1)}
OVER = ('Vest', 'Bodice', 'Jacket', 'Coat', 'Frock', 'Duster', 'Cassock')  # beneath one of these a shirt is cut closer
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def read(file):
    raw = open(file, 'rb').read(); i = raw.index(b'\n'); H = json.loads(raw[:i]); b = raw[i + 1:]
    return H, {k: np.frombuffer(b, t, n, o).reshape(s).copy() for k, (o, n, t, s) in H['at'].items()}

# ---------------------------------------------------------------- the solid
@wp.kernel
def far(mesh: wp.uint64, lo: wp.vec3, h: float, thick: float, out: wp.array3d[float]):
    # how far outside of this layer each cell lies; the winding number closes neck, cuffs and hem
    i, j, k = wp.tid(); p = lo + wp.vec3(float(i), float(j), float(k)) * h; q = wp.mesh_query_point_sign_winding_number(mesh, p, 10.0, 2.0, 0.35); d = 0.06
    if q.result: d = wp.clamp(wp.length(p - wp.mesh_eval_position(mesh, q.face, q.u, q.v)) * q.sign, -0.06, 0.06)
    out[i, j, k] = wp.min(out[i, j, k], d - thick)

@wp.kernel
def near(mesh: wp.uint64, lo: wp.vec3, h: float, out: wp.array3d[float]):
    i, j, k = wp.tid(); p = lo + wp.vec3(float(i), float(j), float(k)) * h; q = wp.mesh_query_point_no_sign(mesh, p, 0.15)
    if q.result: out[i, j, k] = wp.min(out[i, j, k], wp.length(p - wp.mesh_eval_position(mesh, q.face, q.u, q.v)))

@wp.kernel
def round_off(a: wp.array3d[float], b: wp.array3d[float]):
    i, j, k = wp.tid(); X, Y, Z = a.shape[0] - 1, a.shape[1] - 1, a.shape[2] - 1
    b[i, j, k] = (a[i, j, k] * 2.0 + a[wp.max(i - 1, 0), j, k] + a[wp.min(i + 1, X), j, k] + a[i, wp.max(j - 1, 0), k] + a[i, wp.min(j + 1, Y), k] + a[i, j, wp.max(k - 1, 0)] + a[i, j, wp.min(k + 1, Z)]) / 8.0

class Solid:
    """body and layers in one: the least of all distances. What is narrower than two layers of cloth is filled, so none is caught under an arm."""
    def __init__(self, layers, lo, hi, slot=None, pit=None, h=.006, fill=.012):
        self.lo = lo = np.asarray(lo) - .05; self.h = h; dim = tuple(int(np.ceil(v)) + 1 for v in (np.asarray(hi) + .05 - lo) / h); a = wp.full(dim, .06, dtype=float); lw = wp.vec3(*map(float, lo))
        for z, (P, F, _) in enumerate(layers): m = wp.Mesh(wp.array(P.astype(np.float32), dtype=wp.vec3), wp.array(F.astype(np.int32).ravel(), dtype=int), support_winding_number=True); wp.launch(far, dim, inputs=[m.id, lw, h, .003 if z else 0., a])  # cloth is thick, so its folds do not come through
        g = a.numpy(); self.half = None; out = g > fill; closed = fill - distance_transform_edt(~out).astype(np.float32) * h; g = np.where(out, g, np.minimum(g, closed + .004))
        if slot:  # trousers have an inner side to each leg, however close the thighs are
            x, y = lo[0] + np.arange(dim[0]) * h, lo[1] + np.arange(dim[1]) * h; g = np.maximum(g, (.010 - np.abs(x - slot[0])[:, None] - .5 * np.maximum(0, y - slot[1])[None])[:, :, None])
        if pit is not None:  # nor may sleeve and side want the same place: halfway between arm and body there is room for both, from the armhole down
            two = [wp.full(dim, .15, dtype=float) for _ in range(2)]
            for P, F, arm in layers:
                for s in (0, 1):
                    f = F[arm == s]
                    if len(f): m = wp.Mesh(wp.array(P.astype(np.float32), dtype=wp.vec3), wp.array(f.astype(np.int32).ravel(), dtype=int)); wp.launch(near, dim, inputs=[m.id, lw, h, two[s]])
            c, d = two[0].numpy(), two[1].numpy(); y = lo[1] + np.arange(dim[1]) * h; room = np.clip((c + d) / 2 - .004, .002, .012); gap = (np.maximum(c, d) < .145) & (room > .0021)  # as wide as there is room beside what is worn already
            self.half = np.stack([c - d, *np.gradient(c - d, h), room], -1), gap & (y < pit)[None, :, None]; pit = np.where(gap, room - .5 * np.abs(c - d) - .5 * np.maximum(0, y - pit)[None, :, None], -1); g = np.maximum(g, pit)
        a = wp.array(g.astype(np.float32), dtype=float); b = wp.empty_like(a)
        for _ in range(3): wp.launch(round_off, dim, inputs=[a, b]); a, b = b, a
        g = a.numpy()
        for _ in range(3):  # every fold of what is worn beneath lies inside, except where sleeve and side need their room
            add = np.zeros(dim)
            for P, _, _ in layers[1:]: q = ((P - lo) / h).T; e = np.clip(map_coordinates(g, q, order=1, mode='nearest') + .002, 0, .012); e[np.any((q < 1) | (q > np.array(dim)[:, None] - 2), 0) | (map_coordinates(pit, q, order=1, mode='nearest') > 0 if pit is not None else False)] = 0; np.maximum.at(add, tuple(np.rint(q[:, e > 0]).astype(int)), e[e > 0])
            if add.max() < 5e-4: break
            add = gaussian_filter(grey_dilation(add, size=(5, 5, 5)), 1.2); g = g - (add if pit is None else add * np.clip(-pit / .01, 0, 1)).astype(np.float32)
        self.g = g; self.dg = np.stack(np.gradient(g), -1); lim = .18 * h; s = np.where(np.abs(g) < lim, np.where(g < 0, -lim, lim), g)  # no surface right beside a corner of the grid: that gives needles
        mc = wp.MarchingCubes(*dim); mc.surface(wp.array(s.astype(np.float32), dtype=float), 0.); v = mc.verts.numpy().reshape(-1, 3); t = mc.indices.numpy().reshape(-1, 3).astype(np.int64)
        if v.max() > 3: v = v * h + lo
        l = connected_components(sp.coo_matrix((np.ones(len(t) * 2), (np.r_[t[:, 0], t[:, 1]], np.r_[t[:, 1], t[:, 2]])), shape=(len(v),) * 2), directed=False)[1]; t = t[l[t[:, 0]] == np.bincount(l[t[:, 0]]).argmax()]; keep = np.zeros(len(v), bool); keep[t.ravel()] = True; v = v[keep]; t = (np.cumsum(keep) - 1)[t]
        M = smoother(t, len(v))[0]
        for _ in range(4): v = v * .5 + (M @ v) * .5
        c = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); ok = np.linalg.norm(c, axis=1) > 1e-10; t = t[ok]
        if np.median((self.at(v[t[:, 0]])[1] * c[ok]).sum(1)) < 0: t = t[:, ::-1]
        self.v, self.t = v.astype(np.float32), t.astype(np.int32).copy()
    def part(self, p, own):
        """beneath the armhole a sleeve (1) goes to the arm's half of the gap and a side (-1) to the body's"""
        o = np.zeros_like(p)
        if self.half is None: return o
        g, ok = self.half; q = (p - self.lo) / self.h; i = np.rint(q).astype(int); on = own != 0; on &= np.all((i >= 0) & (i < np.array(ok.shape)), 1); on[on] = ok[tuple(i[on].T)]
        if on.any(): d, *n, w = [map_coordinates(g[..., c], q[on].T, order=1, mode='nearest') for c in range(5)]; n = np.stack(n, 1); s = own[on]; o[on] = n * (s * np.clip(w - s * d, 0, .02) / np.maximum((n * n).sum(1), 1))[:, None]
        return o
    def at(self, p):
        q = ((p - self.lo) / self.h).T; d = map_coordinates(self.g, q, order=1, mode='nearest'); n = np.stack([map_coordinates(self.dg[..., c], q, order=1, mode='nearest') for c in range(3)], 1); return d, n / np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]

# ---------------------------------------------------------------- the net
def edges(F, n): e = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]).astype(np.int64), 1); u, c = np.unique(e[:, 0] * n + e[:, 1], return_counts=True); return np.stack([u // n, u % n], 1), c
def smoother(F, n):
    """the mean of the neighbours; a free edge only listens to itself"""
    e, c = edges(F, n); rim = np.zeros(n, bool); rim[e[c == 1].ravel()] = True; i, j = np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]]; b = np.r_[c, c] == 1; ok = ~rim[i] | b; A = sp.csr_matrix((np.ones(ok.sum()), (i[ok], j[ok])), shape=(n, n)); k = np.asarray(A.sum(1)).ravel()
    return sp.diags(1 / np.maximum(k, 1)) @ A + sp.diags((k == 0).astype(float)), rim, e, c
def spread(M, A, rounds, k=.5):
    for _ in range(rounds): A = A * (1 - k) + (M @ A) * k
    return A
def normals(P, F): f = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); n = np.zeros_like(P); [np.add.at(n, F[:, c], f) for c in range(3)]; return n / np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]
def stretch(P, F, D):
    """how long a unit across and a unit along the pattern lie in space"""
    I = np.linalg.inv(D); S = np.stack([P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]], -1) @ I; return S

class Piece:
    """a garment of the wardrobe, sewn; ironed flat between its seams, for on the stand it was left folded upon itself"""
    seen = {}
    def __init__(self, doll, stock, stand, SF, limb):
        self.H, A = read(os.path.join(OUT, f'{doll}_{stock}.cut')); self.stock = stock; self.n = n = self.H['n']; self.F, self.kind, self.side = A['F'], A['kind'], A['side']; self.R = R = A['P'].astype(np.float64); U = A['U'].astype(np.float64); self.M, self.rim, self.e, self.c = smoother(self.F, n)
        D = np.stack([U[:, 1] - U[:, 0], U[:, 2] - U[:, 0]], -1); bad = np.abs(np.linalg.det(D)) < 2e-6; D[bad] = [[.004, .002], [0, .0035]]
        self.arm = np.zeros(n, bool); self.arm[self.F[self.kind == 1]] = True; body = np.zeros(n, bool); body[self.F[self.kind != 1]] = True; self.own = self.arm.astype(int) - body  # 1 a sleeve, -1 the rest, 0 the seam between them
        S = R.copy(); a = sp.csr_matrix((np.ones(len(self.e) * 2), (np.r_[self.e[:, 0], self.e[:, 1]], np.r_[self.e[:, 1], self.e[:, 0]])), shape=(n, n)); self.L = (sp.diags(np.asarray(a.sum(1)).ravel()) - a).tocsr()
        self.body = body; B = SF[(stand[SF][:, :, 1] < R[:, 1].max() + .1).all(1)]; worn = (stand, B, limb[B].min(1))
        if stock != 'Skirt':
            def lay(solid, S=R):
                for r in range(12): S = spread(self.M, S, 5); d, m = solid.at(S); S = S + m * np.clip(.006 - d, 0, .08)[:, None]
                return untangle(S, self, solid, .006)
            S, self.left = lay(Solid([worn], R.min(0), R.max(0), (0, .8) if stock == 'Trousers' else None, self.pit(self.pits(R))))
            # a sleeve is eased into its armhole, whose edge is a fifth longer than its own; every other seam joins two equal edges
            ring = np.where(self.arm & body, 0., 99.); A1 = sp.csr_matrix((np.ones(len(self.e) * 2), (np.r_[self.e[:, 0], self.e[:, 1]], np.r_[self.e[:, 1], self.e[:, 0]])), shape=(n, n)); hot = ring == 0
            for r in range(1, 10): new = (A1 @ hot.astype(float) > 0) & ~hot; ring[new] = r; hot |= new
            near = 1 - sm(4, 9, ring[self.F].min(1)); G = stretch(R, self.F, D); w, V = np.linalg.eigh(np.einsum('tki,tkj->tij', G, G)); k = 1 + (np.clip(np.sqrt(np.maximum(w, 0)) / 1.25, 1, 3) - 1) * near[:, None]; D = np.einsum('tik,tk,tjk->tij', V, k, V) @ D
        else: S = self.threads(R, U, Solid([worn], R.min(0), R.max(0)))
        self.S, self.D = S, D
    def pits(self, X):
        """the lowest point of each armhole, left and right"""
        s = self.arm & self.body
        if self.stock == 'Vest': s = self.rim & (np.abs(X[:, 0]) > .12) & (X[:, 1] > (X[:, 1].min() + X[:, 1].max()) / 2)
        return {g: X[i[X[i, 1].argmin()]] for g in (1, -1) for i in [np.flatnonzero(s & (X[:, 0] * g > 0))] if len(i)}
    @staticmethod
    def pit(c): return min((q[1] for q in c.values()), default=None)
    def threads(self, P, U, solid):
        """a skirt that lay against the seat had lost its pleats there: every thread goes straight from where it was free above to where it is free below"""
        v = np.zeros(self.n); v[self.F] = U[..., 1]; W = np.flatnonzero(np.abs(np.diff(v)) > 1e-3)[0] + 1; H = self.n // (2 * W - 2); at = np.concatenate([np.arange(H * W).reshape(H, W), np.arange(H * W, self.n).reshape(H, W - 2)], 1).T  # woven row by row, the front first; the back lacks the two seams
        d = solid.at(P)[0]; y = P[:, 1]; flat = ((d < .016) & (y < y.max() - .05))[at]
        c = np.array([P[:, 0].mean(), P[y > y.max() - .05, 2].mean()]); q = P[:, [0, 2]] - c; r, a = np.linalg.norm(q, axis=1), np.arctan2(q[:, 0], q[:, 1]); S = P.copy(); wide = binary_dilation(flat, iterations=4, border_value=0); k = np.arange(H)
        for t, w in zip(at, wide):
            use, do = ~w, w
            if use.sum() < 2 or not do.any(): continue
            A = np.unwrap(a[t[use]]); A, B = np.interp(k[do], k[use], A), np.interp(k[do], k[use], r[t[use]]); S[t[do], 0], S[t[do], 2] = c[0] + np.sin(A) * B, c[1] + np.cos(A) * B
        return S

def carry(p, stand, skin, SF):
    """to the wearer: what lies between the two bodies moves the cloth over, without the small things a cloth would not show"""
    M = smoother(SF, len(skin))[0]; d = spread(M, skin - stand, 14, .85); e = edges(SF, len(skin))[0]; a = np.linalg.norm(skin[e[:, 0]] - skin[e[:, 1]], axis=1); b = np.linalg.norm(stand[e[:, 0]] - stand[e[:, 1]], axis=1); s = np.zeros(len(skin)); t = np.zeros(len(skin)); [(np.add.at(s, e[:, c], a), np.add.at(t, e[:, c], b)) for c in (0, 1)]; g = spread(M, s / np.maximum(t, 1e-6), 60, .85)
    r, k = cKDTree(stand).query(p.S, 24); w = 1 / (.004 + r - r[:, :1]); w /= w.sum(1)[:, None]; V = (d[k] * w[..., None]).sum(1) + (p.S - stand[k[:, 0]]) * (np.clip((g[k] * w).sum(1), .5, 1.8) - 1)[:, None]
    return p.S + spread(p.M, V, 60 if p.stock == 'Skirt' else 20)

def outside(X, solid, p, off, rounds=60):
    """out of the solid, evenly: neighbours go along"""
    C = np.zeros_like(X)
    for r in range(rounds):
        d, n = solid.at(X + C); C += n * np.clip(off - d, 0, .012)[:, None] + solid.part(X + C, p.own)
        if r < rounds - 8: C = spread(p.M, C, 1, .6)
    return X + C

def hung(X, solid, off):
    """a skirt hangs from the widest part of whoever wears it: the whole ring goes out there, pleats and all, and falls straight below"""
    X = X.copy(); y0 = X[:, 1].min(); c = np.array([X[:, 0].mean(), X[X[:, 1] > X[:, 1].max() - .1, 2].mean()]); H = int((X[:, 1].max() - y0) * 100) + 2
    for _ in range(8):
        r = X[:, [0, 2]] - c; r /= np.maximum(np.linalg.norm(r, axis=1), 1e-6)[:, None]; d, n = solid.at(X); need = np.clip(off - d, 0, .04) / np.maximum((n[:, [0, 2]] * r).sum(1), .4)
        if need.max() < 5e-4: break
        a = (np.arctan2(r[:, 0], r[:, 1]) / (2 * np.pi) + 1) * 72; h = (X[:, 1] - y0) * 100; g = np.zeros((H, 72)); np.maximum.at(g, (np.rint(h).astype(int), np.rint(a).astype(int) % 72), need)
        for _ in range(10): g = np.maximum(g, .86 * np.maximum(np.roll(g, 1, 1), np.roll(g, -1, 1)))
        for i in range(1, H): g[i] = np.maximum(g[i], g[i - 1] * .88)
        for i in range(H - 2, -1, -1): g[i] = np.maximum(g[i], g[i + 1] * .992)
        g = gaussian_filter(g, (2.5, 1.6), mode=('nearest', 'wrap')); s = map_coordinates(np.concatenate([g, g[:, :1]], 1), [np.minimum(h, H - 1), a % 72], order=1, mode='nearest'); X[:, [0, 2]] += r * s[:, None]
    return X

def led(M, V, at, rounds):
    """where some points go, their surroundings follow"""
    fix = V[at].copy()
    for _ in range(rounds): V = M @ V; V[at] = fix
    return V

def drawn(X, ring, solid, M):
    """an edge that lies close all round"""
    X = X.copy(); M = sp.diags(ring.astype(float)) @ M
    for _ in range(14):
        d, m = solid.at(X); m[:, 1] = 0; X[ring] += (m * (.0045 - d)[:, None])[ring]; o = X * .5 + (M @ X) * .5; X[ring] = o[ring]
    return X

def fronts(p, X, J, hy):
    """the points that are buttoned to each other"""
    if p.stock not in ('Coat', 'Frock', 'Vest', 'Jacket', 'Duster'): return None
    f = p.rim & ~p.arm & (np.abs(p.R[:, 0]) < .14) & (X[:, 2] > J['chest'][2]) & (X[:, 1] > hy + .07) & (X[:, 1] < J['neck'][1] - .2)
    L, R = np.flatnonzero(f & (p.side == 1)), np.flatnonzero(f & (p.side == 2))
    if not len(L) or not len(R): return None
    d, j = cKDTree(p.R[R]).query(p.R[L]); near = d < .05; return L[near], R[j[near]]

def closed(X, p, pair):
    """the edges brought together, the cloth beside them following"""
    if pair is None: return X
    a, b = pair; gap = (X[b] - X[a]) / 2; V = np.zeros_like(X); w = np.zeros(p.n); np.add.at(V, a, gap); np.add.at(V, b, -gap); np.add.at(w, a, 1); np.add.at(w, b, 1); at = w > 0; V[at] /= w[at][:, None]
    return X + led(p.M, V, at, 90)

def tangled(X, p):
    m = wp.Mesh(wp.array(X.astype(np.float32), dtype=wp.vec3), wp.array(p.F.ravel(), dtype=int)); h = wp.zeros(len(p.e), dtype=int); wp.launch(through, len(p.e), inputs=[m.points, wp.array(p.e.astype(np.int32), dtype=int), m.id, m.points, wp.array(p.F, dtype=int), 1, h]); return h.numpy() > 0
def untangle(X, p, solid, off):
    """where the cloth runs through itself, as it does under the arms of the wardrobe's shirts, that piece is drawn even like a soap film between its surroundings; a try that helps is kept, after one that does not a wider piece is taken, more freely"""
    X = outside(X, solid, p, off); h = tangled(X, p); wide = 3
    for _ in range(14):
        if not h.any() or wide > 17: break
        on = np.zeros(p.n); on[p.e[h].ravel()] = 1
        for _ in range(wide): on = np.maximum(on, (p.L @ on < 0).astype(float))
        i, o = np.flatnonzero(on > 0), np.flatnonzero(on == 0); Y = X.copy(); e = .01 * .5 ** ((wide - 3) / 2); A = (p.L[i][:, i] + sp.identity(len(i)) * e).tocsc(); B = p.L[i][:, o]; Y[i] = sp.linalg.splu(A).solve(X[i] * e - B @ X[o]); Y = outside(Y, solid, p, off); k = tangled(Y, p)
        if k.sum() < h.sum(): X, h = Y, k
        else: wide += 2
    return X, int(h.sum())

def deeper(X, p, worn, by=.025):
    """an inch is added to the depth of scye for every layer, as the old cutters did: else all the armholes end at one height and fight for one place"""
    for g, c in p.pits(X).items():
        low = min((q.pits(x)[g][1] for x, q in worn if g in q.pits(x)), default=9.); drop = c[1] - low + by
        if drop > 0: d = X - c; X[:, 1] -= drop * (1 - sm(0, 1, np.sqrt(d[:, 0] ** 2 + d[:, 2] ** 2 + (d[:, 1] * np.where(d[:, 1] < 0, .65, 1)) ** 2) / .19))
    return X

def close(x, p, skin, SF, limb, lim=.007):
    """beneath another garment the shirt lies close under the arm: whatever is worn over it presses its fullness flat there"""
    c = list(p.pits(x).values())
    if not c: return x
    w = 1 - sm(.07, .13, np.min([np.linalg.norm(x - q, axis=1) for q in c], 0)); N = normals(skin, SF); D = np.zeros_like(x)
    for part, on in ((1, p.own >= 0), (0, p.own <= 0)):
        i, k = np.flatnonzero(on & (w > 0)), np.flatnonzero(limb == part)
        if len(i) and len(k): r, j = cKDTree(skin[k]).query(x[i], 12); a = 1 / (.003 + r); a /= a.sum(1)[:, None]; j = k[j]; n = (N[j] * a[..., None]).sum(1); n /= np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]; D[i] -= n * (np.maximum(((x[i][:, None] - skin[j]) * N[j]).sum(2) @ np.ones(12) / 12 - lim, 0) * w[i] * np.where(p.own[i] == 0, .5, 1))[:, None]
    return x + spread(p.M, D, 8)

def sleeves(X, p, J):
    """a sleeve ends at the root of the hand"""
    for s, sign in (('L', 1), ('R', -1)):
        e, h = np.array(J['larm' + s]), np.array(J['hand' + s]); l = np.linalg.norm(h - e); ax = (h - e) / l; on = p.arm & (X[:, 0] * sign > 0); t = (X[on] - e) @ ax; off = t.max() - l - .018 if on.any() else 0
        if off > .01: u = np.clip((t - l * .15) / (l * .85), 0, 1); X[on] -= ax * (off * (u * .5 + u * u * (3 - 2 * u) * .5))[:, None]
    return X

# ---------------------------------------------------------------- the solver
@wp.kernel
def clear(n: wp.array[wp.vec3]): n[wp.tid()] = wp.vec3(0.0)
@wp.kernel
def facing(x: wp.array[wp.vec3], f: wp.array2d[int], n: wp.array[wp.vec3]):
    i = wp.tid(); a, b, c = f[i, 0], f[i, 1], f[i, 2]; k = wp.cross(x[b] - x[a], x[c] - x[a]); wp.atomic_add(n, a, k); wp.atomic_add(n, b, k); wp.atomic_add(n, c, k)
@wp.kernel
def back_out(x: wp.array[wp.vec3], mesh: wp.uint64, f: wp.array2d[int], n: wp.array[wp.vec3], hold: wp.array[int], y: wp.array[wp.vec3], count: wp.array[int]):
    i = wp.tid(); y[i] = x[i]
    if hold[i] != 0: return
    q = wp.mesh_query_point_no_sign(mesh, x[i], 0.12)
    if not q.result: return
    a, b, c = f[q.face, 0], f[q.face, 1], f[q.face, 2]; m = wp.normalize(wp.normalize(n[a]) * q.u + wp.normalize(n[b]) * q.v + wp.normalize(n[c]) * (1.0 - q.u - q.v)); d = wp.dot(x[i] - wp.mesh_eval_position(mesh, q.face, q.u, q.v), m)
    if d < 0.0008: wp.atomic_add(count, 0, 1); y[i] = x[i] + m * wp.min(0.0025 - d, 0.004)
@wp.kernel
def planes(x: wp.array[wp.vec3], previous: wp.array[wp.vec3], current: wp.array[wp.vec3], f: wp.array2d[int], mesh: wp.uint64, n: wp.array[wp.vec3], points: wp.array2d[wp.vec3], motion: wp.array2d[wp.vec3], normals: wp.array2d[wp.vec3]):
    i = wp.tid(); q = wp.mesh_query_point_no_sign(mesh, x[i], 1.0e8); a, b, c = f[q.face, 0], f[q.face, 1], f[q.face, 2]; m = wp.normalize(n[a]) * q.u + wp.normalize(n[b]) * q.v + wp.normalize(n[c]) * (1.0 - q.u - q.v)
    s = wp.where(wp.dot(x[i] - wp.mesh_eval_position(mesh, q.face, q.u, q.v), m) < 0.0, -1.0, 1.0); pt, dx, face, weights, normal, gap = contact_plane(x[i], previous, current, f, q.face, q.u, q.v, s); points[i, 0] = pt; motion[i, 0] = dx; normals[i, 0] = normal
@wp.kernel
def through(x: wp.array[wp.vec3], e: wp.array2d[int], mesh: wp.uint64, y: wp.array[wp.vec3], f: wp.array2d[int], own: int, hit: wp.array[int]):
    # does this thread run through a triangle that it does not belong to?
    i = wp.tid(); a, b = e[i, 0], e[i, 1]; p, r = x[a], x[b] - x[a]; q = wp.mesh_query_aabb(mesh, wp.min(x[a], x[b]), wp.max(x[a], x[b])); t = int(0)
    while wp.mesh_query_aabb_next(q, t):
        i0, i1, i2 = f[t, 0], f[t, 1], f[t, 2]
        if own != 0 and (i0 == a or i0 == b or i1 == a or i1 == b or i2 == a or i2 == b): continue
        u, v = y[i1] - y[i0], y[i2] - y[i0]; h = wp.cross(r, v); d = wp.dot(u, h)
        if wp.abs(d) < 1.0e-14: continue
        s = p - y[i0]; g = wp.dot(s, h) / d; k = wp.cross(s, u); w = wp.dot(r, k) / d; z = wp.dot(v, k) / d
        if g > 0.0 and w > 0.0 and g + w < 1.0 and z > 0.0 and z < 1.0: hit[i] = 1
RESTING = {}
_rest = gp.rest_geometry
def rest_geometry(scene):
    ed, hinges, weights, dm, area, mass = _rest(scene); m = RESTING['D']; ar = np.abs(np.linalg.det(m)) / 2; mass = np.zeros(len(mass)); [np.add.at(mass, c, .25 * ar / 3) for c in scene.faces.T]; return ed, hinges, weights, np.linalg.inv(m).astype(np.float32), ar.astype(np.float32), mass.astype(np.float32)
def body_planes(self, previous, body):
    if getattr(self, 'bn', None) is None: self.bn = wp.zeros(len(self.body), wp.vec3); wp.launch(facing, len(self.body_faces), inputs=[self.body, self.body_faces, self.bn])
    wp.launch(planes, self.n, inputs=[previous, body, self.body, self.body_faces, self.mesh.id, self.bn, *self.planes])
def base_gradient(self, x, inertial, previous):
    wp.launch(gp.forces.vertex_gradient, self.n, inputs=[x, inertial, previous, self.mass, gp.DT, 9.81, *self.planes, .004, 2000., RESTING['slip'], .01 * gp.DT, self.grad]); wp.launch(gp.forces.elasticity_gradient, len(self.rows), inputs=[x, *self.elastic, 15., 40., -2.75e11, self.rows, 0, self.n, self.grad])
gp.MAX_PAIRS = max(gp.MAX_PAIRS, 1 << 25); gp.rest_geometry = rest_geometry; gp.Solver.body_planes = body_planes; gp.Solver.base_gradient = base_gradient

def fall(X, R, F, D, stuff, solid, hold, goal, tacks):
    from garment_cuda import CudaSolver
    n = len(X); x = X.astype(np.float32); RESTING.update(D=D, slip=stuff[4]); fab = np.tile(np.array(stuff[:4], np.float32), (n, 1)); body = np.stack([solid.v, solid.v]); scene = Sequence(R.astype(np.float32), x, np.zeros_like(x), F, np.zeros(len(F), np.int32), body, np.arange(2) / 10, solid.t)
    S = CudaSolver(scene, hold, fab, None, tacks if len(tacks) else None); hw = wp.array(hold.astype(np.int32), dtype=int); bn = wp.zeros(len(solid.v), wp.vec3); y = wp.empty(n, wp.vec3); cnt = wp.zeros(1, dtype=int); wp.launch(facing, len(S.body_faces), inputs=[S.body, S.body_faces, bn]); v = np.zeros_like(x); stuck = 0; first = x[hold].copy(); b = body[0]
    for secs, calm in ((.5, 30), (1.1, 3), (.35, 25)):
        N = round(secs * HZ); damp = np.exp(-(stuff[3] + calm) / HZ); stuck = 0
        for s in range(1, N + 1):
            k = np.float32(min(1, s / N) if calm == 30 else 1); tg = first + (goal - first) * k; i = x + v; i[hold] = tg; nx = S.advance(x, b, b, i, 5); nx[hold] = tg
            if s % 2 == 0:
                cnt.zero_(); a = wp.array(nx, dtype=wp.vec3); wp.launch(back_out, n, inputs=[a, S.mesh.id, S.body_faces, bn, hw, y, cnt]); c = int(cnt.numpy()[0]); stuck += c
                if c: S.detect(a); nx = S.project(a, y).numpy().copy(); nx[hold] = tg
            v = (nx - x) * damp; x = nx
            if s % 60 == 0 and not np.isfinite(x).all(): raise ValueError('lost')
    return x, np.percentile(np.linalg.norm(v, axis=1), 95) * HZ * 1000, stuck

def crossing(x, e, y, f, own):
    m = wp.Mesh(wp.array(y.astype(np.float32), dtype=wp.vec3), wp.array(f.astype(np.int32).ravel(), dtype=int)); hit = wp.zeros(len(e), dtype=int); wp.launch(through, len(e), inputs=[wp.array(x.astype(np.float32), dtype=wp.vec3), wp.array(e.astype(np.int32), dtype=int), m.id, m.points, wp.array(f.astype(np.int32), dtype=int), int(own), hit]); return int(hit.numpy().sum())

# ---------------------------------------------------------------- one garment, one person
def make(p, A, worn, over, J):
    stock, F, M = p.stock, p.F, p.M; skin = A['skin'].astype(np.float64); stand = A['stand_' + p.doll].astype(np.float64); X = deeper(sleeves(carry(p, stand, skin, A['F']), p, J), p, worn); hy = (J['thighL'][1] + J['thighR'][1]) / 2; legs = stock == 'Trousers'
    if stock == 'Vest' and p.band is not None:  # long enough that no shirt is seen above the trousers
        back = p.rim & (p.side == 4) & (X[:, 1] < hy + .25); y0, y1 = J['neck'][1], X[back, 1].mean(); X[:, 1] -= np.clip(y1 - p.band + .035, 0, .15) * np.clip((y0 - X[:, 1]) / (y0 - y1), 0, 1.2) ** 1.5
    top = J['head'][1]; B = A['F'][(skin[A['F']][:, :, 1] < top).all(1)]; solid = Solid([(skin, B, A['limb'][B].min(1))] + [(x, q.F, (q.kind == 1).astype(np.uint8)) for x, q in worn], X.min(0), X.max(0), ((J['thighL'][0] + J['thighR'][0]) / 2, hy - .07) if legs else None, p.pit(p.pits(X)))
    if stock == 'Skirt': return hung(X, solid, .005), None
    pair = fronts(p, X, J, hy); X = closed(X, p, pair)
    ring = np.zeros(p.n, bool)  # a band sits on the waist, and the short skirts of a bodice upon the skirt
    if legs: ring[F[p.kind == 2]] = True
    if stock == 'Bodice': ring = p.rim & ~p.arm & (X[:, 1] < hy + .1)
    X, left = untangle(X + led(p.M, drawn(X, ring, solid, M) - X, ring, 40) if stock == 'Bodice' else X, p, solid, .004)
    g, l = STUFF[stock][5:]; slim = stock in ('Shirt', 'Blouse') and any(q in OVER for q in over); g *= .93 if slim else 1; ease = 1. if slim and any(q in OVER[2:] for q in over) else 1.08
    # the pattern grows by as much as the cloth had to, evenly; and where it was too small for the stand already, it is let out
    n = p.n; k2 = (p.kind == 1).astype(np.int64); Q = F + n * k2[:, None]; W = smoother(Q, 2 * n)[2]; W = sp.csr_matrix((np.ones(len(W) * 2), (np.r_[W[:, 0], W[:, 1]], np.r_[W[:, 1], W[:, 0]])), shape=(2 * n, 2 * n)); W = sp.diags(1 / np.maximum(np.asarray(W.sum(1)).ravel(), 1)) @ W
    ar = np.abs(np.linalg.det(p.D)); t = np.zeros(2 * n); [np.add.at(t, Q[:, c], ar) for c in range(3)]
    def lie(P):
        a = np.clip(np.linalg.norm(stretch(P, F, p.D), axis=1), .3, 3); s = np.zeros((2 * n, 2)); [np.add.at(s, Q[:, c], a * ar[:, None]) for c in range(3)]; return spread(W, s / np.maximum(t, 1e-12)[:, None], 50, .8)[Q].mean(1)
    G = lie(X) * np.maximum(1 / lie(p.S), np.where(k2 == 1, ease, 1.01)[:, None])
    G[:, 0] *= np.where(k2 == 1, 1, g); G[:, 1] *= np.where(k2 == 1, 1, l); D = p.D * G[:, :, None]
    # what holds it: the edge round the neck, the wrists, the band round the waist, what is tucked in; and the buttons
    hold = p.rim & ~p.arm & (X[:, 1] > J['neck'][1] - .075) & ((X[:, 2] < J['neck'][2] + .02) | (stock not in OVER) | (stock in ('Bodice', 'Cassock')))
    for s, sign in (('L', 1), ('R', -1)): e, h = np.array(J['larm' + s]), np.array(J['hand' + s]); hold |= p.rim & p.arm & (X[:, 0] * sign > 0) & ((X - e) @ (h - e) / ((h - e) @ (h - e)) > .5)
    if stock in ('Shirt', 'Blouse'): hold |= ~p.arm & (X[:, 1] < hy + .1)
    hold = ring if legs else hold | ring; goal = drawn(X, ring, solid, M) if ring.any() else X.copy()
    if legs: p.top = goal[hold, 1].max()
    tacks = np.array([(a, b, .0008, 150) for a, b in zip(*pair) if not (hold[a] or hold[b])], np.float32) if pair else []
    x, speed, stuck = fall(X, p.R, F, D, STUFF[stock], solid, hold, goal[hold].astype(np.float32), tacks)
    N = np.cross(x[F[:, 1]] - x[F[:, 0]], x[F[:, 2]] - x[F[:, 0]]); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]; e3 = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]).astype(np.int64), 1); key = e3[:, 0] * n + e3[:, 1]; o = np.argsort(key, kind='stable'); same = key[o][1:] == key[o][:-1]; t = np.tile(np.arange(len(F)), 3)[o]; sharp = float(((N[t[1:]] * N[t[:-1]]).sum(1)[same] < .25).mean()); long = np.percentile(np.linalg.norm(stretch(x, F, D), axis=1).max(1), 98)
    return x, dict(left=left, speed=speed, stuck=stuck, self=crossing(x, p.e, x, F, True), sharp=sharp * 100, tight=(long - 1) * 100, grow=[round(float(np.average(G[k2 == 0, c])), 2) for c in (0, 1)], hem=float(x[:, 1].min()))

def person(id):
    H, A = read(os.path.join(OUT, id + '.fig')); worn, lines, band = [], [], None; names = [s for _, s in H['wear']]
    for k, (doll, stock) in enumerate(H['wear']):
        t0 = time.monotonic(); key = doll + stock
        if key not in Piece.seen: Piece.seen[key] = Piece(doll, stock, A['stand_' + doll].astype(np.float64), A['F'], A['limb'])
        p = Piece.seen[key]; p.doll, p.band = doll, band; x, r = make(p, A, worn, names[k + 1:], H['J'])
        if r and p.pits(x) and not any(q.pits(y) for y, q in worn) and any(s in OVER for s in names[k + 1:]): x = close(x.astype(np.float64), p, A['skin'].astype(np.float64), A['F'], A['limb'])
        x = np.asarray(x, '<f4'); x.tofile(os.path.join(OUT, f'{id}.{k}.on')); worn.append((x, p))
        if r: r['under'] = sum(crossing(worn[k][0], p.e, y, q.F, False) for y, q in worn[:k])
        if stock == 'Trousers': band = p.top
        if r: bad = [w for w, b in (('restless', r['speed'] > 40), ('stuck', r['stuck'] > 400), ('through itself', r['self'] > 120), ('through what is beneath', r['under'] > 60), ('crumpled', r['sharp'] > 2.5), ('tight', r['tight'] > 30)) if b]
        lines.append(f"{id:10s} {stock:9s} " + (f"start {p.left}/{r['left']} speed {r['speed']:6.1f} stuck {r['stuck']:5d} self {r['self']:4d} beneath {r['under']:4d} sharp {r['sharp']:5.2f}% tight {r['tight']:5.1f}% grown {r['grow'][0]:.2f} {r['grow'][1]:.2f} hem {r['hem']:.2f}" if r else 'laid') + f" {time.monotonic() - t0:5.1f} s" + (' <<< ' + ', '.join(bad) if r and bad else '')); print(lines[-1], flush=True); gc.collect()
    open(os.path.join(OUT, id + '.txt'), 'w').write('\n'.join(lines) + '\n')

if __name__ == '__main__':
    ids = sys.argv[1:] or sorted(f[:-4] for f in os.listdir(OUT) if f.endswith('.fig')); wp.init(); failed = 0
    with wp.ScopedDevice('cuda'):
        for id in ids:
            try: person(id)
            except Exception as e: failed += 1; print(f'{id} FAILED {type(e).__name__}: {e} (line {e.__traceback__.tb_next.tb_lineno if e.__traceback__.tb_next else 0})', flush=True); os.environ.get('LOUD') and __import__('traceback').print_exc()
    sys.exit(1 if failed else 0)
