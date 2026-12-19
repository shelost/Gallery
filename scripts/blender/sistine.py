"""
The Sistine Chapel as a walk-in kit for /sistine (src/lib/sistine): the architecture to its published
proportions, and one named pick surface per catalogue record (src/lib/sistine/frescoes.js, dumped by
scripts/sistine/surfaces.mjs) for the page to texture, light and click.

    node scripts/sistine/surfaces.mjs
    /Applications/Blender.app/Contents/MacOS/Blender -b --python scripts/blender/sistine.py -- \
        static/sistine/chapel.glb [--preview static/sistine/still.webp] [--no-bake]

Nodes (glTF, Y up, metres, origin at the floor centre, x across, z along, altar wall at z = -20.45):
  shell        walls, end walls with the vault's profile, cornices, frieze, door, altar steps and altar
  vault        the whole vault, spandrels and pendentives included: UV (u, v) as the catalogue unrolls it
               (u from the south springing 0 over the crown to the north springing 1, v from the altar
               wall 0 to the entrance wall 1; altar at the top of the image). Smooth normals.
  reveals      the window reveals and sills (outside the 13.4 m envelope, so not in shell's box)
  glass        the twelve glazed windows of the long walls, emissive daylight
  floor        the opus alexandrinum pavement (baked texture)
  screen       the marble transenna with its gilded grille and candelabra, in today's position
  cantoria     the singers' gallery on the north (right-hand) wall
  fresco:<id>  one per catalogue record, no image (the page applies it). Wall and lunette records are
               flat, 1 cm off the wall, UV 0..1 across their own image, upright and not mirrored from
               inside the room; the popes' bands are cut round the windows. Vault, spandrel and
               pendentive records follow the vault 1 cm inside it and carry the vault's unrolled UVs, so
               the one ceiling photograph maps onto them as onto `vault`; a scene framed by ignudi sits a
               further 1 cm in so it is picked first.
The shell node carries the vault profile in its extras: springing, rise, halfSpan, crown, profile.

RECORD
- Interior 40.9 m long, 13.4 m wide, 20.7 m to the crown of the vault (Wikipedia, Musei Vaticani).
- Six windows down each long wall, one per bay, two on the entrance wall, none on the altar wall
  (the altar wall's two were walled up for the Last Judgment); several are blocked: the entrance pair
  is modelled as shallow blind recesses.
- Three tiers on the walls: painted hangings in silver and gold below, the two narrative cycles in the
  middle, popes between the windows and the lunettes above (Wikipedia).
- The vault springs from a string course near the window heads, is shallow (a flattened vault), and is
  cut by smaller vaults over each window; the corner triangles are the "pendentives".
- The pavement is opus alexandrinum, marking the processional way from the main door.
- The marble screen (Mino da Fiesole, Andrea Bregno, Giovanni Dalmata) is topped by candlesticks, once
  gilt, and was moved toward the entrance to enlarge the presbytery; the same sculptors made the
  cantoria, which projects from the right-hand wall as one faces the altar (the north wall) and holds
  a space about 5 m wide and 2 m deep.
READING
- Tier heights follow the catalogue's LAYOUT: hangings 0-5.42 m (first cornice 5.42-5.58), narrative
  panels up to the frieze at 9.1 m, a projecting walkway cornice 9.45-9.6 m (0.45 m deep), popes and
  windows 9.6-13.4 m, string course 13.4-13.6 m, lunettes 13.6-16.4 m.
- The vault as a single depressed barrel: a half ellipse, half-span 6.7 m, springing at 16.4 m (the
  crowns of the lunettes), rise 4.3 m to the 20.7 m crown, vertical where it meets the walls. The real
  vault springs lower, at the string course, and the lunette cells are true penetrations of it; here
  the lunettes are flat wall and the spandrels lie on the barrel above them (see INVENTION).
- Windows 2.4 m wide, sill 9.85 m, round-headed with the arch springing at 12.1 m and the head at
  13.3 m, one centred in each bay; the entrance pair centred under the entrance lunettes (x = +-3.35).
- Screen at 27.27 m from the altar wall (z = +6.82), the pier between the fourth and fifth bays, about
  two thirds of the way down: marble base 1.3 m with a 2.4 m gateway, pilasters at about 1.9 m centres
  to an entablature at 3.1-3.4 m, gilded grille between, candelabra on the entablature to about 4.4 m.
- Cantoria on the north wall in the fourth bay, next to the screen on the presbytery side: 5.0 m wide,
  projecting 0.9 m, its floor at 3.6 m, a 1.05 m marble balustrade, on a stepped corbel.
- Altar platform: three 0.17 m steps against the altar wall, 8 m wide; the altar 3.0 x 1.0 x 1.0 m.
- Door: the main door in the middle of the entrance wall, 2.8 x 4.6 m, in a marble frame.
- Pavement pattern: a central processional band of porphyry and serpentine roundels in white guilloche
  chains, rectangular fields of coloured stone either side, after photographs (baked, READING).
- Hangings: alternating gold and silver damask curtains with folds and a fringe, after photographs
  of the lowest tier (baked, READING for the scheme, INVENTION for the motif).
- The 1483 starry vault: deep ultramarine with gold eight-pointed stars in a quincunx, after Piermatteo
  d'Amelia's design known from his drawing in the Uffizi (baked to static/sistine/frescoes/
  starry-ceiling.webp: READING for the scheme, INVENTION for the star count and the edge bands).
INVENTION
- Window reveal depth 1.4 m (glass at the back), blind recess depth 0.25 m.
- The shell's plaster colours, the fictive pilaster widths, frieze colours, door and altar details.
- Lunettes as flat wall rather than penetrations of the vault; no groins modelled.

Blender is Z-up; glTF is Y-up. Everything below is written in glTF coordinates and converted once
(Blender x, y, z = glTF x, -z, y).
"""
import sys
import os
import json
import math
import numpy as np
import bpy

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(argv[0]) if argv and not argv[0].startswith('--') else os.path.join(ROOT, 'static/sistine/chapel.glb')
PREVIEW = os.path.abspath(argv[argv.index('--preview') + 1]) if '--preview' in argv else None
BAKE = '--no-bake' not in argv
TMP = os.path.join(ROOT, 'scripts/sistine/.cache/tex')
os.makedirs(TMP, exist_ok=True)

# ------------------------------------------------------------------ dimensions (metres)
L, W, H = 40.9, 13.4, 20.7
HL, HW = L / 2, W / 2
BAY = L / 6
S = 16.4                 # vault springing (READING)
R = H - S                # rise, 4.3
CORNICE1 = (5.42, 5.58)  # top of the hangings
FRIEZE = (9.1, 9.45)
WALKWAY = (9.45, 9.6)
STRING = (13.4, 13.6)
WIN_W, SILL, WIN_SPRING, WIN_TOP = 2.4, 9.85, 12.1, 13.3
REVEAL, BLIND = 1.4, 0.25
SCREEN_Z = -HL + 4 * BAY  # 6.82
OFF = 0.01

SURF = json.load(open(os.path.join(ROOT, 'scripts/sistine/.cache/surfaces.json')))


def B(p):
    """glTF point -> Blender point."""
    return (p[0], -p[2], p[1])


# ------------------------------------------------------------------ the vault profile
_T = np.linspace(0, math.pi, 4001)
_X = -HW * np.cos(_T)
_Y = S + R * np.sin(_T)
_SEG = np.hypot(np.diff(_X), np.diff(_Y))
_ARC = np.concatenate([[0], np.cumsum(_SEG)])
ARC = float(_ARC[-1])


def vault_point(u, inset=0.0):
    """(x, y) on the vault section at unrolled u, moved `inset` metres toward the room."""
    t = float(np.interp(u * ARC, _ARC, _T))
    x, y = -HW * math.cos(t), S + R * math.sin(t)
    nx, ny = x / HW ** 2, (y - S) / R ** 2  # outward normal
    n = math.hypot(nx, ny)
    return x - inset * nx / n, y - inset * ny / n


def vault_y(x):
    return S + R * math.sqrt(max(0.0, 1 - (x / HW) ** 2))


# ------------------------------------------------------------------ mesh parts
class Part:
    def __init__(self, name):
        self.name, self.v, self.f, self.uv, self.m, self.smooth = name, [], [], [], [], []
        self.mats = []

    def mat(self, m):
        if m not in self.mats:
            self.mats.append(m)
        return self.mats.index(m)

    def face(self, pts, uvs=None, mat='plaster', normal=None, smooth=False):
        pts = [tuple(map(float, p)) for p in pts]
        uvs = list(uvs) if uvs is not None else [(0.0, 0.0)] * len(pts)
        if normal is not None:
            n = newell(pts)
            if n[0] * normal[0] + n[1] * normal[1] + n[2] * normal[2] < 0:
                pts, uvs = pts[::-1], uvs[::-1]
        i0 = len(self.v)
        self.v += pts
        self.f.append(list(range(i0, i0 + len(pts))))
        self.uv.append(uvs)
        self.m.append(self.mat(mat))
        self.smooth.append(smooth)

    def grid(self, P, UV, mat, normal_fn=None, smooth=True):
        """P[i][j] points, UV[i][j] texcoords: quads (i, j)-(i+1, j+1), shared vertices."""
        ni, nj = len(P), len(P[0])
        i0 = len(self.v)
        for i in range(ni):
            for j in range(nj):
                self.v.append(tuple(map(float, P[i][j])))
        mi = self.mat(mat)
        for i in range(ni - 1):
            for j in range(nj - 1):
                idx = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
                pts = [P[a][b] for a, b in idx]
                uvs = [UV[a][b] for a, b in idx]
                if normal_fn is not None:
                    n = newell(pts)
                    want = normal_fn(*centroid(pts))
                    if sum(n[k] * want[k] for k in range(3)) < 0:
                        idx, uvs = idx[::-1], uvs[::-1]
                self.f.append([i0 + a * nj + b for a, b in idx])
                self.uv.append(uvs)
                self.m.append(mi)
                self.smooth.append(smooth)

    def box(self, x0, x1, y0, y1, z0, z1, mat, tex=1.0, faces='all'):
        c = ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
        X, Y, Z = (x0, x1), (y0, y1), (z0, z1)
        for axis in range(3):
            for side in range(2):
                n = [0, 0, 0]
                n[axis] = 1 if side else -1
                if faces != 'all' and tuple(n) not in faces:
                    continue
                a, b = [k for k in range(3) if k != axis]
                rng = (X, Y, Z)
                pts = []
                for ca, cb in ((0, 0), (1, 0), (1, 1), (0, 1)):
                    p = [0, 0, 0]
                    p[axis] = rng[axis][side]
                    p[a] = rng[a][ca]
                    p[b] = rng[b][cb]
                    pts.append(p)
                uvs = [((p[a] if a != 1 else p[b]) / tex, 1 - p[1 if axis != 1 else b] / tex) for p in pts]
                self.face(pts, uvs, mat, normal=n)

    def lathe(self, cx, cz, profile, mat, seg=14):
        """profile: [(radius, y)] bottom to top."""
        for k in range(len(profile) - 1):
            (r0, y0), (r1, y1) = profile[k], profile[k + 1]
            for s in range(seg):
                a0, a1 = 2 * math.pi * s / seg, 2 * math.pi * (s + 1) / seg
                pts = [(cx + r0 * math.cos(a0), y0, cz + r0 * math.sin(a0)),
                       (cx + r0 * math.cos(a1), y0, cz + r0 * math.sin(a1)),
                       (cx + r1 * math.cos(a1), y1, cz + r1 * math.sin(a1)),
                       (cx + r1 * math.cos(a0), y1, cz + r1 * math.sin(a0))]
                am = (a0 + a1) / 2
                self.face(pts, [(s / seg, 1 - y0), (s / seg, 1 - y0), (s / seg, 1 - y1), (s / seg, 1 - y1)],
                          mat, normal=(math.cos(am), 0.15 * (r0 - r1), math.sin(am)), smooth=True)


def newell(pts):
    n = [0.0, 0.0, 0.0]
    for i in range(len(pts)):
        a, b = pts[i], pts[(i + 1) % len(pts)]
        n[0] += (a[1] - b[1]) * (a[2] + b[2])
        n[1] += (a[2] - b[2]) * (a[0] + b[0])
        n[2] += (a[0] - b[0]) * (a[1] + b[1])
    return n


def centroid(pts):
    return tuple(sum(p[k] for p in pts) / len(pts) for k in range(3))


# ------------------------------------------------------------------ walls
# A wall is described in its own (a, y): a runs along the wall, y up. `at(a, y, d)` gives the glTF
# point d metres in front of the wall (toward the room); `inward` is the room-facing normal.
WALLS = {
    # u = distance from the altar wall
    's': dict(at=lambda a, y, d=0: (-HW + d, y, -HL + a), inward=(1, 0, 0), length=L),
    'n': dict(at=lambda a, y, d=0: (HW - d, y, -HL + a), inward=(-1, 0, 0), length=L),
    # u = distance from the south wall
    'altar': dict(at=lambda a, y, d=0: (-HW + a, y, -HL + d), inward=(0, 0, 1), length=W),
    'entrance': dict(at=lambda a, y, d=0: (-HW + a, y, HL - d), inward=(0, 0, -1), length=W),
}


def right_along(wall):
    """+1 if the viewer's right, facing the wall from inside, runs toward increasing a, else -1."""
    w = WALLS[wall]
    f = [-c for c in w['inward']]  # looking at the wall
    right = (f[1] * 0 - f[2] * 1, f[2] * 0 - f[0] * 0, f[0] * 1 - f[1] * 0)  # f x up
    p0, p1 = w['at'](0, 0), w['at'](1, 0)
    da = [p1[k] - p0[k] for k in range(3)]
    return 1 if sum(da[k] * right[k] for k in range(3)) > 0 else -1


def openings(wall):
    if wall in ('n', 's'):
        return [((j - 0.5) * BAY - WIN_W / 2, (j - 0.5) * BAY + WIN_W / 2) for j in range(1, 7)]
    if wall == 'entrance':
        return [(3.35 - WIN_W / 2, 3.35 + WIN_W / 2), (10.05 - WIN_W / 2, 10.05 + WIN_W / 2)]
    return []


def arch(a0, a1, n=16):
    """Points of a window head from the left jamb top over to the right."""
    c, r = (a0 + a1) / 2, (a1 - a0) / 2
    return [(c - r * math.cos(math.pi * k / n), WIN_SPRING + r * math.sin(math.pi * k / n)) for k in range(n + 1)]


ZONES = [  # (y0, y1, material, texture repeat along the wall in metres)
    (0.0, CORNICE1[0], 'hangings'),
    (CORNICE1[0], WALKWAY[1], 'panelwall'),
    (WALKWAY[1], S, 'plaster'),
]


def zone_of(y):
    for z0, z1, m in ZONES:
        if z0 - 1e-6 <= y <= z1 + 1e-6:
            return z0, z1, m
    return ZONES[-1]


def wall_uv(wall, a, y, mat):
    rep = BAY if wall in ('n', 's') else W / 2
    if mat == 'plaster':
        return (a / 4.0, 1 - y / 4.0)
    z0, z1 = {'hangings': (0.0, CORNICE1[0]), 'panelwall': (CORNICE1[0], WALKWAY[1])}[mat]
    return (a / rep, 1 - (y - z0) / (z1 - z0))


def build_wall(part, wall, top=S):
    w = WALLS[wall]
    at, inward, length = w['at'], w['inward'], w['length']
    ops = openings(wall)
    ys = sorted({0.0, CORNICE1[0], WALKWAY[1], top} | ({SILL, WIN_SPRING, WIN_TOP} if ops else set()))
    ys = [y for y in ys if y <= top]
    for y0, y1 in zip(ys, ys[1:]):
        mat = zone_of((y0 + y1) / 2)[2]
        cut = ops if (y0 >= SILL - 1e-6 and y1 <= WIN_TOP + 1e-6) else []
        xs = [0.0] + [v for o in cut for v in o] + [length]
        for a0, a1 in zip(xs[0::2], xs[1::2]):
            pts = [(a0, y0), (a1, y0), (a1, y1), (a0, y1)]
            part.face([at(a, y) for a, y in pts], [wall_uv(wall, a, y, mat) for a, y in pts], mat, normal=inward)
        if cut and y0 >= WIN_SPRING - 1e-6:  # the wall round each window head
            for o0, o1 in cut:
                pts = arch(o0, o1)
                c = (o0 + o1) / 2
                for k in range(len(pts) - 1):
                    p, q = pts[k], pts[k + 1]
                    corner = (o0, WIN_TOP) if (p[0] + q[0]) / 2 < c else (o1, WIN_TOP)
                    tri = [p, q, corner]
                    part.face([at(a, y) for a, y in tri], [wall_uv(wall, a, y, mat) for a, y in tri], mat,
                              normal=inward)


def build_end_cap(part, wall):
    """The end wall above the springing, under the vault's half ellipse."""
    at, inward = WALLS[wall]['at'], WALLS[wall]['inward']
    n = 48
    for k in range(n):
        t0, t1 = math.pi * k / n, math.pi * (k + 1) / n
        p = (HW - HW * math.cos(t0), S + R * math.sin(t0))
        q = (HW - HW * math.cos(t1), S + R * math.sin(t1))
        tri = [(HW, S), p, q]
        part.face([at(a, y) for a, y in tri], [wall_uv(wall, a, y, 'plaster') for a, y in tri], 'plaster',
                  normal=inward)


def build_reveals(rev, glass, wall):
    at, inward = WALLS[wall]['at'], WALLS[wall]['inward']
    depth = REVEAL if wall in ('n', 's') else BLIND
    for o0, o1 in openings(wall):
        c = (o0 + o1) / 2
        ring = [(o0, SILL)] + arch(o0, o1) + [(o1, SILL)]  # left jamb foot, head, right jamb foot
        for k in range(len(ring) - 1):
            (a, y), (b, z) = ring[k], ring[k + 1]
            pts = [at(a, y, 0), at(b, z, 0), at(b, z, -depth), at(a, y, -depth)]
            mid = ((a + b) / 2, (y + z) / 2)
            towards = at(c, (SILL + WIN_TOP) / 2 if mid[1] < WIN_SPRING else WIN_SPRING, 0)
            m = at(mid[0], mid[1], 0)
            nrm = tuple(towards[i] - m[i] for i in range(3))
            uvs = [(0, 0), (1, 0), (1, depth), (0, depth)]
            rev.face(pts, uvs, 'reveal', normal=nrm)
        # sill
        pts = [at(o0, SILL, 0), at(o1, SILL, 0), at(o1, SILL, -depth), at(o0, SILL, -depth)]
        rev.face(pts, [(0, 0), (1, 0), (1, 1), (0, 1)], 'reveal', normal=(0, 1, 0))
        # the back: glass on the long walls, painted plaster in the blind recesses
        poly = [(o0, SILL), (o1, SILL)] + arch(o0, o1)[::-1]
        back = glass if wall in ('n', 's') else rev
        mat = 'glass' if wall in ('n', 's') else 'reveal'
        d = -depth + (0.02 if back is glass else 0)
        for k in range(1, len(poly) - 1):
            tri = [poly[0], poly[k], poly[k + 1]]
            back.face([at(a, y, d) for a, y in tri],
                      [((a - o0) / WIN_W, 1 - (y - SILL) / (WIN_TOP - SILL)) for a, y in tri], mat, normal=inward)


def build_cornices(part, wall):
    """First cornice, frieze, walkway cornice and string course along a wall (skipped on the altar
    wall, which the Last Judgment covers)."""
    at, inward, length = WALLS[wall]['at'], WALLS[wall]['inward'], WALLS[wall]['length']
    # (y0, y1, projection, material)
    for y0, y1, d, mat in ((CORNICE1[0], CORNICE1[1], 0.14, 'cornice'), (FRIEZE[0], FRIEZE[1], 0.03, 'frieze'),
                           (WALKWAY[0], WALKWAY[1], 0.45, 'cornice'), (STRING[0], STRING[1], 0.12, 'cornice'),
                           (S - 0.1, S, 0.08, 'cornice')):
        p = [at(0, y0, 0), at(length, y1, d)]
        x0, x1 = sorted((p[0][0], p[1][0]))
        z0, z1 = sorted((p[0][2], p[1][2]))
        faces = [tuple(inward), (0, 1, 0), (0, -1, 0)]
        part.box(x0, x1, y0, y1, z0, z1, mat, faces=faces)


# ------------------------------------------------------------------ the parts
shell, vault, rev, glass, floor_, screen, cantoria = (Part(n) for n in
                                                      ('shell', 'vault', 'reveals', 'glass', 'floor', 'screen',
                                                       'cantoria'))
for wall in ('s', 'n', 'altar', 'entrance'):
    build_wall(shell, wall)
    if wall != 'altar':
        build_cornices(shell, wall)
    if wall != 'altar':
        build_reveals(rev, glass, wall)
for wall in ('altar', 'entrance'):
    build_end_cap(shell, wall)

# door in the entrance wall, in a marble frame
shell.box(-1.75, 1.75, 0, 5.1, HL - 0.12, HL, 'marble', faces=[(0, 0, -1), (0, -1, 0), (1, 0, 0), (-1, 0, 0)])
shell.box(-1.4, 1.4, 0, 4.6, HL - 0.14, HL - 0.12, 'door', faces=[(0, 0, -1)])

# altar platform: three steps against the altar wall, and the altar
for k, (d, hgt) in enumerate(((4.4, 0.17), (4.0, 0.34), (3.6, 0.51))):
    half = 4.0 - 0.4 * k
    shell.box(-half, half, 0, hgt, -HL, -HL + d, 'marble', faces=[(0, 1, 0), (0, 0, 1), (1, 0, 0), (-1, 0, 0)])
shell.box(-1.5, 1.5, 0.51, 1.51, -HL + 0.9, -HL + 1.9, 'marble', faces=[(0, 1, 0), (0, 0, 1), (1, 0, 0), (-1, 0, 0)])

# the vault: u across (arc length), v along
NU, NV = 128, 24
P, UV = [], []
for i in range(NU + 1):
    u = i / NU
    x, y = vault_point(u)
    P.append([(x, y, -HL + L * j / NV) for j in range(NV + 1)])
    UV.append([(u, j / NV) for j in range(NV + 1)])


def vault_inward(x, y, z):
    return (-x / HW ** 2, -(y - S) / R ** 2, 0.0)


vault.grid(P, UV, 'vault', vault_inward)

# floor
floor_.face([(-HW, 0, -HL), (HW, 0, -HL), (HW, 0, HL), (-HW, 0, HL)], [(0, 0), (1, 0), (1, 1), (0, 1)], 'floor',
            normal=(0, 1, 0))

# ------------------------------------------------------------------ screen (transenna)
Z0, Z1 = SCREEN_Z - 0.18, SCREEN_Z + 0.18
GATE = 1.2
BASE, ENT0, ENT1 = 1.3, 3.1, 3.4
for sgn in (-1, 1):
    a, b = sorted((sgn * GATE, sgn * HW))
    screen.box(a, b, 0, BASE, Z0, Z1, 'marble')
    screen.box(a, b, BASE, BASE + 0.12, Z0 - 0.05, Z1 + 0.05, 'marble')  # base cornice
    # pilasters at about 1.9 m centres from the gate post to the wall
    posts = np.linspace(GATE + 0.2, HW - 0.2, 4)
    for px in posts:
        x = sgn * px
        screen.box(x - 0.2, x + 0.2, BASE, ENT0, Z0 + 0.04, Z1 - 0.04, 'marble')
        # candelabrum over each pilaster
        screen.lathe(x, SCREEN_Z, [(0.16, ENT1), (0.16, ENT1 + 0.1), (0.07, ENT1 + 0.2), (0.12, ENT1 + 0.35),
                                   (0.05, ENT1 + 0.5), (0.09, ENT1 + 0.7), (0.04, ENT1 + 0.85), (0.1, ENT1 + 0.92),
                                   (0.02, ENT1 + 1.0)], 'gilt', seg=12)
    # grille bars between the pilasters
    for k in range(int((HW - GATE) / 0.13)):
        x = sgn * (GATE + 0.065 + k * 0.13)
        screen.box(x - 0.012, x + 0.012, BASE + 0.12, ENT0, SCREEN_Z - 0.012, SCREEN_Z + 0.012, 'gilt')
    for yy in (BASE + 0.5, ENT0 - 0.35):
        screen.box(a, b, yy, yy + 0.05, SCREEN_Z - 0.02, SCREEN_Z + 0.02, 'gilt')
    screen.box(a, b, ENT0, ENT1, Z0 - 0.06, Z1 + 0.06, 'marble')  # entablature
# gate piers and the lintel over the gateway
for sgn in (-1, 1):
    screen.box(sgn * GATE - 0.2, sgn * GATE + 0.2, 0, ENT0, Z0 - 0.04, Z1 + 0.04, 'marble')
screen.box(-GATE, GATE, ENT0, ENT1, Z0 - 0.06, Z1 + 0.06, 'marble')
screen.lathe(0, SCREEN_Z, [(0.2, ENT1), (0.2, ENT1 + 0.12), (0.08, ENT1 + 0.25), (0.15, ENT1 + 0.45),
                           (0.06, ENT1 + 0.65), (0.11, ENT1 + 0.9), (0.04, ENT1 + 1.05), (0.12, ENT1 + 1.12),
                           (0.02, ENT1 + 1.22)], 'gilt', seg=12)

# ------------------------------------------------------------------ cantoria (north wall, fourth bay)
CZ = -HL + 3.5 * BAY + 0.6  # centre, by the screen
CW, CD, CF = 5.0, 0.9, 3.6
x_in = HW - CD
cantoria.box(x_in, HW, CF - 0.25, CF, CZ - CW / 2, CZ + CW / 2, 'marble')  # floor slab
for k, (d, y0) in enumerate(((0.7, CF - 0.55), (0.45, CF - 0.85), (0.2, CF - 1.1))):  # stepped corbel
    cantoria.box(HW - d, HW, y0, y0 + 0.3, CZ - CW / 2 + 0.3 * (k + 1), CZ + CW / 2 - 0.3 * (k + 1), 'marble')
cantoria.box(x_in, x_in + 0.14, CF, CF + 1.05, CZ - CW / 2, CZ + CW / 2, 'marble')  # front balustrade
for sgn in (-1, 1):
    cantoria.box(x_in, HW, CF, CF + 1.05, CZ + sgn * CW / 2 - (0.14 if sgn > 0 else 0),
                 CZ + sgn * CW / 2 + (0 if sgn > 0 else 0.14), 'marble')
cantoria.box(x_in - 0.05, x_in + 0.19, CF + 1.05, CF + 1.13, CZ - CW / 2 - 0.05, CZ + CW / 2 + 0.05, 'marble')
for k in range(9):  # balusters panels in relief
    z = CZ - CW / 2 + 0.35 + k * (CW - 0.7) / 8
    cantoria.box(x_in - 0.04, x_in, CF + 0.12, CF + 0.95, z - 0.18, z + 0.18, 'marble2')

# ------------------------------------------------------------------ frescoes
frescoes = []


def wall_fresco(rec):
    s = rec['surface']
    wall = s['wall']
    at = WALLS[wall]['at']
    inward = WALLS[wall]['inward']
    part = Part('fresco:' + rec['id'])
    sgn = right_along(wall)
    u0, u1, v0, v1 = s['u0'], s['u1'], s['v0'], s['v1']

    def uv(a, y):
        s_ = (a - u0) / (u1 - u0)
        return (s_ if sgn > 0 else 1 - s_, 1 - (y - v0) / (v1 - v0))

    cut = []
    if rec['cycle'] == 'popes':  # the band is cut round the windows
        cut = [o for o in openings(wall) if o[1] > u0 and o[0] < u1]
    xs = [u0] + [v for o in cut for v in o] + [u1]
    ys = [v0, v1]
    if cut:
        ys = [v0, SILL, WIN_TOP, v1]
    for y0, y1 in zip(ys, ys[1:]):
        inner = cut and y0 >= SILL - 1e-6 and y1 <= WIN_TOP + 1e-6
        segs = list(zip(xs[0::2], xs[1::2])) if inner else [(u0, u1)]
        for a0, a1 in segs:
            pts = [(a0, y0), (a1, y0), (a1, y1), (a0, y1)]
            part.face([at(a, y, OFF) for a, y in pts], [uv(a, y) for a, y in pts], 'fresco', normal=inward)
    return part


def vault_fresco(rec, inset):
    s = rec['surface']
    part = Part('fresco:' + rec['id'])
    nu = max(2, math.ceil((s['u1'] - s['u0']) * NU))
    nv = max(1, math.ceil((s['v1'] - s['v0']) * NV))
    P, UV = [], []
    for i in range(nu + 1):
        u = s['u0'] + (s['u1'] - s['u0']) * i / nu
        x, y = vault_point(u, inset)
        row, uvr = [], []
        for j in range(nv + 1):
            v = s['v0'] + (s['v1'] - s['v0']) * j / nv
            row.append((x, y, -HL + L * v))
            uvr.append((u, v))
        P.append(row)
        UV.append(uvr)
    part.grid(P, UV, 'fresco', vault_inward)
    return part


framed = {r['frames'] for r in SURF if r.get('frames')}
for rec in SURF:
    kind = rec['surface']['kind']
    if kind in ('wall', 'lunette'):
        frescoes.append(wall_fresco(rec))
    else:
        frescoes.append(vault_fresco(rec, 2 * OFF if rec['id'] in framed else OFF))


# ------------------------------------------------------------------ textures (baked with numpy)
def save_image(name, arr, fmt='JPEG', quality=88, path=None):
    """arr: HxWx3 float 0..1, row 0 at the top. Returns a bpy image loaded from the saved file."""
    h, w = arr.shape[:2]
    img = bpy.data.images.new(name + '_tmp', w, h, alpha=False)
    rgba = np.ones((h, w, 4), dtype=np.float32)
    rgba[..., :3] = np.clip(arr, 0, 1)
    img.pixels.foreach_set(rgba[::-1].ravel())  # Blender rows run bottom up
    img.file_format = fmt
    path = path or os.path.join(TMP, name + ('.jpg' if fmt == 'JPEG' else '.webp' if fmt == 'WEBP' else '.png'))
    img.filepath_raw = path
    try:
        img.save(filepath=path, quality=quality)
    except TypeError:
        img.save()
    bpy.data.images.remove(img)
    out = bpy.data.images.load(path)
    out.name = name
    return out



def _noise(h, w, scale, seed):
    """Smooth value noise, 0..1, about `scale` pixels per cell."""
    rng = np.random.default_rng(seed)
    gh, gw = h // scale + 2, w // scale + 2
    g = rng.random((gh, gw))
    yy = np.linspace(0, gh - 1.001, h)
    xx = np.linspace(0, gw - 1.001, w)
    y0, x0 = yy.astype(int), xx.astype(int)
    fy, fx = (yy - y0)[:, None], (xx - x0)[None, :]
    fy, fx = fy * fy * (3 - 2 * fy), fx * fx * (3 - 2 * fx)
    a = g[y0][:, x0]
    b = g[y0][:, x0 + 1]
    c = g[y0 + 1][:, x0]
    d = g[y0 + 1][:, x0 + 1]
    return a * (1 - fx) * (1 - fy) + b * fx * (1 - fy) + c * (1 - fx) * fy + d * fx * fy


def _fbm(h, w, seed, scales=(64, 24, 8)):
    out = np.zeros((h, w))
    amp = 0.5
    for k, sc in enumerate(scales):
        out += amp * _noise(h, w, sc, seed + k)
        amp *= 0.5
    return out / sum(0.5 ** (k + 1) for k in range(len(scales)))


def _mix(a, b, t):
    t = np.clip(t, 0, 1)[..., None]
    return np.asarray(a) * (1 - t) + np.asarray(b) * t


def tex_plaster():
    n = 256
    v = _fbm(n, n, 3)
    return _mix((0.76, 0.69, 0.56), (0.86, 0.80, 0.68), v)


def tex_hangings():
    """One bay of the lowest tier: two painted curtains, gold and silver damask, hung from a rod,
    with folds, a fringe and a dark skirting. READING (scheme) / INVENTION (motif)."""
    h, w = 512, 640
    y, x = np.mgrid[0:h, 0:w] / np.array([h, w])[:, None, None]  # y 0 top (5.42 m) .. 1 floor
    half = (x >= 0.5)
    xl = (x * 2) % 1.0
    gold = np.array((0.70, 0.58, 0.38))
    silver = np.array((0.67, 0.66, 0.63))
    ground = np.where(half[..., None], silver, gold)
    motif_col = np.where(half[..., None], gold * 0.95, silver * 1.05)
    # damask: an ogee lattice with a pomegranate-ish boss in each cell
    cx, cy = (xl * 11) % 1.0, (y * 15 + 0.5 * ((xl * 11) // 1 % 2)) % 1.0
    ogee = np.abs(np.abs(cx - 0.5) - 0.32 * np.sin(np.pi * cy)) < 0.045
    boss = ((cx - 0.5) ** 2 / 0.03 + (cy - 0.5) ** 2 / 0.05) < 1
    leaf = ((cx - 0.5) ** 2 / 0.006 + (cy - 0.25) ** 2 / 0.02) < 1
    m = (ogee | boss | leaf).astype(float)
    img = _mix(ground, motif_col, m * 0.4)
    # folds: soft vertical shading, deeper toward the curtain edges
    folds = 0.9 + 0.1 * np.cos(2 * np.pi * xl * 7) * (0.6 + 0.4 * y)
    img = img * folds[..., None]
    edge = np.minimum(xl, 1 - xl)
    img = img * (0.75 + 0.25 * np.clip(edge * 25, 0, 1))[..., None]
    # rod and rings at the top, fringe near the hem, skirting below
    img[(y < 0.035)] = (0.42, 0.3, 0.16)
    rings = (y >= 0.035) & (y < 0.06) & ((x * 64) % 1 < 0.35)
    img[rings] = (0.55, 0.42, 0.2)
    fringe = (y > 0.86) & (y < 0.92)
    img[fringe] = _mix((0.7, 0.55, 0.28), (0.45, 0.33, 0.15), ((x[fringe] * 200) % 1 > 0.5).astype(float))
    img[y >= 0.92] = (0.5, 0.46, 0.4)
    img[(y >= 0.92) & (y < 0.93)] = (0.35, 0.3, 0.25)
    grain = _fbm(h, w, 5, scales=(32, 8))
    return img * (0.9 + 0.15 * grain)[..., None]


def tex_panelwall():
    """One bay of the narrative tier (5.42-9.6 m): plaster ground between the panels, a fictive
    pilaster at each bay edge with a candelabrum grotesque, a gilt frame line round the panel zone."""
    h, w = 256, 512
    y, x = np.mgrid[0:h, 0:w] / np.array([h, w])[:, None, None]
    img = _mix((0.74, 0.67, 0.53), (0.84, 0.78, 0.65), _fbm(h, w, 7, scales=(32, 8)))
    xd = np.minimum(x, 1 - x) * BAY  # metres from the bay edge
    pil = xd < 0.33
    img[pil] = (0.80, 0.76, 0.66)
    img[(xd > 0.3) & (xd < 0.33)] = (0.45, 0.38, 0.28)  # pilaster edge
    cand = pil & (np.abs(xd - 0.0) < 0.12) & (((y * 14) % 1) < 0.7)
    img[cand] = (0.55, 0.45, 0.3)
    flute = pil & (xd > 0.15) & (xd < 0.28) & ((xd * 40) % 1 < 0.3)
    img[flute] = img[flute] * 0.85
    img[(y > 0.0) & (y < 0.03)] = (0.6, 0.5, 0.32)
    return img


def tex_floor():
    """The opus alexandrinum pavement, seen from above, altar end at the top, south on the left
    (READING): a processional band of porphyry and serpentine roundels in white guilloche chains,
    rectangular fields of small coloured stone either side, a plain border by the walls."""
    ppm = 48  # pixels per metre
    h, w = int(L * ppm), int(W * ppm)
    Z, X = np.mgrid[0:h, 0:w] / ppm
    xc = X - W / 2
    white = np.array((0.90, 0.88, 0.83))
    vein = _fbm(h, w, 11, scales=(48, 12, 4))
    img = _mix((0.80, 0.78, 0.73), white, vein)
    porph, serp, giallo = np.array((0.44, 0.19, 0.16)), np.array((0.22, 0.29, 0.22)), np.array((0.72, 0.61, 0.4))
    # border by the walls
    border = (np.abs(xc) > W / 2 - 0.45)
    img[border] = _mix((0.62, 0.6, 0.56), (0.7, 0.68, 0.64), vein[border])
    # side fields: rectangles of small stone (triangles in a checker), framed in white
    side = (np.abs(xc) > 2.25) & ~border
    fx = ((np.abs(xc) - 2.25) % 2.0)
    fz = (Z % 2.6)
    frame = (fx < 0.14) | (fz < 0.14)
    cell = 0.22
    tx, tz = (np.abs(xc) % cell) / cell, (Z % cell) / cell
    diamond = (np.abs(tx - 0.5) + np.abs(tz - 0.5)) < 0.42
    fieldsel = ((np.abs(xc) - 2.25) // 2.0 + Z // 2.6) % 2
    c1 = np.where(fieldsel[..., None] > 0, porph, serp)
    pat = np.where(diamond[..., None], c1, white * 0.95)
    sel = side & ~frame
    img[sel] = pat[sel] * (0.9 + 0.12 * vein[sel])[..., None]
    img[side & frame] = white
    # the processional band: dark border strips
    strip = (np.abs(xc) > 2.05) & (np.abs(xc) <= 2.25)
    sq = (((Z * 6) // 1 + (np.abs(xc) * 6) // 1) % 2).astype(bool)
    img[strip] = np.where(sq[strip][..., None], porph, white)
    band = np.abs(xc) <= 2.05
    # roundels down the axis, 3.4 m apart, alternating porphyry and serpentine
    pitch = 3.4
    k = np.round((Z - 1.7) / pitch)
    zc = 1.7 + k * pitch
    r = np.hypot(xc, Z - zc)
    big = band & (r < 1.15)
    col = np.where((k % 2 == 0)[..., None], porph, serp)
    img[big] = col[big] * (0.85 + 0.25 * vein[big])[..., None]
    ring = band & (r >= 1.15) & (r < 1.55)
    ang = np.arctan2(Z - zc, xc)
    teeth = ((ang / (2 * np.pi) * 48) % 1 < 0.5)
    ringcol = np.where(teeth[..., None], giallo, serp)
    img[ring] = ringcol[ring]
    wb = band & (((r >= 1.08) & (r < 1.18)) | ((r >= 1.52) & (r < 1.66)))
    img[wb] = white
    # guilloche: two white bands weaving between the roundels, small discs in the eyes
    ph = (Z - 1.7) / pitch * np.pi
    for sgn in (-1, 1):
        g = band & (r >= 1.66) & (np.abs(xc - sgn * 1.75 * np.abs(np.sin(ph))) < 0.09)
        img[g] = white
    small = band & (np.hypot(xc, Z - (zc + pitch / 2 * np.sign(Z - zc + 1e-6))) < 0.38)
    img[small] = giallo * 0.9
    return img


def tex_stars():
    """The 1483 vault: ultramarine with gold eight-pointed stars in a quincunx, image x = u (unrolled
    across), y = v (altar at the top). After Piermatteo d'Amelia's design (READING / INVENTION)."""
    h = 2048
    w = int(round(h * ARC / L))
    V, U = np.mgrid[0:h, 0:w]
    mz, mx = V / h * L, U / w * ARC  # metres along and across (arc length)
    base = _mix((0.05, 0.10, 0.34), (0.10, 0.18, 0.50), _fbm(h, w, 21, scales=(96, 24, 6)))
    pitch = 1.1
    img = base.copy()
    for ox, oz in ((0, 0), (pitch / 2, pitch / 2)):
        dx = ((mx - ox) % pitch) - pitch / 2
        dz = ((mz - oz) % pitch) - pitch / 2
        rr = np.hypot(dx, dz)
        th = np.arctan2(dz, dx)
        R0 = 0.2 * (0.42 + 0.58 * np.abs(np.cos(4 * th)) ** 6)
        star = rr < R0
        core = rr < 0.05
        img[star] = _mix((0.72, 0.52, 0.18), (0.95, 0.8, 0.42), 1 - rr[star] / 0.2)
        img[core] = (1.0, 0.88, 0.5)
    # painted borders along the springings and at the ends (INVENTION)
    edge = np.minimum(np.minimum(mx, ARC - mx), np.minimum(mz, L - mz))
    img[edge < 0.35] = (0.55, 0.22, 0.14)
    img[(edge >= 0.35) & (edge < 0.42)] = (0.88, 0.72, 0.36)
    return img


def bake_all():
    """Textures for the architecture (embedded in the GLB) and the 1483 starry vault (written next to
    the fresco photographs). Returns {key: bpy image}."""
    out = {
        'plaster': save_image('plaster', tex_plaster(), quality=80),
        'hangings': save_image('hangings', tex_hangings(), quality=82),
        'panelwall': save_image('panelwall', tex_panelwall(), quality=82),
        'floor': save_image('floor', tex_floor(), quality=84),
    }
    stars = tex_stars()
    fdir = os.path.join(ROOT, 'static/sistine/frescoes')
    os.makedirs(os.path.join(fdir, 'lo'), exist_ok=True)
    save_image('starry-ceiling', stars, fmt='WEBP', quality=82, path=os.path.join(fdir, 'starry-ceiling.webp'))
    h, w = stars.shape[:2]
    lo_h, lo_w = 256, max(1, round(256 * w / h))
    # box-filter down: average over each block
    small = stars[:h // lo_h * lo_h, :w // lo_w * lo_w].reshape(lo_h, h // lo_h, lo_w, w // lo_w, 3).mean((1, 3))
    save_image('starry-ceiling-lo', small, fmt='WEBP', quality=70, path=os.path.join(fdir, 'lo', 'starry-ceiling.webp'))
    return out


MATS = {
    # name: (base colour sRGB, roughness, metallic, texture key or None)
    'plaster': ((0.80, 0.74, 0.62), 0.9, 0.0, 'plaster'),
    'panelwall': ((0.78, 0.71, 0.58), 0.9, 0.0, 'panelwall'),
    'hangings': ((0.72, 0.66, 0.52), 0.75, 0.0, 'hangings'),
    'cornice': ((0.86, 0.82, 0.72), 0.7, 0.0, None),
    'frieze': ((0.34, 0.27, 0.2), 0.8, 0.0, None),
    'vault': ((0.82, 0.78, 0.68), 0.9, 0.0, None),
    'reveal': ((0.80, 0.75, 0.65), 0.9, 0.0, None),
    'glass': ((0.86, 0.9, 0.95), 0.2, 0.0, None),
    'floor': ((0.78, 0.74, 0.68), 0.45, 0.0, 'floor'),
    'marble': ((0.88, 0.86, 0.81), 0.35, 0.0, None),
    'marble2': ((0.82, 0.79, 0.72), 0.4, 0.0, None),
    'gilt': ((0.83, 0.64, 0.30), 0.35, 1.0, None),
    'door': ((0.30, 0.19, 0.11), 0.6, 0.0, None),
    'fresco': ((0.80, 0.75, 0.66), 0.9, 0.0, None),
}

TEX = bake_all() if BAKE else {}


def make_material(name):
    col, rough, metal, tex = MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*[c ** 2.2 for c in col], 1)
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    if name == 'glass':
        bsdf.inputs['Emission Color'].default_value = (0.95, 0.96, 1.0, 1)
        bsdf.inputs['Emission Strength'].default_value = 1.0
    if tex and tex in TEX:
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = TEX[tex]
        t.interpolation = 'Linear'
        nt.links.new(t.outputs['Color'], bsdf.inputs['Base Color'])
    return m


MATERIALS = {n: make_material(n) for n in MATS}


def to_object(part):
    me = bpy.data.meshes.new(part.name)
    me.from_pydata([B(p) for p in part.v], [], part.f)
    uvl = me.uv_layers.new(name='UVMap')
    k = 0
    for poly, uvs in zip(me.polygons, part.uv):
        for li, (s, t) in zip(poly.loop_indices, uvs):
            uvl.data[li].uv = (s, 1 - t)
        k += 1
    for mname in part.mats:
        me.materials.append(MATERIALS[mname])
    for poly, mi, sm in zip(me.polygons, part.m, part.smooth):
        poly.material_index = mi
        poly.use_smooth = sm
    me.validate()
    me.update()
    ob = bpy.data.objects.new(part.name, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob



def render_preview(objs, path):
    """A still from the entrance toward the altar at eye height, in the 1541 state, with whatever
    fresco photographs are on disk. Eevee, a few area lights; not part of the GLB."""
    scene = bpy.context.scene
    fdir = os.path.join(ROOT, 'static/sistine/frescoes')
    ceiling = os.path.join(ROOT, 'static/sistine/ceiling.webp')
    byid = {r['id']: r for r in SURF}

    def image_mat(name, file, emit=0.0):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        nt = m.node_tree
        bsdf = nt.nodes.get('Principled BSDF')
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(file)
        nt.links.new(t.outputs['Color'], bsdf.inputs['Base Color'])
        bsdf.inputs['Roughness'].default_value = 0.9
        if emit:
            nt.links.new(t.outputs['Color'], bsdf.inputs['Emission Color'])
            bsdf.inputs['Emission Strength'].default_value = emit
        return m

    if os.path.exists(ceiling):
        cm = image_mat('ceiling-photo', ceiling, PREVIEW_EMIT)
        objs['vault'].data.materials.clear()
        objs['vault'].data.materials.append(cm)
    for name, ob in objs.items():
        if not name.startswith('fresco:'):
            continue
        rec = byid[name[7:]]
        live = rec['from'] <= 1541 and (rec['until'] is None or 1541 < rec['until'])
        vaulted = rec['surface']['kind'] not in ('wall', 'lunette')
        if not live or (vaulted and os.path.exists(ceiling)):
            ob.hide_render = True
            continue
        f = os.path.join(fdir, rec['id'] + '.webp')
        if os.path.exists(f) and not vaulted and rec['cycle'] != 'popes':  # one pope per photo: skip
            ob.data.materials.clear()
            ob.data.materials.append(image_mat(name, f, PREVIEW_EMIT))

    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.resolution_x, scene.render.resolution_y = 1600, 1000
    scene.render.resolution_percentage = 100
    try:
        scene.view_settings.view_transform = 'AgX'
        scene.view_settings.look = 'AgX - Medium High Contrast'
    except TypeError:
        pass
    scene.view_settings.exposure = PREVIEW_EXPOSURE
    world = bpy.data.worlds.new('w')
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.55, 0.5, 0.42, 1)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.35
    scene.world = world
    for k, z in enumerate(np.linspace(-17, 17, 6)):  # soft daylight down the room
        ld = bpy.data.lights.new('a%d' % k, 'AREA')
        ld.shape = 'RECTANGLE'
        ld.size, ld.size_y = 10.0, 5.0
        ld.energy = PREVIEW_LIGHT
        ld.color = (1.0, 0.95, 0.86)
        lo = bpy.data.objects.new('a%d' % k, ld)
        lo.location = B((0, 15.5, z))
        scene.collection.objects.link(lo)
    for sgn in (-1, 1):  # window light raking across the vault
        for k, z in enumerate(np.linspace(-17, 17, 6)):
            ld = bpy.data.lights.new('w', 'AREA')
            ld.size = 2.4
            ld.energy = PREVIEW_LIGHT * 0.35
            ld.color = (0.95, 0.97, 1.0)
            lo = bpy.data.objects.new('w', ld)
            lo.location = B((sgn * 6.2, 11.6, z))
            lo.rotation_euler = (0, -sgn * math.radians(90), 0)
            scene.collection.objects.link(lo)
    cd = bpy.data.cameras.new('cam')
    cd.lens, cd.sensor_width = PREVIEW_LENS, 36
    cam = bpy.data.objects.new('cam', cd)
    cam.location = B((0, 1.6, 19.6))
    cam.rotation_euler = (math.radians(90 + PREVIEW_TILT), 0, 0)
    scene.collection.objects.link(cam)
    scene.camera = cam
    os.makedirs(os.path.dirname(path), exist_ok=True)
    scene.render.filepath = path
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.quality = 82
    bpy.ops.render.render(write_still=True)
    print('wrote', path)


PREVIEW_EMIT, PREVIEW_EXPOSURE, PREVIEW_LIGHT, PREVIEW_LENS, PREVIEW_TILT = 0.0, 0.0, 600.0, 15.0, 12.0

# ------------------------------------------------------------------ build the scene
for ob in list(bpy.data.objects):
    bpy.data.objects.remove(ob)

objs = {}
for part in (shell, vault, rev, glass, floor_, screen, cantoria, *frescoes):
    objs[part.name] = to_object(part)
sh = objs['shell']
sh['springing'] = S
sh['rise'] = R
sh['crown'] = H
sh['halfSpan'] = HW
sh['profile'] = 'half-ellipse: y = springing + rise * sqrt(1 - (x / halfSpan)^2)'
sh['vaultArcLength'] = round(ARC, 4)
sh['screenZ'] = round(SCREEN_Z, 3)

bpy.ops.object.select_all(action='DESELECT')
for ob in bpy.context.scene.objects:
    ob.select_set(True)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=True,
                          export_extras=True, export_image_format='AUTO', export_texcoords=True,
                          export_normals=True, export_materials='EXPORT', export_cameras=False,
                          export_lights=False, use_selection=False)
print('wrote', OUT, os.path.getsize(OUT), 'bytes')

# ------------------------------------------------------------------ preview still
if PREVIEW:
    render_preview(objs, PREVIEW)

