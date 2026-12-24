Builds static/arc/base/ (used by src/lib/arc/basemap.ts). Needs numpy, pillow, scipy, and pyshp for biome.py.

Inputs (download into one folder, DL):
- DL/sr/SR_50M.tif — https://naciscdn.org/naturalearth/50m/raster/SR_50M.zip (public domain)
- DL/rivers/r50.geojson — ne_50m_rivers_lake_centerlines.geojson from nvkelso/natural-earth-vector (public domain)
- kontur_population_20261201_r6.gpkg — https://data.humdata.org/dataset/kontur-population-dataset-3km (CC BY 4.0)
- Ecoregions2017.shp — https://storage.googleapis.com/teow2016/Ecoregions2017.zip, RESOLVE Ecoregions 2017,
  Dinerstein et al. 2017 (CC BY 4.0, per https://ecoregions.appspot.com/). Read with encoding latin-1.

    python relief.py DL static/arc/base regions.json
    python rivers.py DL static/arc/base 0.03 5
    python pop.py path/to/kontur_r6.gpkg static/arc/base regions.json
    python biome.py path/to/Ecoregions2017.shp static/arc/base regions.json

`ppd` is relief and population pixels per degree; `bppd` the biome grid's (lossless WebP,
one biome number × 16 per pixel; see the top of biome.py for the classes).
Keep regions.json in step with BASE_GRIDS in basemap.ts.

Heights (contours and tints), from AWS Terrain Tiles (ETOPO1, GMTED2010, SRTM; public domain,
https://registry.opendata.aws/terrain-tiles/). Tiles are cached in node_modules/.cache/arc-3d/terrarium/,
shared with scripts/arc-3d. `hppd` is the height grid's pixels per degree, `hz` the tile zoom it reads:

    python height.py static/arc/base regions.json
