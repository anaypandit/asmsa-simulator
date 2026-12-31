"""Measure low cover and branches on the two Pine Street slopes."""
from argparse import ArgumentParser
from base64 import b64encode
from importlib import import_module
from pathlib import Path
from zlib import compress

import laspy
import numpy as np

terrain = import_module('prepare-terrain')
LEFT, TOP, STEP, COLS, ROWS = -53, 58, 1.5, 60, 30

# The lower strip retains its finer 1.5 m grid. Use 2 m voxels for
# branches above it and the flanking woods. The vertical breaks at
# 3.6 and 5.6 m put the first overhead group above the low cover.
X0, Z0, Y0, PITCH, NX, NZ, NY = -94, 30, -.4, 2, 66, 56, 7


def middle_cover(groups):
    packed = np.zeros((2, NX * NZ * NY), dtype='uint8')
    count = 0
    samples = 0
    for i, points in groups.items():
        if len(points) < 3:
            continue
        # Four bits per axis give an eighth-metre bin for each median.
        # The last nibble is a count, saturated at fifteen echoes.
        x, z, y = np.floor(16 * np.median(points, axis=0)).astype(int)
        packed[0, i] = x | (z << 4)
        packed[1, i] = y | (min(len(points), 15) << 4)
        count += 1
        samples += len(points)
    print(samples, 'woodland returns in', count, 'occupied voxels')
    return b64encode(compress(packed.tobytes(), 9)).decode('ascii')


def low_cover(laz, tile):
    cells = COLS * ROWS
    patches = [[] for _ in range(cells + 32 * 10)]
    groups = {}
    with laspy.open(laz) as src:
        for block in src.chunk_iterator(1_000_000):
            u = np.asarray(block.x) - terrain.EAST
            v = np.asarray(block.y) - terrain.NORTH
            x, z = u * terrain.C - v * terrain.S, -u * terrain.S - v * terrain.C
            bank = ((x >= LEFT) & (x < LEFT + STEP * COLS) &
                    (z >= TOP) & (z < TOP + STEP * ROWS))
            strip = ((x >= -59) & (x < -11) & (z >= 30) & (z < 45))
            # The open pavement between the two banks and a small roof
            # immediately west of the cut are outside the woodland.
            woods = ((x >= X0) & (x < X0 + NX * PITCH)
                     & (z >= Z0) & (z < Z0 + NZ * PITCH)
                     & ((z < 128) | (x < -44))
                     & (((z >= 60) & (x >= -53)) | (z >= 84) |
                        ((z >= 66) & (x < -74)) |
                        ((x >= -68) & (x < -53) & (z >= 60) & (z < 66)) |
                        ((x >= -59) & (x < -7) & (z < 48))))
            k = (bank | strip | woods) & (np.asarray(block.classification) == 1)
            if not k.any():
                continue
            x, z = x[k], z[k]
            dz = np.asarray(block.z[k]) - terrain.LEVEL - terrain.sample(tile, x, z)
            middle = woods[k] & (dz > .53) & (dz < Y0 + NY * PITCH) & (
                (dz >= 5.6) | (~bank[k] & (z >= 60)))
            triples = np.column_stack((x[middle] - X0, z[middle] - Z0, dz[middle] - Y0)) / PITCH
            for pair in triples:
                col, row, layer = pair.astype(int)
                key = (layer * NZ + row) * NX + col
                groups.setdefault(key, []).append(pair % 1)
            lower = (bank | strip)[k]
            x, z, dz = x[lower], z[lower], dz[lower]
            lane = strip[k][lower]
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
    return b64encode(compress(h.tobytes(), 9)).decode('ascii'), middle_cover(groups)


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('laz', type=Path)
    parser.add_argument('tile', type=Path)
    parser.add_argument('--out', type=Path, default=Path('src/brush-data.js'))
    args = parser.parse_args()
    data, layers = low_cover(args.laz, args.tile)
    args.out.write_text(
        '// Pine Street bank followed by a 32 x 10 strip behind parking, USGS March 2025. Decimetres above ground.\n'
        f'export const left = {LEFT}, top = {TOP}, step = {STEP}, columns = {COLS}, rows = {ROWS}\n'
        f"export const lowCover = '{data}'\n"
        '// Higher branches and flanking woods. The profile gives x, z, height, spacing in metres and three grid sizes.\n'
        f'export const profile = [{X0}, {Z0}, {Y0}, {PITCH}, {NX}, {NZ}, {NY}]\n'
        f"export const midCover = '{layers}'\n", encoding='utf8')


if __name__ == '__main__':
    main()
