import sys, json
import numpy as np
from PIL import Image, ImageFilter
Image.MAX_IMAGE_PIXELS = None
DL, OUT = sys.argv[1], sys.argv[2]
REG = json.load(open(sys.argv[3]))
a = np.asarray(Image.open(f'{DL}/sr/SR_50M.tif')).astype(np.float32)  # 30 px/deg, -180..180, 90..-90
enc = np.clip(128 + (a - 206) * 0.8, 0, 255).astype(np.uint8)
src = Image.fromarray(enc)
for r in REG:
    w, s, e, n = r['box']; ppd = r['ppd']
    crop = src.crop((round((w + 180) * 30), round((90 - n) * 30), round((e + 180) * 30), round((90 - s) * 30)))
    size = (round((e - w) * ppd), round((n - s) * ppd))
    im = crop.resize(size, Image.LANCZOS) if size != crop.size else crop
    im.convert('RGB').save(f"{OUT}/relief-{r['id']}.webp", 'WEBP', quality=r.get('q', 50), method=6)
    print(r['id'], size)
