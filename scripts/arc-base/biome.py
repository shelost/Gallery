# Potential natural vegetation grids from RESOLVE Ecoregions 2017 (CC BY 4.0,
# Dinerstein et al. 2017, https://ecoregions.appspot.com/). Each pixel holds
# the biome number of the ecoregion under it, times 16 (0 = no data, water):
#   1 tropical moist forest, 2 tropical dry forest, 3 tropical conifer forest,
#   4 temperate broadleaf and mixed forest, 5 temperate conifer forest,
#   6 boreal forest, 7 tropical grassland and savanna, 8 temperate grassland,
#   9 flooded grassland, 10 montane grassland, 11 tundra, 12 Mediterranean
#   woodland and scrub, 13 desert and xeric scrub, 14 mangroves, 15 rock and ice.
# Classes spread up to four cells over the sea (the map clips to its own coast).
# Saved as lossless WebP so the classes survive exactly. Only regions with a
# `bppd` (biome pixels per degree) in regions.json get a grid.
#
#   python biome.py path/to/Ecoregions2017.shp static/arc/base regions.json
import sys, json
import numpy as np
import shapefile  # pyshp
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt

SHP, OUT, REG = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
r = shapefile.Reader(SHP, encoding='latin-1')
recs = []
for sr in r.iterShapeRecords(fields=['BIOME_NUM', 'ECO_NAME']):
    b = int(sr.record['BIOME_NUM'] or 0)
    if sr.record['ECO_NAME'] == 'Rock and Ice':
        b = 15
    if not 1 <= b <= 15:
        continue
    sh = sr.shape
    if not sh.points:
        continue
    pts = np.asarray(sh.points)
    parts = list(sh.parts) + [len(pts)]
    recs.append((b, sh.bbox, [pts[parts[i]:parts[i + 1]] for i in range(len(parts) - 1)]))
print('records', len(recs))

for reg in REG:
    ppd = reg.get('bppd')
    if not ppd:
        continue
    w, s, e, n = reg['box']
    W, H = round((e - w) * ppd), round((n - s) * ppd)
    grid = np.zeros((H, W), np.uint8)
    for b, bb, rings in recs:
        if bb[2] < w or bb[0] > e or bb[3] < s or bb[1] > n:
            continue
        # Rasterise this record alone (even-odd over its rings, so holes such
        # as lakes stay empty), then copy it into the grid.
        x0 = max(0, int(np.floor((bb[0] - w) * ppd)))
        x1 = min(W, int(np.ceil((bb[2] - w) * ppd)) + 1)
        y0 = max(0, int(np.floor((n - bb[3]) * ppd)))
        y1 = min(H, int(np.ceil((n - bb[1]) * ppd)) + 1)
        if x1 <= x0 or y1 <= y0:
            continue
        acc = np.zeros((y1 - y0, x1 - x0), bool)
        for ring in rings:
            if len(ring) < 3:
                continue
            xy = [((x - w) * ppd - x0, (n - y) * ppd - y0) for x, y in ring]
            m = Image.new('1', (x1 - x0, y1 - y0), 0)
            ImageDraw.Draw(m).polygon(xy, fill=1)
            acc ^= np.asarray(m, bool)
        grid[y0:y1, x0:x1][acc] = b * 16
    # Spread each class a few cells over the sea, so the map can clip it to its
    # own finer coastline without gaps.
    dist, (iy, ix) = distance_transform_edt(grid == 0, return_indices=True)
    near = (grid == 0) & (dist <= 4)
    grid[near] = grid[iy[near], ix[near]]
    Image.fromarray(grid).save(f"{OUT}/biome-{reg['id']}.webp", 'WEBP', lossless=True, quality=100, method=6)
    print(reg['id'], (W, H), 'classes', sorted(set((np.unique(grid) // 16).tolist())))
