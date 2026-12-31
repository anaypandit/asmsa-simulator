"""Check the Administration eaves against the 2025 scan and two school photos.

Run with a local copy of the 15SVU940190 LAS/LAZ file. Optional original
photos remain local. This tool writes no files and does no network I/O.
The results describe a fit to the modelling sources, not independent accuracy.
"""

from argparse import ArgumentParser
from importlib import import_module
from pathlib import Path
import json
import subprocess

import laspy
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter1d, map_coordinates
from scipy.optimize import least_squares
from scipy.special import ndtr

ROOT = Path(__file__).resolve().parents[1]
PROJECT = import_module("fit-views").project
SOURCE = """
import {east,north,cos,datum} from './src/survey-data.js'
import {cabAxis} from './src/layout.js'
import {officeEave,lobbyEave} from './src/office-roof.js'
import {viewpoints} from './src/viewpoints.js'
import {facets} from './src/roofs.js'
const photos=viewpoints.filter(p=>p.code==='stairs'||p.code==='panorama')
const clock=facets.find(p=>p.group==='Clock tower').vertices
const plane=p=>[p.height(0,0),p.height(1,0)-p.height(0,0),p.height(0,1)-p.height(0,0)]
console.log(JSON.stringify({east,north,cos,datum,cabAxis,photos,clock,
    eastPlane:plane(officeEave),westPlane:plane(lobbyEave)}))
"""
MODEL = json.loads(subprocess.check_output(
    ['node', '--input-type=module', '-e', SOURCE], cwd=ROOT))
AXIS = MODEL['cabAxis']
C, S = np.cos(AXIS['a']), np.sin(AXIS['a'])


def office(x, z):
    dx, dz = x - AXIS['x'], z - AXIS['z']
    return C*dx - S*dz, S*dx + C*dz


def height(plane, u, v):
    a, b, c = plane
    return a + b*u + c*v


def crop(path):
    c = MODEL['cos']
    s = np.sqrt(1 - c*c)
    data = []
    with laspy.open(path) as cloud:
        for batch in cloud.chunk_iterator(1_000_000):
            e = np.asarray(batch.x) - MODEL['east']
            n = np.asarray(batch.y) - MODEL['north']
            x, z = c*e - s*n, -s*e - c*n
            y = np.asarray(batch.z)
            ok = ((x > -5) & (x < 36) & (z > 8) & (z < 55) & (y > 211)
                  & (np.asarray(batch.return_number) == 1)
                  & ~np.asarray(batch.withheld, dtype=bool)
                  & ~np.isin(np.asarray(batch.classification), [7, 18]))
            if np.any(ok):
                data.append(np.column_stack([x[ok], z[ok], y[ok],
                                             batch.intensity[ok], batch.gps_time[ok]]))
    if not data:
        raise ValueError('No Administration returns. Check the tile and coordinate system.')
    return np.concatenate(data).T


def midpoint(q, t, intensity):
    # Distance q increases inward. Fit a blurred step, allowing a
    # small linear drift along the edge. Reflectance limits are specific
    # to this acquisition and this light-coloured cladding.
    if len(q) < 8:
        return np.nan

    def residual(p):
        low, high, offset, slope, width = p
        mix = ndtr((q - offset - t*slope) / width)
        return low + (high - low)*mix - intensity

    result = least_squares(
        residual, [100, 4500, .245, 0, .17], loss='soft_l1', f_scale=258,
        bounds=([0, 3250, -.48, -.03, .061], [520, 5160, .753, .03, .412]))
    return result.x[2] if result.success else np.nan


def check_edges(path):
    x, z, y, intensity, time = crop(path)
    u, v = office(x, z)
    long = height(MODEL['eastPlane'], u, v)
    short = height(MODEL['westPlane'], x, z)
    cx, cy, cz = np.array(MODEL['clock']).T
    cu, cv = office(cx, cz)
    plane = np.linalg.lstsq(np.c_[np.ones_like(cu), cu, cv], cy, rcond=None)[0]
    cap = height(plane, u, v)
    # Fixed search bands around the previous outline. Restrict the
    # along-edge samples to avoid corners and overlaps with higher roofs.
    lines = [
        ('Office lawn v', long, v, u, 1, -6.24, -8.7, 12.99),
        ('Street east v', long, v, u, -1, 5.1, 7.42, 13.01),
        ('Street middle v', long, v, u, -1, 7.88, -1.26, 6.0),
        ('Street west v', long, v, u, -1, 10.15, -11.6, -3.3),
        ('Stair end u', long, u, v, -1, 13.65, -5.3, 4.27),
        ('Middle return u', long, u, v, -1, 6.93, 5.2, 7.5),
        ('West return u', long, u, v, -1, -2.11, 8.3, 9.82),
        ('Lobby west x', short, x, z, 1, -1.28, 29.38, 46.81),
        ('Lobby east x', short, x, z, -1, 9.14, 29.62, 46.48),
        ('Lobby lawn z', short, z, x, 1, 28.8, -.78, 8.66),
        ('Lobby street z', short, z, x, -1, 47.24, -.84, 8.67),
        ('Tower low u', cap, u, v, 1, -14.77, 1.44, 4.68),
        ('Tower high u', cap, u, v, -1, -10.41, 1.49, 4.61),
        ('Tower low v', cap, v, u, 1, 1.17, -14.44, -10.78),
        ('Tower high v', cap, v, u, -1, 5.01, -14.44, -10.78),
    ]
    # The two time clusters are about 16 s apart in the same file.
    # They are a repeatability check, not independent ground surveys.
    early = time < time.min()+3
    print('Intensity midpoint in metres     n    Early     Late   Pooled')
    for label, surface, across, along, sign, line, a, b in lines:
        mask = ((along > a) & (along < b) & (abs(across-line) < .94)
                & (abs(y-surface) < .38))
        fits = []
        for keep in (mask & early, mask & ~early, mask):
            offset = midpoint((across[keep]-line)*sign,
                              along[keep]-(a+b)/2, intensity[keep])
            fits.append(line + sign*offset)
        print(f'{label:29s}{mask.sum():5d}', *(f'{v:8.3f}' if np.isfinite(v) else '      --' for v in fits))


def pitches(path, shot, box, lobby=False):
    # Scan several parallel transects in the roof's own coordinates.
    # The simulated seam repeat never enters this calculation.
    photo = next(p for p in MODEL['photos'] if p['code'] == shot)
    width, _, *intrinsics = photo['lens']
    camera = np.array(photo['pose'] + intrinsics)
    im = np.asarray(Image.open(path).convert('L'), dtype=float)
    a, b, c, d = box
    u, v = np.meshgrid(np.arange(a, b, .005), np.arange(c, d, .019))
    if lobby:
        x, z = u, v
        y = height(MODEL['westPlane'], u, v)
    else:
        x = AXIS['x'] + C*u + S*v
        z = AXIS['z'] - S*u + C*v
        y = height(MODEL['eastPlane'], u, v)
    points = np.column_stack([x.ravel(), y.ravel()-MODEL['datum'], z.ravel()])
    xy = PROJECT(camera, points) * im.shape[1] / width
    samples = map_coordinates(im, xy.T[::-1], order=1).reshape(u.shape)
    detail = samples - gaussian_filter1d(samples, 39, axis=1)
    hz = np.fft.rfftfreq(8192, d=.005)
    band = (hz > 1.9) & (hz < 3.2)
    found = []
    for rows in np.array_split(detail, 4):
        signal = rows * np.hanning(rows.shape[1])
        power = abs(np.fft.rfft(signal, 8192, axis=1)[:, band])
        peak = np.median(power, axis=0).argmax()
        found.append(1 / hz[band][peak])
    print(shot, 'lobby' if lobby else 'office', 'repeat in metres', np.round(found, 4))


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('tile', type=Path)
    parser.add_argument('--stairs', type=Path, help='Campus-Administration-Building-D.jpg')
    parser.add_argument('--panorama', type=Path, help='Upper-ASMSA-Campus-Panorama-scaled.jpg')
    args = parser.parse_args()
    check_edges(args.tile)
    if args.stairs:
        pitches(args.stairs, 'stairs', (1, 12, -4.92, 4.32))
        pitches(args.stairs, 'stairs', (-.93, 8.43, 30, 33), True)
    if args.panorama:
        pitches(args.panorama, 'panorama', (1, 12, -4.92, 4.32))
