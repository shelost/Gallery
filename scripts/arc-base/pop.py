import sys, json, sqlite3
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
GPKG, OUT, REG = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
con = sqlite3.connect(GPKG)
rows = con.execute('select (r.minx+r.maxx)/2, (r.miny+r.maxy)/2, p.population from population p join rtree_population_geom r on r.id = p.fid').fetchall()
a = np.array(rows, dtype=np.float64)
Rr = 6378137.0
lon = np.degrees(a[:, 0] / Rr)
lat = np.degrees(np.arctan(np.sinh(a[:, 1] / Rr)))
pop = a[:, 2]
print('hexes', len(pop), 'total people', pop.sum() / 1e9, 'bn')
for r in REG:
    w, s, e, n = r['box']; ppd = r['ppd']
    W, H = round((e - w) * ppd), round((n - s) * ppd)
    x = np.floor((lon - w) * ppd).astype(int); y = np.floor((n - lat) * ppd).astype(int)
    m = (x >= 0) & (x < W) & (y >= 0) & (y < H)
    grid = np.bincount(y[m] * W + x[m], weights=pop[m], minlength=W * H).reshape(H, W)
    rows_lat = n - (np.arange(H) + 0.5) / ppd
    km = 111.32 / ppd
    area = (km * km * np.cos(np.radians(rows_lat)))[:, None]
    dens = grid / area
    # Hex centres are ~6.4 km apart: soften so the grid of hexes doesn't show.
    sig = max(1.0, 6.4 / km * 0.75)
    dens = gaussian_filter(dens, sig)
    t = np.clip(np.log10(np.maximum(dens, 1e-9) / 4) / np.log10(8000 / 4), 0, 1)
    img = Image.fromarray((t * 255).round().astype(np.uint8))
    img.convert('RGB').save(f"{OUT}/pop-{r['id']}.webp", 'WEBP', quality=r.get('pq', 60), method=6)
    print(r['id'], (W, H), 'sigma', round(sig, 2), 'p99', np.percentile(t[t > 0], 99) if (t > 0).any() else 0)
