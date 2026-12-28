"""Check the flagpole steps against USGS AR_Western_5_B24 tile 15SVU940190."""
from argparse import ArgumentParser
from pathlib import Path
import csv
import json
import subprocess

import laspy
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
program = """
import {east,north,cos,datum} from './src/survey-data.js'
import {courtApproach,flagGrade} from './src/path-stairs.js'
const walk=Array.from({length:9},(_,i)=>{
 const z=28.875+i*.75
 return [z,datum+flagGrade(z)]
})
console.log(JSON.stringify({east,north,cos,datum,courtApproach,walk}))
"""
model = json.loads(subprocess.check_output(
    ['node', '--input-type=module', '-e', program], cwd=ROOT))


def samples(path):
    """Use the last echo to see below branches. Exclude noise and withheld points."""
    c = model['cos']
    s = np.sqrt(1-c*c)
    chunks = []
    with laspy.open(path) as file:
        for data in file.chunk_iterator(500_000):
            e = np.asarray(data.x) - model['east']
            n = np.asarray(data.y) - model['north']
            x, z = c*e-s*n, -s*e-c*n
            y = np.asarray(data.z)
            mask = ((x >= -1.77) & (x < -0.39) & (z >= 28.5) & (z < 45.73)
                    & (y > 201.) & (y < 205.98)
                    & (np.asarray(data.return_number) == np.asarray(data.number_of_returns))
                    & ~np.isin(np.asarray(data.classification), [7, 18])
                    & ~np.asarray(data.withheld, dtype=bool))
            if np.any(mask):
                chunks.append(np.c_[x[mask], z[mask], y[mask]])
    if not chunks:
        raise ValueError('No returns beside the lobby. Check the tile and coordinate system.')
    return np.concatenate(chunks).T


def report(x, z, y, output):
    for center, grade in model['walk']:
        pts = y[(z >= center-.375) & (z < center+.375)]
        if len(pts):
            print(f'z {center:.3f} m, {len(pts)} returns, median {np.median(pts):.3f} m, walk {grade:.3f} m')
    # A median pairwise slope inside the inclined section is robust to
    # a small number of points hitting the guard instead of a tread.
    inside = (z > 36.6) & (z < 44.45)
    u, v = z[inside], y[inside]
    i, j = np.where(u[:,None] > u[None,:]+1.)
    if not len(i):
        raise ValueError('The flight needs returns at least one metre apart.')
    slope = np.median((v[j]-v[i])/(u[i]-u[j]))
    print(f'{len(u)} returns along the incline, gradient {slope:.4f}')
    keep = (z >= 34.94) & (z < 45.731)
    x, z, y = x[keep], z[keep], y[keep]
    if output:
        with output.open('w', newline='', encoding='utf-8') as file:
            writer = csv.writer(file, lineterminator='\n')
            writer.writerow(['x_m', 'z_m', 'navd88_m'])
            for i in np.lexsort((x, z)):
                writer.writerow([f'{x[i]:.4f}', f'{z[i]:.4f}', f'{y[i]:.2f}'])
    fit = np.full_like(y, np.nan)
    for lo, hi, h in model['courtApproach']:
        idx = (z >= lo) & (z < hi)
        fit[idx] = model['datum'] + h
    if not np.isfinite(fit).all():
        raise ValueError('An interval of the approach is missing')
    error = np.abs(fit-y)
    print(f'{len(error)} returns across the flight and landings, absolute vertical differences in metres')
    for p in (50, 90, 100):
        print(f'P{p} {np.percentile(error, p):.3f}')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('tile', type=Path)
    parser.add_argument('--csv', type=Path, help='Save flight and landing samples in campus coordinates.')
    args = parser.parse_args()
    report(*samples(args.tile), args.csv)
