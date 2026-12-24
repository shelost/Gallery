"""
3D terrain for the /arc story maps, built in Blender from real elevation.

    /Applications/Blender.app/Contents/MacOS/Blender -b --python scripts/arc-3d/build.py -- [id ...] [--preview]

Each id is a map in scripts/arc-3d/maps.json ({box, res, exag, tris, field}); with no ids, every map
is built. For each map it writes to static/arc/3d/:

  <id>.glb    the terrain: a height grid at `res` degrees, decimated (edge collapse, so ridges keep
              their triangles and plains and sea give theirs up) to about `tris` triangles,
              Draco-compressed. No normals, UVs or materials: the page shades it from height.
  <id>.bin    a coarse height field (Int16 metres, -1 = sea) at `field` degrees, row 0 = north, so
              the page can drape routes and labels on the ground without ray casting.
  <id>.json   how to read both: the box, the projection, the exaggeration.

and, with --preview, node_modules/.cache/arc-3d/<id>-preview.png: the same mesh rendered in Cycles
with the soft land material below (a check, not shipped).

COORDINATES (Blender, z up; glTF turns this into y up, -z north)
  x = (lon - lon0) * cos(lat0)    y = lat - lat0    (one unit = one degree of latitude, 111.32 km)
  z = 0 at sea; on land SHORE + metres / 111320 * exag
  lon0, lat0 = the centre of the box. An equirectangular projection true at the middle latitude:
  fine for a box this size, and the page projects places with the same formula.

SOURCE
  AWS Terrain Tiles (Mapzen / Tilezen joerd), Terrarium PNG encoding,
  https://registry.opendata.aws/terrain-tiles/ . For Asia the tiles come from SRTM (NASA/USGS),
  GMTED2010 (USGS/NGA) and ETOPO1 (NOAA): all US-government public domain. Attribution text
  is in README.md. Tiles are cached in node_modules/.cache/arc-3d/terrarium/.
"""
import sys
import os
import json
import math
import time
import urllib.request

import numpy as np
import bpy

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
MAPS = json.load(open(os.path.join(os.path.dirname(__file__), 'maps.json')))
OUT = os.path.join(ROOT, 'static', 'arc', '3d')
CACHE = os.path.join(ROOT, 'node_modules', '.cache', 'arc-3d')
TILES = os.path.join(CACHE, 'terrarium')
SOURCE = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium'
DEG = 111320.0  # metres in one degree of latitude
SHORE = 0.004  # how far the land stands above the flat sea, in units, so coasts read as an edge


def log(*a):
    print('[arc-3d]', *a, flush=True)


# ------------------------------------------------------------------ elevation
def zoom_for(res):
    """The coarsest zoom with at least 1.5 tile pixels per grid step at the equator."""
    z = 2
    while 256 * 2 ** z / 360.0 < 1.5 / res:
        z += 1
    return z


def merc(lon, lat, z):
    """Global Web Mercator pixel coordinates at zoom z."""
    n = 256 * 2 ** z
    x = (np.asarray(lon) + 180.0) / 360.0 * n
    r = np.radians(np.asarray(lat))
    y = (1 - np.log(np.tan(r) + 1 / np.cos(r)) / math.pi) / 2 * n
    return x, y


def tile(z, x, y):
    os.makedirs(TILES, exist_ok=True)
    path = os.path.join(TILES, '%d-%d-%d.png' % (z, x, y))
    if not os.path.exists(path):
        with urllib.request.urlopen('%s/%d/%d/%d.png' % (SOURCE, z, x, y), timeout=60) as r:
            data = r.read()
        with open(path, 'wb') as f:
            f.write(data)
    img = bpy.data.images.load(path)
    img.colorspace_settings.name = 'Non-Color'
    w, h = img.size
    px = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    bpy.data.images.remove(img)
    px = np.round(px.reshape(h, w, 4)[::-1, :, :3] * 255.0)  # Blender's rows run bottom-up
    return px[:, :, 0] * 256 + px[:, :, 1] + px[:, :, 2] / 256 - 32768


def mosaic(box, z):
    w, s, e, n = box
    x0, y0 = merc(w, n, z)
    x1, y1 = merc(e, s, z)
    tx = range(int(x0 // 256), int(x1 // 256) + 1)
    ty = range(int(y0 // 256), int(y1 // 256) + 1)
    rows = []
    for y in ty:
        rows.append(np.hstack([tile(z, x, y) for x in tx]))
    log('zoom %d, %d tiles' % (z, len(tx) * len(ty)))
    return np.vstack(rows), tx.start * 256, ty.start * 256


def sample(dem, ox, oy, z, lons, lats):
    """Bilinear elevation (metres) on a lon x lat grid."""
    X, Y = np.meshgrid(lons, lats)
    px, py = merc(X, Y, z)
    px, py = px - ox - 0.5, py - oy - 0.5
    i0 = np.clip(np.floor(px).astype(int), 0, dem.shape[1] - 2)
    j0 = np.clip(np.floor(py).astype(int), 0, dem.shape[0] - 2)
    fx, fy = np.clip(px - i0, 0, 1), np.clip(py - j0, 0, 1)
    a, b = dem[j0, i0], dem[j0, i0 + 1]
    c, d = dem[j0 + 1, i0], dem[j0 + 1, i0 + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def sea_mask(h):
    """Sea = ground at or below 0 m joined to real ocean (deeper than 100 m). Inland basins below
    sea level (Turpan, -154 m) stay land because no low path joins them to the ocean."""
    low = h <= 0
    sea = h < -100
    while True:
        grown = sea.copy()
        grown[1:] |= sea[:-1]
        grown[:-1] |= sea[1:]
        grown[:, 1:] |= sea[:, :-1]
        grown[:, :-1] |= sea[:, 1:]
        grown &= low
        if (grown == sea).all():
            return sea
        sea = grown


# ------------------------------------------------------------------ mesh
def grid_mesh(name, xs, ys, z):
    rows, cols = z.shape
    X, Y = np.meshgrid(xs, ys)
    co = np.stack([X.ravel(), Y.ravel(), z.ravel()], axis=1).astype(np.float32)
    i = np.arange(rows * cols).reshape(rows, cols)
    a, b, c, d = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(), i[1:, :-1].ravel()
    quads = np.stack([a, d, c, b], axis=1)  # counter-clockwise seen from above (rows run north to south)
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(co))
    me.vertices.foreach_set('co', co.ravel())
    me.loops.add(quads.size)
    me.loops.foreach_set('vertex_index', quads.ravel().astype(np.int32))
    me.polygons.add(len(quads))
    me.polygons.foreach_set('loop_start', np.arange(0, quads.size, 4, dtype=np.int32))
    me.polygons.foreach_set('loop_total', np.full(len(quads), 4, dtype=np.int32))
    me.update(calc_edges=True)
    me.validate()
    return me


def fresh_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene


def land_material():
    """Pale land, lowlands faintly warm and highlands faintly cool, the sea flat and quiet. The page
    rebuilds the same ramp from its CSS colours; this one is for the Blender preview."""
    m = bpy.data.materials.new('land')
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = 1.0
    geo = nt.nodes.new('ShaderNodeNewGeometry')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    rng = nt.nodes.new('ShaderNodeMapRange')
    rng.inputs['From Min'].default_value = 0.0
    rng.inputs['From Max'].default_value = 1.0
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    els = ramp.color_ramp.elements
    els[0].position, els[0].color = 0.0, (0.80, 0.84, 0.86, 1)  # sea
    els[1].position, els[1].color = 1.0, (0.93, 0.93, 0.95, 1)  # snow line
    for pos, col in ((0.003, (0.80, 0.84, 0.86, 1)), (0.005, (0.93, 0.91, 0.86, 1)),
                     (0.25, (0.90, 0.89, 0.84, 1)), (0.6, (0.86, 0.87, 0.86, 1))):
        el = els.new(pos)
        el.color = col
    nt.links.new(geo.outputs['Position'], sep.inputs[0])
    nt.links.new(sep.outputs['Z'], rng.inputs['Value'])
    nt.links.new(rng.outputs['Result'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], bsdf.inputs['Base Color'])
    return m


def preview(ob, meta, path):
    scene = bpy.context.scene
    ob.data.materials.append(land_material())
    w, h = meta['size']
    cam = bpy.data.cameras.new('cam')
    cam.type = 'ORTHO'
    cam.ortho_scale = w * 1.02
    co = bpy.data.objects.new('cam', cam)
    co.location = (0, -h * 0.9, h * 1.1)
    co.rotation_euler = (math.radians(40), 0, 0)
    scene.collection.objects.link(co)
    scene.camera = co
    sun = bpy.data.lights.new('sun', 'SUN')
    sun.energy = 3.0
    sun.angle = math.radians(8)
    so = bpy.data.objects.new('sun', sun)
    so.rotation_euler = (math.radians(50), 0, math.radians(-135 + 180))
    scene.collection.objects.link(so)
    scene.world = bpy.data.worlds.new('sky')
    scene.world.use_nodes = True
    scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.6
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 24
    scene.cycles.device = 'CPU'
    scene.render.resolution_x, scene.render.resolution_y = 1400, 800
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


def export_glb(ob, path):
    for other in bpy.context.scene.objects:
        other.select_set(other is ob)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.export_scene.gltf(
        filepath=path, export_format='GLB', use_selection=True, export_yup=True, export_apply=False,
        export_normals=False, export_texcoords=False, export_materials='NONE', export_cameras=False,
        export_lights=False, export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=7, export_draco_position_quantization=14)


# ------------------------------------------------------------------ build
def build(mid, spec, want_preview):
    t0 = time.time()
    w, s, e, n = spec['box']
    res, exag = spec['res'], spec['exag']
    lon0, lat0 = (w + e) / 2.0, (s + n) / 2.0
    kx = math.cos(math.radians(lat0))
    z = zoom_for(res)
    pad = [w - 0.5, s - 0.5, e + 0.5, n + 0.5]
    dem, ox, oy = mosaic(pad, z)

    cols, rows = round((e - w) / res) + 1, round((n - s) / res) + 1
    lons, lats = np.linspace(w, e, cols), np.linspace(n, s, rows)  # row 0 = north
    m = sample(dem, ox, oy, z, lons, lats)
    sea = sea_mask(m)
    scale = exag / DEG
    height = np.where(sea, 0.0, SHORE + np.maximum(m, 0) * scale).astype(np.float32)

    scene = fresh_scene()
    me = grid_mesh(mid, (lons - lon0) * kx, lats - lat0, height)
    ob = bpy.data.objects.new(mid, me)
    scene.collection.objects.link(ob)
    mod = ob.modifiers.new('decimate', 'DECIMATE')
    mod.decimate_type = 'COLLAPSE'
    mod.ratio = min(1.0, spec['tris'] / (2.0 * (rows - 1) * (cols - 1)))
    mod.use_collapse_triangulate = True
    done = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    co = np.empty(len(done.vertices) * 3, dtype=np.float32)
    done.vertices.foreach_get('co', co)
    co = co.reshape(-1, 3)
    co[:, 2] = np.where(co[:, 2] < SHORE * 0.5, 0.0, co[:, 2])  # the collapse leaves some sea just off 0
    done.vertices.foreach_set('co', co.ravel())
    done.update()
    low = bpy.data.objects.new(mid, done)
    scene.collection.objects.link(low)
    bpy.data.objects.remove(ob)

    os.makedirs(OUT, exist_ok=True)
    glb = os.path.join(OUT, mid + '.glb')
    export_glb(low, glb)

    # the coarse field for draping, sampled from the same metres
    fr = spec.get('field', 0.2)
    fc, frr = round((e - w) / fr) + 1, round((n - s) / fr) + 1
    flons, flats = np.linspace(w, e, fc), np.linspace(n, s, frr)
    fm = sample(dem, ox, oy, z, flons, flats)
    # a field cell takes the highest of the fine grid round it, so a draped line never sinks into a ridge
    fine = np.where(sea, -1, np.maximum(m, 0))
    step = max(1, round(fr / res))
    fi = np.clip(np.round((flats[:, None] - n) / -res).astype(int), 0, rows - 1)
    fj = np.clip(np.round((flons[None, :] - w) / res).astype(int), 0, cols - 1)
    best = np.full((frr, fc), -1.0)
    for dy in range(-step // 2, step // 2 + 1):
        for dx in range(-step // 2, step // 2 + 1):
            best = np.maximum(best, fine[np.clip(fi + dy, 0, rows - 1), np.clip(fj + dx, 0, cols - 1)])
    field = np.where(sea_mask(fm) & (best <= 0), -1, best).astype('<i2')
    field.tofile(os.path.join(OUT, mid + '.bin'))

    size = [float((e - w) * kx), float(n - s)]
    meta = {
        'id': mid,
        'title': spec.get('title', mid),
        'box': [w, s, e, n],
        'lon0': lon0, 'lat0': lat0, 'kx': kx,
        'exag': exag, 'metresPerUnit': DEG, 'shore': SHORE,
        'size': size,
        'maxMetres': float(np.max(m)),
        'field': {'file': mid + '.bin', 'cols': fc, 'rows': frr, 'step': fr},
        'triangles': len(done.polygons),
        'source': 'AWS Terrain Tiles (Terrarium): SRTM, GMTED2010, ETOPO1; public domain',
        # the land's own names (ranges, peaks, deserts, rivers, seas), shown beside the story's places
        'landmarks': spec.get('landmarks', []),
    }
    json.dump(meta, open(os.path.join(OUT, mid + '.json'), 'w'), indent=1)
    log('%s: %dx%d grid, %d triangles, glb %.0f kB, field %dx%d %.0f kB, %.0f s' % (
        mid, cols, rows, len(done.polygons), os.path.getsize(glb) / 1000, fc, frr,
        field.nbytes / 1000, time.time() - t0))

    if want_preview:
        os.makedirs(CACHE, exist_ok=True)
        path = os.path.join(CACHE, mid + '-preview.png')
        preview(low, meta, path)
        log('preview', path)


def main():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    ids = [a for a in argv if not a.startswith('--')] or list(MAPS)
    for mid in ids:
        if mid not in MAPS:
            raise SystemExit('no map %r in maps.json' % mid)
        build(mid, MAPS[mid], '--preview' in argv)


main()
