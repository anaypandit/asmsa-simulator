"""Estimate tree clumps from USGS 3DEP returns above bare earth. See docs/SURVEY.md."""
from argparse import ArgumentParser
from importlib import import_module
from json import dumps
from pathlib import Path

import laspy
import numpy as np
import rasterio
from scipy.ndimage import gaussian_filter, maximum_filter, map_coordinates

terrain = import_module('prepare-terrain')
W, D, C, S = terrain.HALF_WIDTH, terrain.HALF_DEPTH, terrain.C, terrain.S


def crowns(laz, tif):
    size = (D*4, W*4)
    highest = np.zeros(size, dtype='float32')
    secondary = np.zeros(size, dtype='float32')
    with rasterio.open(tif) as src:
        dem = src.read(1)
        transform = ~src.transform
    with laspy.open(laz) as reader:
        for chunk in reader.chunk_iterator(1_000_000):
            e, n = np.asarray(chunk.x), np.asarray(chunk.y)
            a, b = e-terrain.EAST, n-terrain.NORTH
            x, z = a*C-b*S, -a*S-b*C
            valid = ((np.abs(x) < W) & (np.abs(z) < D)
                     & (np.asarray(chunk.classification) == 1))
            if not valid.any():
                continue
            col, row = transform * (e[valid], n[valid])
            h = np.asarray(chunk.z[valid]) - map_coordinates(dem, [row-.5, col-.5], order=1)
            v, u = ((z[valid]+D)*2).astype('int32'), ((x[valid]+W)*2).astype('int32')
            np.maximum.at(highest, (v, u), h)
            # A high, mostly solid roof returns one pulse. A tree allows
            # multiple echoes at different levels in a small neighborhood.
            leaf = (np.asarray(chunk.return_number[valid]) > 1) & (h > 2)
            np.add.at(secondary, (v[leaf], u[leaf]), 1)
    level = gaussian_filter(maximum_filter(highest, 3), 2.1)
    multi = gaussian_filter(secondary, 3.4)
    cores = (maximum_filter(level, 11) == level) & (level > 3.5) & (multi > .17)
    # In continuous stands, sample intermediate canopy where the filtered
    # surface rises monotonically. Otherwise long gaps appear on slopes.
    density = gaussian_filter((highest > 3).astype('float32'), 3.2)
    secondary = (level > 4) & (multi > .21) & (density > .11)
    j, k = np.indices(size)
    peaks = np.nonzero(cores | (secondary & (j%3 == 1) & (k%3 == 1)))
    score = level[peaks] + cores[peaks]*50 + density[peaks]*5
    accepted = []
    for i in np.argsort(-score):
        j, k = peaks[0][i], peaks[1][i]
        u, v = float(k/2 + .25-W), float(j/2 + .25-D)
        # Close courtyard and plaza trees are positioned separately.
        if (-98 < u < 153 and -56 < v < 29) or (75 < u < 153 and -97 < v < 112):
            continue
        if (u < -92 and -22 < v < 24) or (27 < u < 124 and v < -53 and v > -100):
            continue
        if (u < -103 and v < -44 and v > -80 and u > -148):
            continue
        if u < -114 and -56 < v < -46:
            continue
        if v > 52 and v < 65 and -70 < u < 44:
            continue
        if -74 < u < -54 and 67 < v < 78:
            continue
        if any((u-a)**2+(v-b)**2 < 5.05**2 for a,b,_,s in accepted):
            continue
        zone = highest[max(0,j-4):j+5, max(0,k-4):k+5]
        h = max(float(level[j, k]), float(np.percentile(zone, 96)))
        if h > 36:
            continue
        r = np.clip(.255*h + 1.22, 1.35, 6.87)
        if any((u-a)**2+(v-b)**2 < max(5.05, .60*(r+s))**2 for a,b,_,s in accepted):
            continue
        accepted.append([u, v, round(h, 1), round(float(r), 1)])
    return accepted


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('laz', type=Path)
    parser.add_argument('tile', type=Path)
    parser.add_argument('--out', type=Path, default=Path('src/canopy.js'))
    args = parser.parse_args()
    samples = crowns(args.laz, args.tile)
    args.out.write_text(
        '// Canopy peaks from tools/prepare-canopy.py. Trunks and crown radii are estimates.\n'
        'export const canopy = [\n' + ''.join('  '+dumps(t)+',\n' for t in samples)
        + ']\n', encoding='utf8')
    print(f'{len(samples)} canopy peaks')


if __name__ == '__main__':
    main()
