"""Prepare a compact, independent view of measured USGS returns for comparison."""
from argparse import ArgumentParser
from importlib import import_module
from hashlib import sha256
from pathlib import Path
from zlib import compress

import laspy
import numpy as np

terrain = import_module('prepare-terrain')
W, D = terrain.HALF_WIDTH, terrain.HALF_DEPTH
COUNT = 16*W*D


def read(path):
    points = []
    c, s = terrain.C, terrain.S
    with laspy.open(path) as f:
        crs = f.header.parse_crs()
        if not crs or 'UTM zone 15N' not in crs.to_wkt() or 'NAVD88' not in crs.to_wkt():
            raise ValueError('Expected a 3DEP UTM 15N, NAVD88 tile in metres')
        total = 0
        for block in f.chunk_iterator(1_000_000):
            total += len(block)
            e = np.asarray(block.x)-terrain.EAST
            n = np.asarray(block.y)-terrain.NORTH
            x, z = c*e-s*n, -s*e-c*n
            ok = ((x >= -W) & (x < W) & (z >= -D) & (z < D)
                  & ~np.isin(np.asarray(block.classification), [7, 18])
                  & ~np.asarray(block.withheld, dtype=bool))
            if ok.any():
                points.append(np.stack([x[ok], z[ok], np.asarray(block.z)[ok],
                                        block.intensity[ok]], axis=1))
        if total != f.header.point_count:
            raise ValueError('Incomplete file')
    return np.concatenate(points)


def layers(data):
    # Select real points throughout the depth of a half-metre column.
    # Do not interpolate missing cells or fit the points to the game.
    x, z, h, intensity = data.T
    xq = np.floor((x+W)*8).astype(int)
    zq = np.floor((z+D)*8).astype(int)
    k = (xq >> 2) + (zq >> 2)*4*W
    order = np.lexsort((-intensity, -h, k))
    start = np.r_[0, np.flatnonzero(np.diff(k[order]))+1]
    high = order[start]
    low = order[np.r_[start[1:]-1, len(k)-1]]
    deep = h[high]-h[low] >= .60
    midlevel = np.zeros(COUNT)
    midlevel[k[high]] = .5*(h[high]+h[low])
    center = np.lexsort((abs(h-midlevel[k]), k))[start]
    between = (h[center] > h[low]+1.2) & (h[center] < h[high]-1.2)
    parts = [high, low[deep], center[between]]
    mask = np.zeros(COUNT, 'uint8')
    for p in parts:
        mask[k[p]] += 1
    # Store the selected LAS coordinates at the tile's native 1 cm step.
    # Predict each UTM cm pair from its known half-metre column centre.
    # E+N and E-N differ from their predictions by at most 2*S*25+1
    # centimetres and have equal parity, fitting both into 12 bits.
    ids = np.concatenate(parts)
    cx = (k[ids] % (4*W))*.5-W+.25
    cz = (k[ids] // (4*W))*.5-D+.25
    e, n = terrain.positions(x[ids], z[ids])
    E = np.rint(e*100).astype('int32')
    N = np.rint(n*100).astype('int32')
    H = np.rint(h[ids]*100).astype('int32')
    if max(np.max(abs(c*100-i)) for c,i in [(e,E),(n,N),(h[ids],H)]) > .00001:
        raise ValueError('Expected centimetre-aligned UTM and NAVD88 measurements')
    raw = np.stack([E,N,H],axis=1).astype('<i4')
    print('Ordered UTM and NAVD88 centimetres, SHA-256', sha256(raw.tobytes()).hexdigest())
    c, s = terrain.C, terrain.S
    de = E-round(terrain.EAST*100)-np.floor((c*cx-s*cz)*100+.5).astype(int)
    dn = N-round(terrain.NORTH*100)-np.floor((-s*cx-c*cz)*100+.5).astype(int)
    u, v = de+dn+42, de-dn+42
    if np.any((u<0)|(u>84)|(v<0)|(v>84)):
        raise ValueError('UTM point outside column')
    pair = u*43+(v>>1)
    y = H-round(terrain.LEVEL*100)
    if np.max(np.abs(y)) >= 32768:
        raise ValueError('Height difference exceeds signed 16 bits')
    brightness = np.clip(np.rint(3.3*np.log2(np.maximum(1, intensity[ids])/240)), 0, 15)
    packed = (pair >> 8) | (brightness.astype(int) << 4)
    # Delta heights in separate byte streams. Count masks are nested,
    # so the positions of deeper samples need no further index.
    diff = np.diff(y, prepend=0)
    if np.max(np.abs(diff)) >= 32768:
        raise ValueError('Delta exceeds signed 16 bits')
    payload = np.concatenate([mask, diff & 255, (diff >> 8) & 255, pair & 255, packed]).astype('uint8')
    print(f'{len(data):,} valid points. Layers', [len(p) for p in parts])
    print(f'{len(ids):,} selected points')
    return compress(payload.tobytes(), 9)


def main():
    p = ArgumentParser(description=__doc__)
    p.add_argument('source', type=Path)
    p.add_argument('--out', type=Path, default=Path('src/scan.bin'))
    args = p.parse_args()
    stream = layers(read(args.source))
    args.out.write_bytes(stream)
    print(f'{len(stream):,} compressed bytes')


if __name__ == '__main__':
    main()
