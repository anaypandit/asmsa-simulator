"""Compare the planted lawn, south-east walk and flag wall with 15SVU940190.

Requires Node (project dependencies installed) and Python with laspy[lazrs],
NumPy and SciPy. Uses the original input survey, so these are modelling
residuals, not independent measurements of the accuracy of the reconstruction.
"""

from argparse import ArgumentParser
import json
from pathlib import Path
import subprocess

import laspy
import numpy as np
from scipy.optimize import least_squares
from scipy.special import ndtr

ROOT = Path(__file__).resolve().parents[1]
SOURCE = """
import {readFileSync} from 'node:fs'
import {cos,east,north,datum} from './src/survey-data.js'
import {ground} from './src/elevation.js'
import {pavingPaths} from './src/grounds.js'
import {flagReturn} from './src/path-stairs.js'
import {flagpoles,trees} from './src/campus.js'
import {treeBeds} from './src/court-trees.js'
const stems=trees.filter(t=>Object.hasOwn(treeBeds,t[4]?.name))
                 .map(([x,z,,,c])=>[c.name,x,z,treeBeds[c.name]])
const path=pavingPaths[5]
const heights=JSON.parse(readFileSync(0,'utf8')).map(([x,z])=>ground(x,z)+datum)
console.log(JSON.stringify({east,north,cos,datum,flagReturn,flagpoles,stems,
  path,width:path.width,heights}))
"""


def model(points):
    raw = subprocess.check_output(['node', '--input-type=module', '-e', SOURCE],
                                  cwd=ROOT, input=json.dumps(points).encode())
    return json.loads(raw)


def crop(source):
    site = model([])
    c = site['cos']
    s = np.sqrt(1-c*c)
    data = []
    with laspy.open(source) as cloud:
        for batch in cloud.chunk_iterator(1_000_000):
            e = np.asarray(batch.x)-site['east']
            n = np.asarray(batch.y)-site['north']
            x, z = c*e-s*n, -s*e-c*n
            y = np.asarray(batch.z)
            ok = ((x > -4) & (x < 29) & (z > -23) & (z < 37)
                  & (y > 203) & (y < 215) & ~np.asarray(batch.withheld, dtype=bool)
                  & ~np.isin(np.asarray(batch.classification), [7, 18]))
            if np.any(ok):
                data.append(np.column_stack([x[ok], z[ok], y[ok], batch.intensity[ok]]))
    if not data:
        raise ValueError("No matching returns. Check the site and coordinate system.")
    x, z, y, intensity = np.concatenate(data).T
    m = model(np.column_stack([x, z]).tolist())
    return m, x, z, y, intensity, y-np.asarray(m['heights'])


def signed_distance(x, z, line):
    # Work only between the two junctions. Outside-facing edge is positive.
    closest = np.full_like(x, np.inf)
    delta = np.zeros_like(x)
    for (a, b), (u, v) in zip(line, line[1:]):
        dx, dz = u-a, v-b
        fraction = np.clip(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz), 0, 1)
        distance = np.hypot(x-a-fraction*dx, z-b-fraction*dz)
        nearer = distance < closest
        closest = np.minimum(distance, closest)
        delta[nearer] = ((z-b)*dx-(x-a)*dz)[nearer]/np.hypot(dx, dz)
    return delta


def walk(m, x, z, intensity, residual):
    # Smoothed rectangular profile with two unknown reflectance levels.
    d = signed_distance(x, z, m['path'])
    mask = ((x > 11.31) & (x < 20.2) & (np.abs(d) < 1.91)
            & (np.abs(residual) < .18) & (intensity > 1050) & (intensity < 5500))
    q = d[mask]

    def error(p):
        c, w, sigma, slab, contrast = p
        exterior = ndtr((q-c-w/2)/sigma) + ndtr((c-w/2-q)/sigma)
        return slab+contrast*exterior-intensity[mask]

    fit = least_squares(error, [0, m['width'], .18, 3000, 1300],
                        bounds=([-.9, .76, .074, 1850, 610], [.9, 2.33, .475, 3350, 2910]),
                        loss='soft_l1', f_scale=330.)
    centre, width = fit.x[:2]
    print(f"Diagonal walk ({len(q)} returns)   offset {centre:+.3f} m    "
          f"width {width:.3f} m    model {m['width']:.3f} m")


def planting(m, x, z, residual):
    for name, a, b, built in m['stems']:
        d = np.hypot(x-a, z-b)
        ok = (d < .84) & (np.abs(residual) < .22)
        # Fit a symmetric mound over existing grade. The wavy edge,
        # scattered chips and buried skirt are visual details only.
        shape = 1-np.clip((d[ok]-.105)/.571, 0, 1)**1.42

        def error(h):
            return h*shape-residual[ok]

        rise = least_squares(error, [.077], loss='soft_l1', f_scale=.023).x[0]
        print(f'{name} ({ok.sum()} returns)   rise {rise:.3f} m    model {built:.3f} m'
              f'    median |residual| {np.median(np.abs(error(built))):.3f} m')


def flags(m, x, z, y):
    # Only a few high echoes intersect the narrow poles and moving fabric.
    # These constrain the group, not the dimensions of individual fittings.
    high = ((x > -3.32) & (x < -1.54) & (z > 29.7) & (z < 36.9) & (y > 207.17))
    print(f"Flag group ({high.sum()} upper returns)   top {y[high].max():.3f} m"
          f"    tallest shaft {max(p[2] for p in m['flagpoles']):.3f} m")
    end = m['flagReturn']
    band = (x > -2.81) & (x < -2.27) & (np.abs(z-end) < .8) & (y < 206.6)
    for a, b, h in sorted(zip(x[band], z[band], y[band]), key=lambda p: p[1]):
        print(f'  near wall end    x {a:.2f} m    z {b:.2f} m'
              f'    along {b-end:+.2f} m    elevation {h:.2f} m')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('scan', type=Path)
    site, x, z, y, intensity, residual = crop(parser.parse_args().scan)
    walk(site, x, z, intensity, residual)
    planting(site, x, z, residual)
    flags(site, x, z, y)
