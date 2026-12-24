# Elevation grids for the story maps' contours and height tints.
#
# Source: AWS Terrain Tiles (Mapzen/Tilezen "joerd"), Terrarium encoding,
# https://registry.opendata.aws/terrain-tiles/ . At these zooms the tiles are
# made from ETOPO1 (NOAA), GMTED2010 (USGS/NGA) and SRTM (NASA/USGS), all US
# government works in the public domain; attribution as the project asks:
# https://github.com/tilezen/joerd/blob/master/docs/attribution.md
# The tile cache is shared with scripts/arc-3d (same names, z-x-y.png).
#
# Each grid is equirectangular over a region's box at `hppd` pixels per degree.
# A pixel holds round(255 * sqrt(h / 8800)) for land height h in metres, 0 for
# sea or anything at or below 0 m (the map clips to its own coastline).
#
#   python height.py static/arc/base regions.json [cache dir]
import sys, os, json, math, time, urllib.request
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

OUT, REG = sys.argv[1], json.load(open(sys.argv[2]))
CACHE = sys.argv[3] if len(sys.argv) > 3 else 'node_modules/.cache/arc-3d/terrarium'
os.makedirs(CACHE, exist_ok=True)
SRC = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium'


def tile(z, x, y):
    f = os.path.join(CACHE, f'{z}-{x}-{y}.png')
    for attempt in range(5):
        if os.path.exists(f):
            break
        try:
            with urllib.request.urlopen(f'{SRC}/{z}/{x}/{y}.png', timeout=60) as r:
                data = r.read()
            open(f, 'wb').write(data)
        except OSError:
            if attempt == 4:
                raise
            time.sleep(2 + attempt * 3)
    a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768


def merc_y(lat, n):
    lat = np.clip(lat, -85.05, 85.05)
    r = np.radians(lat)
    return (1 - np.log(np.tan(r) + 1 / np.cos(r)) / math.pi) / 2 * n


for reg in REG:
    ppd = reg.get('hppd')
    if not ppd:
        continue
    w, s, e, n = reg['box']
    z = reg.get('hz', 4)
    N = 2 ** z * 256  # world width in tile pixels
    x0, x1 = int((w + 180) / 360 * N) // 256, int(math.ceil((e + 180) / 360 * N / 256))
    y0, y1 = int(merc_y(n, N)) // 256, int(math.ceil(merc_y(s, N) / 256))
    x1, y1 = min(x1, 2 ** z), min(y1, 2 ** z)
    mos = np.zeros(((y1 - y0) * 256, (x1 - x0) * 256), np.float32)
    for ty in range(y0, y1):
        for tx in range(x0, x1):
            mos[(ty - y0) * 256:(ty - y0 + 1) * 256, (tx - x0) * 256:(tx - x0 + 1) * 256] = tile(z, tx, ty)
    W, H = round((e - w) * ppd), round((n - s) * ppd)
    lons = w + (np.arange(W) + 0.5) / ppd
    lats = n - (np.arange(H) + 0.5) / ppd
    px = (lons + 180) / 360 * N - x0 * 256
    py = merc_y(lats, N) - y0 * 256
    # Soften to the output's spacing before sampling, so nothing aliases.
    step = (N / 360) / ppd
    land = np.maximum(mos, 0)
    if step > 1.2:
        land = gaussian_filter(land, step / 2.5)
    yy, xx = np.meshgrid(py, px, indexing='ij')
    h = map_coordinates(land, [yy, xx], order=1, mode='nearest')
    code = np.where(h > 1, np.clip(np.round(255 * np.sqrt(h / 8800)), 1, 255), 0).astype(np.uint8)
    Image.fromarray(code).convert('RGB').save(f"{OUT}/height-{reg['id']}.webp", 'WEBP', quality=reg.get('hq', 82), method=6)
    print(reg['id'], 'z', z, 'tiles', (x1 - x0) * (y1 - y0), (W, H), 'max m', int(h.max()))
