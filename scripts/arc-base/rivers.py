import sys, json
DL, OUT, TOL, MAXR = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4])
def dp(pts, tol):
    if len(pts) < 3: return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dx, dy = x2 - x1, y2 - y1; L = (dx * dx + dy * dy) ** 0.5 or 1e-9
    best, bi = -1, 0
    for i in range(1, len(pts) - 1):
        d = abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / L
        if d > best: best, bi = d, i
    if best <= tol: return [pts[0], pts[-1]]
    return dp(pts[:bi + 1], tol)[:-1] + dp(pts[bi:], tol)
d = json.load(open(f'{DL}/rivers/r50.geojson'))
lines = []
for f in d['features']:
    sr = f['properties']['scalerank']
    if sr > MAXR: continue
    g = f['geometry']; cs = g['coordinates'] if g['type'] == 'MultiLineString' else [g['coordinates']]
    for c in cs:
        c = dp(c, TOL)
        lines.append([sr] + [v for x, y in c for v in (round(x, 2), round(y, 2))])
json.dump(lines, open(f'{OUT}/rivers.json', 'w'), separators=(',', ':'))
print(len(lines), sum(len(l) for l in lines) // 2)
