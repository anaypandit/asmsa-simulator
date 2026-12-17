"""Build a lower-resolution context mesh and land-cover classes for Hot Springs."""
from argparse import ArgumentParser
from base64 import b64encode
from importlib import import_module
from pathlib import Path
from textwrap import wrap
from zlib import compress

import numpy as np
import rasterio
from pyproj import Transformer
from rasterio.merge import merge
from scipy import ndimage as ndi

terrain = import_module("prepare-terrain")
W, D = terrain.VALLEY_WIDTH, terrain.VALLEY_DEPTH


def surface(files):
    tiles = [rasterio.open(p) for p in files]
    try:
        if any(t.crs.to_epsg() not in (6344, None) or t.res != (.5, .5) for t in tiles):
            raise ValueError("Expected half-metre 3DEP tiles in UTM 15N")
        dem, affine = merge(tiles, nodata=-9999)
    finally:
        for t in tiles:
            t.close()
    return dem[0], affine


def sample_grid(dem, affine, u, v):
    east, north = terrain.positions(u, v)
    x, y = (~affine) * (east, north)
    result = ndi.map_coordinates(dem, [y-.5, x-.5], order=1, mode="constant", cval=-9999)
    if not np.isfinite(result).all() or result.min() < 80 or result.max() > 500:
        raise ValueError("Incomplete terrain data")
    return result - terrain.LEVEL


def spectra(files, x, z):
    east, north = terrain.positions(x, z)
    bands = np.zeros((4, *east.shape), "float32")
    for file in files:
        with rasterio.open(file) as src:
            if src.count != 4:
                raise ValueError('Expected a four-band USDA NAIP raster')
            xy = Transformer.from_crs(6344, src.crs, always_xy=True)
            u, v = (~src.transform) * xy.transform(east, north)
            valid = (v >= .5) & (u >= .5) & (v < src.height-.5) & (u < src.width-.5)
            coords = [v[valid]-.5, u[valid]-.5]
            for i in range(4):
                bands[i, valid] = ndi.map_coordinates(src.read(i+1), coords, order=1)
    if not (bands.sum(axis=0) > 0).all():
        raise ValueError('Missing land cover samples')
    return bands


def classes(bands):
    # Reduce a four-band aerial survey to discrete land-cover tints. NDVI
    # separates plant beds from parking areas, including under many shadows.
    r, g, b, nir = bands
    ndvi = (nir-r) / np.maximum(1, nir+r)
    green = (g-.4*r-.6*b)/np.maximum(35, g)
    vegetation = ndi.gaussian_filter(ndvi+.56*green, .75)
    tone = ndi.gaussian_filter(g, .76)
    land = np.where(vegetation > .017, 1, 0)
    trees = vegetation > .239
    # 0..5 pavement, 6..11 grass and 12..17 woodland. Distant road and
    # roof colors are a palette, not a photographic texture.
    shade = np.clip((tone-42)/34, 0, 5).astype("uint8")
    return (6*(land+trees.astype('uint8'))+shade).astype('uint8')


def encode(data):
    return "' +\n  '".join(wrap(b64encode(compress(data.tobytes(), 9)).decode("ascii"), 128))


def main():
    p = ArgumentParser(description=__doc__)
    p.add_argument('--tiles', nargs=3, type=Path, required=True)
    p.add_argument('--aerial', nargs=2, type=Path, required=True)
    p.add_argument('--out', type=Path, default=Path('src/valley-data.js'))
    args = p.parse_args()
    elevation = sample_grid(*surface(args.tiles), *np.meshgrid(
        np.arange(-W, W+1, 2), np.arange(-D, D+1, 2)))
    land = classes(spectra(args.aerial, *np.meshgrid(
        np.arange(-W, W)+.5, np.arange(-D, D)+.5)))
    args.out.write_text(
        '// Derived from USGS 3DEP and USDA NAIP 2025. See docs/SURVEY.md.\n'
        f'export const valleyX = {W}, valleyZ = {D}\n'
        f"export const quarter =\n  '{terrain.encode(elevation,10)}'\n"
        f"export const cover =\n  '{encode(land)}'\n", encoding="utf8")
    print(f'{elevation.size:,} context heights, {land.size:,} land-cover cells, '
          f'{args.out.stat().st_size:,} bytes.')


if __name__ == "__main__":
    main()
