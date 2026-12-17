"""Build the game's local height grids from public DEMs. See docs/SURVEY.md."""
from argparse import ArgumentParser
from base64 import b64encode
from pathlib import Path
from textwrap import wrap
from zlib import compress

import numpy as np
import rasterio
from scipy.ndimage import map_coordinates

# Local system in metres, UTM 15N (NAD83 2011) and NAVD88.
EAST, NORTH, LEVEL, C = 494664.20, 3819717.60, 206.0, 0.57682
S = np.sqrt(1-C*C)
HALF_WIDTH, HALF_DEPTH = 208, 144
STEP = 0.5
# The near district is supplied separately by prepare-valley.py.
VALLEY_WIDTH, VALLEY_DEPTH = 544, 416


def positions(x, z):
    return EAST+C*x-S*z, NORTH-S*x-C*z


def sample(file, x, z):
    e, n = positions(x, z)
    with rasterio.open(file) as src:
        if not ('UTM zone 15N' in src.crs.to_wkt() and 'NAD83' in src.crs.to_wkt()):
            raise ValueError('Expected NAD83 UTM zone 15N rasters in metres')
        col, row = (~src.transform) * (e, n)
        if (min(col.min(), row.min()) < 0.5 or col.max() > src.width-0.5
                or row.max() > src.height-0.5):
            raise ValueError('Grid goes beyond the supplied raster')
        v = map_coordinates(src.read(1).astype('float64'), [row-0.5, col-0.5], order=1)
        if not (np.all(np.isfinite(v)) and v.min() > 80 and v.max() < 500):
            raise ValueError('Unexpected or missing elevations')
        return v - LEVEL


def encode(values, scale):
    # Predict from the three preceding samples. Store residuals in two byte
    # planes, then compress losslessly. Quantization occurs only at this line.
    v = np.rint(values * scale).astype('int32')
    r = v.copy()
    r[:, 1:] -= v[:, :-1]
    r[1:] -= r[:-1].copy()
    if np.max(np.abs(r)) > 32767:
        raise ValueError('Out of range height delta')
    raw = (r & 255).astype('uint8').tobytes() + ((r >> 8) & 255).astype('uint8').tobytes()
    packed = b64encode(compress(raw, level=9)).decode('ascii')
    return "' +\n  '".join(wrap(packed, 128))


def perimeter(t):
    # Four sides of a rectangle in clockwise order, top left first.
    u, v = 2*(t % 1)-1, np.ones_like(t)
    side = t.astype('int32')
    return (np.choose(side, [u, v, -u, -v])*VALLEY_WIDTH,
            np.choose(side, [-v, u, v, -u])*VALLEY_DEPTH)


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('tile', type=Path, help='USGS original product half-metre GeoTIFF')
    parser.add_argument('region', type=Path, help='Regional 6 m sample of Arkansas elevation data')
    parser.add_argument('--out', type=Path, default=Path('src/survey-data.js'))
    opts = parser.parse_args()
    x, z = np.meshgrid(np.arange(-HALF_WIDTH, HALF_WIDTH+STEP, STEP),
                       np.arange(-HALF_DEPTH, HALF_DEPTH+STEP, STEP))
    land = sample(opts.tile, x, z)
    # Wider spacing in the distance. Ring zero meets the high-detail grid.
    rays, count, limit = 512, 66, 2800
    bx, bz = perimeter(np.arange(rays)*4/rays)
    u = (np.arange(1, count+1) / count)[:, None]
    factor = (limit / np.hypot(bx, bz))**u
    hills = sample(opts.region, bx*factor, bz*factor)
    opts.out.write_text(
        '// Generated with tools/prepare-terrain.py from modified USGS 3DEP and Arkansas GIS Office data.\n'
        '// The grids contain resampled elevations in the local campus frame. See docs/SURVEY.md.\n'
        f'export const halfWidth = {HALF_WIDTH}, halfDepth = {HALF_DEPTH}, cell = {STEP}\n'
        f'export const east = {EAST}, north = {NORTH}, cos = {C}, datum = {LEVEL}\n'
        f'export const rayCount = {rays}, ringCount = {count}, outerRadius = {limit}\n'
        f"export const centimetres =\n  '{encode(land, 100)}'\n"
        f"export const decimetres =\n  '{encode(hills, 10)}'\n", encoding='utf8')
    print(f'Campus {land.size:,} vertices, background {hills.size:,}, {opts.out.stat().st_size:,} bytes')


if __name__ == '__main__':
    main()
