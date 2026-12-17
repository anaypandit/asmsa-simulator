"""Measure low cover above the Pine Street sidewalk, separate from tall crowns."""
from argparse import ArgumentParser
from base64 import b64encode
from importlib import import_module
from pathlib import Path
from zlib import compress

import laspy
import numpy as np

terrain = import_module('prepare-terrain')
LEFT, TOP, STEP, COLS, ROWS = -53, 58, 1.5, 60, 30


def low_cover(laz, tile):
    cells = COLS * ROWS
    patches = [[] for _ in range(cells + 32 * 10)]
    with laspy.open(laz) as src:
        for block in src.chunk_iterator(1_000_000):
            u = np.asarray(block.x) - terrain.EAST
            v = np.asarray(block.y) - terrain.NORTH
            x, z = u * terrain.C - v * terrain.S, -u * terrain.S - v * terrain.C
            bank = ((x >= LEFT) & (x < LEFT + STEP * COLS) &
                    (z >= TOP) & (z < TOP + STEP * ROWS))
            strip = ((x >= -59) & (x < -11) & (z >= 30) & (z < 45))
            k = (bank | strip) & (np.asarray(block.classification) == 1)
            if not k.any():
                continue
            x, z = x[k], z[k]
            dz = np.asarray(block.z[k]) - terrain.LEVEL - terrain.sample(tile, x, z)
            lane = strip[k]
            col = ((x - np.where(lane, -59, LEFT)) / STEP).astype('int32')
            row = ((z - np.where(lane, 30, TOP)) / STEP).astype('int32')
            indices = np.where(lane, cells + row * 32, row * COLS) + col
            # Ignore the ground, overhead lines and most upper canopy.
            for cell, h in zip(indices, dz):
                if .53 < h < 5.6:
                    patches[cell].append(h)
    # Require a group of returns, not one anomalous point.
    h = np.zeros(len(patches), dtype='uint8')
    for index, values in enumerate(patches):
        if len(values) >= 3:
            h[index] = round(float(np.percentile(values, 90)) * 10)
    for lo, hi in [(0, cells), (cells, len(h))]:
        print(sum(map(len, patches[lo:hi])), 'returns,', np.count_nonzero(h[lo:hi]),
              'occupied cells,', np.median(h[lo:hi][h[lo:hi] > 0]) / 10, 'm median height')
    return b64encode(compress(h.tobytes(), 9)).decode('ascii')


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('laz', type=Path)
    parser.add_argument('tile', type=Path)
    parser.add_argument('--out', type=Path, default=Path('src/brush-data.js'))
    args = parser.parse_args()
    data = low_cover(args.laz, args.tile)
    args.out.write_text(
        '// Pine Street bank followed by a 32 x 10 strip behind parking, USGS March 2025. Decimetres above ground.\n'
        f'export const left = {LEFT}, top = {TOP}, step = {STEP}, columns = {COLS}, rows = {ROWS}\n'
        f"export const lowCover = '{data}'\n", encoding='utf8')


if __name__ == '__main__':
    main()
