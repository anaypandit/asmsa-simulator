"""Fit and check the walk above the Academic Building window well from USGS 15SVU940190."""

from argparse import ArgumentParser
from importlib import import_module
import json
from pathlib import Path
import subprocess

import laspy
import numpy as np

terrain = import_module('prepare-terrain')


def samples(path):
    """Select bright first returns within the strip. Keep flight IDs separate."""
    clip = []
    with laspy.open(path) as f:
        for b in f.chunk_iterator(1_000_000):
            e = np.asarray(b.x) - terrain.EAST
            n = np.asarray(b.y) - terrain.NORTH
            x = terrain.C * e - terrain.S * n
            z = -terrain.S * e - terrain.C * n
            mask = (
                (x > 72)
                & (x < 102)
                & (z > 61)
                & (z < 74)
                & (np.asarray(b.return_number) == 1)
                & ~np.asarray(b.withheld, dtype=bool)
                & ~np.isin(np.asarray(b.classification), [7, 18])
            )
            if mask.any():
                clip.append(
                    np.stack(
                        (
                            x[mask],
                            z[mask],
                            np.asarray(b.z)[mask],
                            b.intensity[mask],
                            b.point_source_id[mask],
                        ),
                        axis=1,
                    )
                )
    if not clip:
        raise ValueError('Expected the central ASMSA tile 15SVU940190')
    data = np.concatenate(clip)
    x, z, h, I, P = data.T
    c, s = np.cos(0.1165), np.sin(0.1165)
    u, v = (x - 125) * c - (z - 88) * s, (x - 125) * s + (z - 88) * c
    d = v - np.interp(
        u,
        [-47.55, -46.16, -43.05, -40.737, -38.64, -34, -29.3, -24.95],
        [-27.39, -25.62, -24.16, -23.763, -23.576, -23.545, -23.487, -21.03],
    )
    keep = (
        (abs(d) < 0.85)
        & (I >= 1600)
        & (h > 195.24)
        & (h > 193.59 - 0.073 * u)
        & (h < 194.69 - 0.073 * u)
        & (u > -47)
        & (u < -25.8)
    )
    return np.column_stack((x, z, h, u, v, I, P))[keep]


def fit(data):
    """Local robust planes, every 80 cm. Leave flight 438 out of the refit."""
    _, _, h, u, v, _, flight = data.T
    rows = []
    for a in np.linspace(-46, -26.8, 25):
        use = (np.abs(u - a) < 1.16) & (flight == 439)
        if use.sum() < 8:
            raise ValueError('Insufficient returns near u = %g' % a)
        design = np.column_stack((u[use] - a, v[use] + 23.7, np.ones(use.sum())))
        y = h[use]
        near = np.exp(-0.5 * ((u[use] - a) / 0.7) ** 2)
        weight = near
        for _ in range(6):
            m = np.linalg.lstsq(design * weight[:, None], y * weight, rcond=None)[0]
            weight = near / np.sqrt(1 + ((y - design @ m) / 0.016) ** 2)
        rows.append([round(a, 1), round(m[2], 3), round(m[1], 3)])
    return np.array(rows)


def check(data):
    # Compare the actual walking surface, including grade blends and verges.
    x, z, h, u, v, intensity, flight = data.T
    use = (u > -44.6) & (u < -27.2)
    result = subprocess.run(
        [
            'node',
            '--input-type=module',
            '-e',
            """
          import {readFileSync} from 'node:fs'
          import {surface} from './src/landings.js'
          import {datum} from './src/elevation.js'
          const p=JSON.parse(readFileSync(0,'utf8'))
          console.log(JSON.stringify(p.map(([x,z])=>surface(x,z)+datum)))
        """,
        ],
        cwd=Path(__file__).resolve().parents[1],
        text=True,
        input=json.dumps(data[use, :2].tolist()),
        capture_output=True,
        check=True,
    )
    errors = np.abs(np.array(json.loads(result.stdout)) - h[use])
    for source in [439, 438]:
        delta = errors[flight[use] == source]
        if not len(delta):
            raise ValueError('Missing flight line %d' % source)
        med, p95 = np.percentile(delta, [50, 95])
        print(f'Flight {source}, n={len(delta)}, median {med:.4f} m, 95th percentile {p95:.4f} m')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('tile', type=Path)
    args = parser.parse_args()
    data = samples(args.tile)
    for u, y, cross in fit(data):
        print(f'  [{u:.1f}, {y:.3f}, {cross:.3f}],')
    check(data)
