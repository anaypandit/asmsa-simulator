"""Estimate canopy height and crown top elevation on the slopes beyond the near district."""
from argparse import ArgumentParser
from hashlib import sha256
from importlib import import_module
from pathlib import Path

import laspy
import numpy as np
from scipy import ndimage as ndi

valley = import_module('prepare-valley')
t = valley.terrain
RADIUS = 1280
STEP = 8
NAMES = {f'15SVU{i}0{j}0.laz' for i in (93, 94, 95) for j in (18, 19, 20)}
SIZE = (2*RADIUS, 2*RADIUS)


def returns(file, cache=None):
    """Work in one-metre bins. Keep the high return and the number of echoes."""
    if cache:
        data = cache / (sha256(file.read_bytes()).hexdigest()+f'-{RADIUS}-wood-2.npz')
        if data.exists():
            with np.load(data, allow_pickle=False) as rows:
                return rows['tops'], rows['echo'], int(rows['count'])
    tops = np.full(SIZE, -999, dtype='float32')
    echo = np.zeros(SIZE, dtype='uint16')
    count = 0
    with laspy.open(file) as reader:
        crs = reader.header.parse_crs()
        if not crs or 'UTM zone 15N' not in crs.to_wkt() or 'NAVD88' not in crs.to_wkt():
            raise ValueError('Expected 3DEP UTM 15N, NAVD88 in metres')
        scanned = 0
        for chunk in reader.chunk_iterator(1_000_000):
            scanned += len(chunk)
            useful = (np.asarray(chunk.classification) == 1) & (np.asarray(chunk.withheld) == 0)
            dx = np.asarray(chunk.x)[useful]-t.EAST
            dy = np.asarray(chunk.y)[useful]-t.NORTH
            x, z = dx*t.C-dy*t.S, -dx*t.S-dy*t.C
            include = ((x*x+z*z < RADIUS**2)
                       & ((np.abs(x) > valley.W-12) | (np.abs(z) > valley.D-12)))
            row = (z[include]+RADIUS).astype('int32')
            col = (x[include]+RADIUS).astype('int32')
            height = np.asarray(chunk.z)[useful][include] - t.LEVEL
            np.maximum.at(tops, (row, col), height)
            leaf = np.asarray(chunk.return_number)[useful][include] > 1
            np.add.at(echo, (row[leaf], col[leaf]), 1)
            count += len(row)
        if scanned != reader.header.point_count:
            raise ValueError(f'Incomplete point cloud {file.name}')
    if cache:
        cache.mkdir(exist_ok=True, parents=True)
        np.savez_compressed(data, tops=tops, echo=echo, count=count)
    print(f'{file.name}: {count:,} unclassified hits', flush=True)
    return tops, echo, count


def collect(files, cache):
    high = np.full(SIZE, -999, 'float32')
    echoes = np.zeros(SIZE, 'uint16')
    n = 0
    for f in files:
        cell, multi, count = returns(f, cache)
        if not count:
            raise ValueError(f'{f.name} does not intersect the study area')
        np.maximum(high, cell, out=high)
        echoes += multi
        n += count
    print(f'{n:,} unclassified returns used')
    return high, echoes


def condense(high, echoes, dtm):
    axis = np.arange(-RADIUS, RADIUS, dtype='float32')+.5
    z, x = np.meshgrid(axis, axis, indexing='ij')
    bare = t.sample(dtm, x, z)
    # A roof over open ground can have high returns and very little
    # penetration. Require both a canopy-sized patch and multiple echoes.
    tall = high > bare+3
    density = ndi.uniform_filter(tall.astype('float32'), 5)
    leaf = ndi.uniform_filter(echoes.astype('float32'), 5)
    valid = tall & (leaf > .63) & (density > .35) & (high < bare+42)
    n = RADIUS*2//STEP
    def blocks(a):
        return a.reshape(n,STEP,n,STEP).transpose(0,2,1,3).reshape(n,n,STEP**2)
    bins = blocks(np.where(valid, high, -999))
    peaks = np.sort(bins)
    # Use a short upper band to reduce the effect of a single wire or bird.
    top = np.mean(peaks[:,:,-6:-1], axis=-1)
    level = blocks(bare).mean(axis=-1)
    height = top-level
    mid = axis[::STEP]+(STEP-1)/2
    x, z = np.meshgrid(mid,mid)
    exterior = ((np.abs(x)>valley.W)|(np.abs(z)>valley.D)) & (x*x+z*z<RADIUS**2)
    forest = exterior & (peaks[:,:,-10]>-999) & (height>4.5)
    # Use the centroid of the five supporting high cells in each patch.
    # The two remaining bits store the fractional crown top in quarters
    # of a metre. Resolution is not a statement of survey accuracy.
    local = bins[forest]
    high_ids = np.argsort(local, kind='stable')[:,-6:-1]
    col = np.floor((high_ids % STEP).mean(axis=1)+.5).astype(int)
    row = np.floor((high_ids // STEP).mean(axis=1)+.5).astype(int)
    packed = np.zeros_like(top, dtype='uint8')
    q = np.rint(top*4).astype('int32')
    packed[forest] = col + 8*row + 64*(q[forest] % 4)
    out = np.where(forest, q//4+60, 0)
    if np.any(out>255) or np.any(out[forest]<1):
        raise ValueError('Crown top out of range')
    print(f'{forest.sum():,} wooded cells. Top range {top[forest].min():.1f} to {top[forest].max():.1f} m relative to campus.')
    return (out.astype('uint8'), np.where(forest,np.clip(np.rint(height),1,45),0).astype('uint8'), packed)


def main():
    p = ArgumentParser(description=__doc__)
    p.add_argument('--region', type=Path, required=True)
    p.add_argument('--clouds', type=Path, nargs=9, required=True)
    p.add_argument('--cache', type=Path)
    p.add_argument('--out', type=Path, default=Path('src/woodland-data.js'))
    args = p.parse_args()
    if {f.name for f in args.clouds} != NAMES:
        p.error('Expected the nine woodland tiles listed in tools/inputs.json')
    grids = condense(*collect(args.clouds, args.cache), args.region)
    args.out.write_text(
        '// Generated woodland height estimates from USGS 3DEP and Arkansas GIS Office data. See docs/SURVEY.md.\n'
        f'export const radius = {RADIUS}, step = {STEP}\n'
        f"export const woodland =\n  '{valley.encode(np.stack(grids))}'\n",
        encoding='utf8')


if __name__=='__main__':
    main()
