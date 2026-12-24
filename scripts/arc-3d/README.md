# arc-3d: 3D terrain for the /arc story maps

Builds `static/arc/3d/<id>.glb` (terrain), `<id>.bin` (coarse height field for draping) and
`<id>.json` (box, projection, exaggeration, landmark labels), read by `src/lib/arc/Map3D.svelte`.

```sh
# every map in maps.json
/Applications/Blender.app/Contents/MacOS/Blender -b --python scripts/arc-3d/build.py
# one map, plus a Cycles preview render in node_modules/.cache/arc-3d/<id>-preview.png
/Applications/Blender.app/Contents/MacOS/Blender -b --python scripts/arc-3d/build.py -- journey-west --preview
```

Needs only Blender (tested with 5.3; uses its bundled numpy) and the network on the first run.
Tiles are cached in `node_modules/.cache/arc-3d/terrarium/`.

## Adding a geo map

Add an entry to `maps.json`; the id becomes the file name and the `id` prop of `Map3D`:

| key         | meaning                                                                    |
| ----------- | -------------------------------------------------------------------------- |
| `box`       | `[west, south, east, north]` in degrees (match the world's `geo.box`)      |
| `res`       | grid step in degrees before decimation (0.06 = about 6.7 km)               |
| `exag`      | vertical exaggeration; shown on the page as "Height exaggerated ×N"        |
| `tris`      | triangle budget after edge-collapse decimation                             |
| `field`     | step of the draping height field in degrees                                |
| `landmarks` | the land's own names: `range`, `peak`, `region`, `river`, `lake`, `sea`    |

`journey-west`: box [62, 21, 125, 46] (fits `worlds/chinese.ts`), 1051×418 grid, 340k triangles,
exaggeration ×15, glb 416 kB (Draco) + field 80 kB + json 5 kB. Budget is 1.5 MB per map.

## Projection

One unit = one degree of latitude (111.32 km). `x = (lon - lon0)·cos(lat0)`, `z = -(lat - lat0)`
(three.js, y up), with lon0/lat0 the box centre: equirectangular, true at the middle latitude.
Height `y = 0` at sea, `shore + metres / 111320 · exag` on land. Sea is ground at or below 0 m
joined to water deeper than 100 m, so inland depressions (Turpan, -154 m) stay land.

## Source and licence

AWS Terrain Tiles (Mapzen/Tilezen "joerd"), Terrarium encoding, zoom 6:
https://registry.opendata.aws/terrain-tiles/ . Over this region the tiles are made from SRTM
(NASA/USGS), GMTED2010 (USGS/NGA) and ETOPO1 (NOAA), all US-government works in the public
domain. The attribution the tile project asks for
(https://github.com/tilezen/joerd/blob/master/docs/attribution.md) is shown under the map:
"Terrain: SRTM, GMTED2010, ETOPO1 (public domain)". A map elsewhere may draw on other inputs
(EU-DEM, Canada CDEM, NZ LINZ, etc.) with their own attribution: check that page.

## Invented maps (not built yet)

A drawn map (Middle-earth on the 100 × 62 board) has no elevation to download. It would need a
height field painted from the world data: ranges (`features.ranges`) as ridges (a Gaussian
profile along the spine, height by rank, `hills` lower), biomes as base levels (mountain high,
marsh and ocean at 0, forest/steppe gently rolling with noise), coasts from `shapes` with
`water`, rivers carved as shallow valleys and lakes flattened. That field (a 16-bit PNG or
.npy) would replace `mosaic()`/`sample()` in build.py; the meshing, decimation, export and
viewer stay the same, with the box in board units instead of degrees and `kx = 1`.
