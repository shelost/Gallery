"""
The ground under every map of /caliphate (src/lib/caliphate), built in Blender from real elevation.

    node scripts/caliphate-ground.js [plate ...]
    /Applications/Blender.app/Contents/MacOS/Blender -b --python scripts/blender/caliphate.py -- \
        [plate ...] [--no-light] [--no-mesh] [--no-slabs] [--samples 64]

Step one (node) leaves each plate's elevation and land cover in node_modules/.cache/caliphate/. This
script turns a plate (src/lib/caliphate/plates.js) into the two files the page loads from
static/blog/caliphate/ground/:

  <name>.webp  THE RELIEF LIGHT. The full-resolution terrain as a displaced mesh, lit by a low sun
               from the north-west and a soft sky, rendered in Cycles through an orthographic camera
               looking straight down. This is the shaded-relief method cartographers moved to Blender
               for (Daniel Huffman, "Creating Shaded Relief in Blender", 2017): unlike a hillshade
               formula it has cast shadows, sky occlusion in the valleys and bounce light. The render
               is normalized so flat ground is 0.5, and the sea is filled in from bathymetry: lighter
               on the shelves, darker in the deep, under whatever shadow the coast throws on it.
  <name>.glb   THE TERRAIN. The same elevation on a coarser grid, decimated (edge collapse) down to
               the plate's triangle budget so ridges keep their triangles and plains and sea give
               theirs up, Draco-compressed. x = longitude, y = latitude (degrees), z = height where
               1 is 5000 m on the curve h = (m / 5000) ^ 0.85; land sits SHORE above a flat sea.
               No normals, UVs or materials: the page lights it with the relief light.

It also builds the essay's standing slabs (src/lib/caliphate/leaning.js, dumped by
scripts/caliphate-slabs.js): one nation cut out of the terrain along its border and given sides
and a flat base, static/blog/caliphate/ground/slab-<id>.glb, with UVs across its own box.

SOURCES
- Elevation: AWS Terrain Tiles, Terrarium encoding (SRTM, GMTED2010, ETOPO1, GEBCO), public.
- Coast: Natural Earth 1:50m land and lakes, public domain, the same polygons the page paints.
READING
- The sun stands in the north-west, 45 degrees up, the cartographic convention (light from the
  upper left keeps hills from reading as hollows).
- Relief at these scales is invisible at true height. Each tier is lit at its own vertical
  exaggeration (EXAG), chosen by eye so the great ranges throw shadows without burying the plains.
"""
import sys
import os
import json
import math
import time
import numpy as np
import bpy
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
CACHE = os.path.join(ROOT, 'node_modules/.cache/caliphate')
OUT = os.path.join(ROOT, 'static/blog/caliphate/ground')
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
SAMPLES = int(argv[argv.index('--samples') + 1]) if '--samples' in argv else 64
LIGHT = '--no-light' not in argv
MESH = '--no-mesh' not in argv
SLABS = '--no-slabs' not in argv
NAMES = [a for i, a in enumerate(argv) if not a.startswith('--') and (i == 0 or argv[i - 1] != '--samples')]

MANIFEST = json.load(open(os.path.join(CACHE, 'plates.json')))
SHORE = MANIFEST['shore']
os.makedirs(OUT, exist_ok=True)

# Per tier: the vertical exaggeration the light is rendered at, the longest side of the mesh the
# light is rendered from and of the grid the terrain is decimated from, and the width in degrees
# of a typical window onto the plate (the page raises 5000 m to RISE of a window's shorter side,
# so this is the shape the decimator should protect).
TIERS = {
    'base': {'exag': 20.0, 'lit': 3000, 'grid': 1200, 'window': 50.0},
    'mid': {'exag': 12.0, 'lit': 3000, 'grid': 1150, 'window': 20.0},
    'fine': {'exag': 7.0, 'lit': 3000, 'grid': 1050, 'window': 6.0},
}
RISE = 0.036
SUN_AZIMUTH, SUN_ELEVATION, SUN_SOFTNESS, SUN_STRENGTH, SKY_STRENGTH = 315.0, 45.0, 14.0, 0.38, 0.05
# The light as stored: flat ground at 0.5, and how hard slopes pull away from it.
GAIN_SHADE, GAIN_LIT = 1.15, 1.9
SEA_SHELF, SEA_DEEP, SEA_FLOOR = 0.60, 0.41, 5500.0


def log(*a):
    print('[caliphate]', *a, flush=True)


def load(plate):
    w, h = plate['w'], plate['h']
    dem = np.fromfile(os.path.join(CACHE, plate['name'] + '.dem'), dtype='<i2').reshape(h, w).astype(np.float32)
    mask = np.fromfile(os.path.join(CACHE, plate['name'] + '.mask'), dtype=np.uint8).reshape(h, w).astype(np.float32) / 255
    return dem, mask


def soften(a, passes=1):
    """A [1, 2, 1] blur each way, edges held."""
    for _ in range(passes):
        p = np.pad(a, 1, mode='edge')
        a = (p[:-2, 1:-1] + 2 * p[1:-1, 1:-1] + p[2:, 1:-1]) / 4
        p = np.pad(a, 1, mode='edge')
        a = (p[1:-1, :-2] + 2 * p[1:-1, 1:-1] + p[1:-1, 2:]) / 4
    return a


def fill_voids(depth, known, levels=8):
    """Push-pull: cells without a sounding take the mean of the nearest ones, out to 2^levels cells.
    The tiles have blocks of flat zero in deep water; a lake far inland stays as it was."""
    stack = [(depth * known, known.astype(np.float32))]
    for _ in range(levels):
        v, k = stack[-1]
        h, w = v.shape
        if min(h, w) < 4:
            break
        v = np.pad(v, ((0, h % 2), (0, w % 2)))
        k = np.pad(k, ((0, h % 2), (0, w % 2)))
        stack.append((v.reshape(v.shape[0] // 2, 2, v.shape[1] // 2, 2).sum(axis=(1, 3)),
                      k.reshape(k.shape[0] // 2, 2, k.shape[1] // 2, 2).sum(axis=(1, 3))))
    v, k = stack[-1]
    fill = np.where(k > 0, v / np.maximum(k, 1e-6), np.nan)
    for v, k in reversed(stack[:-1]):
        up = np.repeat(np.repeat(fill, 2, axis=0), 2, axis=1)[:v.shape[0], :v.shape[1]]
        fill = np.where(k > 0, v / np.maximum(k, 1e-6), up)
    return np.where(np.isnan(fill), depth, fill)


def block_mean(a, step):
    if step <= 1:
        return a
    h, w = a.shape
    hb, wb = h // step, w // step
    return a[:hb * step, :wb * step].reshape(hb, step, wb, step).mean(axis=(1, 3))


def resample(a, rows, cols):
    """Bilinear samples of a cell-centred grid at rows x cols points that span it edge to edge."""
    h, w = a.shape
    y = np.clip(np.linspace(0, h, rows) - 0.5, 0, h - 1)
    x = np.clip(np.linspace(0, w, cols) - 0.5, 0, w - 1)
    j0 = np.minimum(np.floor(y).astype(np.int64), h - 2)
    i0 = np.minimum(np.floor(x).astype(np.int64), w - 2)
    fy = (y - j0)[:, None].astype(np.float32)
    fx = (x - i0)[None, :].astype(np.float32)
    top = a[j0][:, i0] * (1 - fx) + a[j0][:, i0 + 1] * fx
    bottom = a[j0 + 1][:, i0] * (1 - fx) + a[j0 + 1][:, i0 + 1] * fx
    return top * (1 - fy) + bottom * fy


def grid_mesh(name, xs, ys, z):
    """A quad grid: vertex (row, col) at (xs[col], ys[row], z[row, col]), facing +z when ys falls."""
    rows, cols = z.shape
    co = np.empty((rows, cols, 3), dtype=np.float32)
    co[..., 0] = np.asarray(xs, dtype=np.float32)[None, :]
    co[..., 1] = np.asarray(ys, dtype=np.float32)[:, None]
    co[..., 2] = z
    idx = np.arange(rows * cols, dtype=np.int32).reshape(rows, cols)
    quads = np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], axis=-1).reshape(-1)
    n = (rows - 1) * (cols - 1)
    me = bpy.data.meshes.new(name)
    me.vertices.add(rows * cols)
    me.vertices.foreach_set('co', co.reshape(-1))
    me.loops.add(n * 4)
    me.loops.foreach_set('vertex_index', quads)
    me.polygons.add(n)
    me.polygons.foreach_set('loop_start', np.arange(n, dtype=np.int32) * 4)
    try:
        me.polygons.foreach_set('loop_total', np.full(n, 4, dtype=np.int32))
    except Exception:
        pass
    me.polygons.foreach_set('use_smooth', np.ones(n, dtype=bool))
    me.update()
    return me


def fresh_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene


def use_gpu(scene):
    scene.render.engine = 'CYCLES'
    try:
        prefs = bpy.context.preferences.addons['cycles'].preferences
        prefs.compute_device_type = 'METAL'
        prefs.get_devices()
        for device in prefs.devices:
            device.use = True
        scene.cycles.device = 'GPU'
    except Exception as error:
        log('no GPU, rendering on the CPU:', error)


# ------------------------------------------------------------------ the relief light
def render_light(plate, dem, mask):
    t0 = time.time()
    tier = TIERS[plate['tier']]
    w, h = plate['w'], plate['h']
    scene = fresh_scene()
    use_gpu(scene)

    # Land only: the sea is a flat floor at zero, so the coast throws its shadow on the water.
    metres_per_px = 111320.0 / plate['res']
    land = np.maximum(dem, 0) * mask
    step = max(1, math.ceil(max(w, h) / tier['lit']))
    lit = soften(block_mean(land, step)) if step > 1 else soften(land)
    rows, cols = lit.shape
    z = lit / metres_per_px * tier['exag']
    me = grid_mesh('lit', np.linspace(0, w, cols), np.linspace(h, 0, rows), z)
    ob = bpy.data.objects.new('lit', me)
    scene.collection.objects.link(ob)
    mat = bpy.data.materials.new('chalk')
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (0.8, 0.8, 0.8, 1)
    bsdf.inputs['Roughness'].default_value = 1.0
    for name in ('Specular IOR Level', 'Specular'):
        if name in bsdf.inputs:
            bsdf.inputs[name].default_value = 0.0
    me.materials.append(mat)

    sun = bpy.data.lights.new('sun', 'SUN')
    sun.energy = SUN_STRENGTH
    sun.angle = math.radians(SUN_SOFTNESS)
    so = bpy.data.objects.new('sun', sun)
    az, el = math.radians(SUN_AZIMUTH), math.radians(SUN_ELEVATION)
    toward = Vector((math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)))  # to the sun
    so.rotation_euler = (-toward).to_track_quat('-Z', 'Y').to_euler()
    scene.collection.objects.link(so)

    world = bpy.data.worlds.new('sky')
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Color'].default_value = (1, 1, 1, 1)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = SKY_STRENGTH
    scene.world = world

    cd = bpy.data.cameras.new('above')
    cd.type = 'ORTHO'
    cd.ortho_scale = max(w, h)
    top = float(z.max()) + 50
    cd.clip_start, cd.clip_end = 1, top + 100
    cam = bpy.data.objects.new('above', cd)
    cam.location = (w / 2, h / 2, top)
    scene.collection.objects.link(cam)
    scene.camera = cam

    scene.render.resolution_x, scene.render.resolution_y = w, h
    scene.render.resolution_percentage = 100
    scene.cycles.samples = SAMPLES
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 3
    scene.cycles.diffuse_bounces = 2
    scene.view_settings.view_transform = 'Standard'
    scene.view_settings.look = 'None'
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'BW'
    scene.render.image_settings.color_depth = '16'
    raw = os.path.join(CACHE, plate['name'] + '.light.png')
    scene.render.filepath = raw
    bpy.ops.render.render(write_still=True)

    img = bpy.data.images.load(raw)
    img.colorspace_settings.name = 'Non-Color'
    buf = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(buf)
    shot = buf.reshape(h, w, 4)[::-1, :, 0]

    open_water = shot[mask < 0.02]
    flat = float(np.median(open_water)) if open_water.size > 1000 else float(np.median(shot))
    ratio = shot / max(flat, 1e-4)
    on_land = np.where(ratio < 1, 0.5 + (ratio - 1) * 0.5 * GAIN_SHADE, 0.5 + (ratio - 1) * 0.5 * GAIN_LIT)
    sounded = fill_voids(np.maximum(-dem, 0), (dem < -2) & (mask < 0.5))
    depth = np.clip(soften(np.where(dem < -2, -dem, sounded)) / SEA_FLOOR, 0, 1)
    at_sea = (SEA_SHELF - (SEA_SHELF - SEA_DEEP) * np.sqrt(depth)) * np.clip(ratio, 0.55, 1.0) ** 0.7
    light = np.clip(mask * on_land + (1 - mask) * at_sea, 0.03, 0.97)

    out = bpy.data.images.new(plate['name'] + '-light', w, h, alpha=False)
    rgba = np.ones((h, w, 4), dtype=np.float32)
    rgba[..., :3] = light[..., None]
    out.pixels.foreach_set(rgba[::-1].reshape(-1))
    out.file_format = 'WEBP'
    path = os.path.join(OUT, plate['name'] + '.webp')
    out.filepath_raw = path
    out.save(filepath=path, quality=84)
    log('%s light %dx%d from a %dx%d mesh, flat %.3f, %.0f s' % (plate['name'], w, h, cols, rows, flat, time.time() - t0))


# ------------------------------------------------------------------ the terrain
def heights(dem, mask, rows, cols, longest):
    """Plate heights on a rows x cols grid: 0 at sea, SHORE + the height curve on land."""
    step = max(1, max(dem.shape) // (longest * 2))
    metres = resample(block_mean(np.maximum(dem, 0), step), rows, cols)
    cover = resample(block_mean(mask, step), rows, cols)
    return np.where(cover > 0.5, SHORE + np.power(metres / 5000.0, 0.85), 0.0).astype(np.float32)


def export_glb(ob, path, uvs=False, normals=False):
    for other in bpy.context.scene.objects:
        other.select_set(other is ob)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.export_scene.gltf(
        filepath=path, export_format='GLB', use_selection=True, export_yup=False, export_apply=False,
        export_normals=normals, export_texcoords=uvs, export_materials='NONE', export_cameras=False,
        export_lights=False, export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=7, export_draco_position_quantization=16,
        export_draco_texcoord_quantization=14)


def build_terrain(plate, dem, mask):
    t0 = time.time()
    tier = TIERS[plate['tier']]
    scene = fresh_scene()
    w, h = plate['w'], plate['h']
    k = tier['grid'] / max(w, h)
    cols, rows = max(2, round(w * k)), max(2, round(h * k))
    z = heights(dem, mask, rows, cols, tier['grid'])
    shape = RISE * tier['window']  # degrees one height unit stands in a typical window
    me = grid_mesh(plate['name'], np.linspace(plate['lon0'], plate['lon1'], cols),
                   np.linspace(plate['lat1'], plate['lat0'], rows), z * shape)
    ob = bpy.data.objects.new(plate['name'], me)
    scene.collection.objects.link(ob)
    mod = ob.modifiers.new('decimate', 'DECIMATE')
    mod.decimate_type = 'COLLAPSE'
    mod.ratio = min(1.0, plate['tris'] / (2.0 * (rows - 1) * (cols - 1)))
    mod.use_collapse_triangulate = True
    done = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    co = np.empty(len(done.vertices) * 3, dtype=np.float32)
    done.vertices.foreach_get('co', co)
    co = co.reshape(-1, 3)
    co[:, 2] = np.maximum(co[:, 2] / shape, 0)
    co[co[:, 2] < SHORE * 0.2, 2] = 0  # a vertex the collapse left just off the sea goes back on it
    done.vertices.foreach_set('co', co.reshape(-1))
    done.update()
    low = bpy.data.objects.new(plate['name'], done)
    scene.collection.objects.link(low)
    bpy.data.objects.remove(ob)
    path = os.path.join(OUT, plate['name'] + '.glb')
    export_glb(low, path)
    log('%s terrain %d triangles from %dx%d, %.0f kB, %.0f s' % (
        plate['name'], len(done.polygons), cols, rows, os.path.getsize(path) / 1000, time.time() - t0))


# ------------------------------------------------------------------ the standing slabs
SLAB_SIZE, SLAB_GRID, SLAB_THICK, SLAB_TRIS = 1.2, 520, 0.05, 44000


def inside(rings, xs, ys):
    """Which grid points fall in an odd number of the rings (each ring even-odd by itself)."""
    count = np.zeros((len(ys), len(xs)), dtype=np.int32)
    for ring in rings:
        r = np.asarray(ring, dtype=np.float64)
        x0, y0 = r[:, 0], r[:, 1]
        x1, y1 = np.roll(x0, -1), np.roll(y0, -1)
        for j, y in enumerate(ys):
            cross = (y0 > y) != (y1 > y)
            if not cross.any():
                continue
            at = x0[cross] + (y - y0[cross]) * (x1[cross] - x0[cross]) / (y1[cross] - y0[cross])
            count[j] += (xs[:, None] < at[None, :]).sum(axis=1) % 2
    return count % 2 == 1


def plate_for(box):
    def holds(p):
        return box['lon0'] >= p['lon0'] and box['lon1'] <= p['lon1'] and box['lat0'] >= p['lat0'] and box['lat1'] <= p['lat1']

    def shared(p):
        return (max(0.0, min(box['lon1'], p['lon1']) - max(box['lon0'], p['lon0'])) *
                max(0.0, min(box['lat1'], p['lat1']) - max(box['lat0'], p['lat0'])))

    for p in MANIFEST['plates']:
        if holds(p):
            return p
    return max((p for p in MANIFEST['plates'] if p['tier'] == 'base'), key=shared)


def sample_plate(plate, field, lons, lats):
    """Bilinear samples of a plate grid at lon x lat points, after averaging it down to their spacing."""
    spacing = min(abs(lons[1] - lons[0]), abs(lats[1] - lats[0])) * plate['res']
    step = max(1, int(spacing))
    a = block_mean(field, step)
    h, w = a.shape
    x = np.clip((lons - plate['lon0']) * plate['res'] / step - 0.5, 0, w - 1.001)
    y = np.clip((plate['lat1'] - lats) * plate['res'] / step - 0.5, 0, h - 1.001)
    i0, j0 = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64)
    fx, fy = (x - i0)[None, :].astype(np.float32), (y - j0)[:, None].astype(np.float32)
    top = a[j0][:, i0] * (1 - fx) + a[j0][:, i0 + 1] * fx
    bottom = a[j0 + 1][:, i0] * (1 - fx) + a[j0 + 1][:, i0 + 1] * fx
    return top * (1 - fy) + bottom * fy


def build_slab(slab, plate, dem, mask):
    """One nation cut out of the terrain: its relief on top, straight sides, a flat base. Exported
    at the size the page stands it up at (longest side SLAB_SIZE, centred, +z out of the face, north
    up), with UVs across its box."""
    t0 = time.time()
    scene = fresh_scene()
    box = slab['box']
    mid = math.radians((box['lat0'] + box['lat1']) / 2)
    x_deg = max(0.4, (box['lon1'] - box['lon0']) * math.cos(mid))
    y_deg = max(0.4, box['lat1'] - box['lat0'])
    fit = SLAB_SIZE / max(x_deg, y_deg)
    width, height = x_deg * fit, y_deg * fit
    k = SLAB_GRID / max(width, height)
    cols, rows = max(8, round(width * k)), max(8, round(height * k))
    lons = np.linspace(box['lon0'], box['lon1'], cols)
    lats = np.linspace(box['lat0'], box['lat1'], rows)  # row 0 at the south
    metres = sample_plate(plate, np.maximum(dem, 0), lons, lats)
    cover = sample_plate(plate, mask, lons, lats)
    z = np.where(cover > 0.5, SHORE + np.power(metres / 5000.0, 0.85), 0.0) * (RISE * min(width, height))

    centre_lons, centre_lats = (lons[:-1] + lons[1:]) / 2, (lats[:-1] + lats[1:]) / 2
    filled = inside(slab['rings'], centre_lons, centre_lats)
    if not filled.any():
        log(slab['id'], 'slab is empty, skipped')
        return
    n = rows * cols
    idx = np.arange(n).reshape(rows, cols)
    a, b, c, d = idx[:-1, :-1], idx[:-1, 1:], idx[1:, 1:], idx[1:, :-1]  # counter-clockwise from above
    top = np.stack([a, b, c, d], axis=-1)[filled]
    walls = []
    pad = np.pad(filled, 1)
    for (p, q), (dr, dc) in (((a, b), (-1, 0)), ((b, c), (0, 1)), ((c, d), (1, 0)), ((d, a), (0, -1))):
        open_edge = filled & ~pad[1 + dr:1 + dr + filled.shape[0], 1 + dc:1 + dc + filled.shape[1]]
        walls.append(np.stack([p, p + n, q + n, q], axis=-1)[open_edge])
    quads = np.concatenate([top, (top + n)[:, ::-1]] + walls).astype(np.int32)

    xs, ys = (np.linspace(0, 1, cols) - 0.5) * width, (np.linspace(0, 1, rows) - 0.5) * height
    co = np.empty((2, rows, cols, 3), dtype=np.float32)
    co[..., 0] = xs[None, None, :]
    co[..., 1] = ys[None, :, None]
    co[0, ..., 2] = z
    co[1, ..., 2] = -SLAB_THICK
    uv = np.empty((2, rows, cols, 2), dtype=np.float32)
    uv[..., 0] = np.linspace(0, 1, cols)[None, None, :]
    uv[..., 1] = np.linspace(0, 1, rows)[None, :, None]
    used, quads = np.unique(quads, return_inverse=True)
    quads = quads.reshape(-1).astype(np.int32)
    co, uv = co.reshape(-1, 3)[used], uv.reshape(-1, 2)[used]

    me = bpy.data.meshes.new(slab['id'])
    me.vertices.add(len(co))
    me.vertices.foreach_set('co', co.reshape(-1))
    me.loops.add(len(quads))
    me.loops.foreach_set('vertex_index', quads)
    me.polygons.add(len(quads) // 4)
    me.polygons.foreach_set('loop_start', np.arange(len(quads) // 4, dtype=np.int32) * 4)
    try:
        me.polygons.foreach_set('loop_total', np.full(len(quads) // 4, 4, dtype=np.int32))
    except Exception:
        pass
    me.polygons.foreach_set('use_smooth', np.ones(len(quads) // 4, dtype=bool))
    me.uv_layers.new(name='UVMap').data.foreach_set('uv', uv[quads].reshape(-1))
    me.update()
    ob = bpy.data.objects.new(slab['id'], me)
    scene.collection.objects.link(ob)
    mod = ob.modifiers.new('decimate', 'DECIMATE')
    mod.decimate_type = 'COLLAPSE'
    mod.ratio = min(1.0, SLAB_TRIS / (2.0 * len(me.polygons)))
    mod.use_collapse_triangulate = True
    done = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    done.polygons.foreach_set('use_smooth', np.ones(len(done.polygons), dtype=bool))
    done.set_sharp_from_angle(angle=math.radians(50))
    low = bpy.data.objects.new(slab['id'], done)
    scene.collection.objects.link(low)
    bpy.data.objects.remove(ob)
    path = os.path.join(OUT, 'slab-' + slab['id'] + '.glb')
    export_glb(low, path, uvs=True, normals=True)
    log('%s slab %d triangles from %dx%d on %s, %.0f kB, %.0f s' % (
        slab['id'], len(done.polygons), cols, rows, plate['name'], os.path.getsize(path) / 1000, time.time() - t0))


# ------------------------------------------------------------------ build
wanted = [p for p in MANIFEST['plates'] if not NAMES or p['name'] in NAMES]  # `slabs` alone builds only the slabs
for plate in wanted:
    dem, mask = load(plate)
    if LIGHT:
        render_light(plate, dem, mask)
    if MESH:
        build_terrain(plate, dem, mask)
slabs_file = os.path.join(CACHE, 'slabs.json')
if SLABS and os.path.exists(slabs_file):
    todo = {}
    for slab in json.load(open(slabs_file)):
        if not NAMES or slab['id'] in NAMES or 'slabs' in NAMES:
            todo.setdefault(plate_for(slab['box'])['name'], []).append(slab)
    for plate in MANIFEST['plates']:
        if plate['name'] in todo:
            dem, mask = load(plate)
            for slab in todo[plate['name']]:
                build_slab(slab, plate, dem, mask)
log('done')
