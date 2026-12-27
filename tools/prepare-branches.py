"""Cluster selected USGS returns for the open-grown campus trees.

Run with the original central LAZ. The masks and stem positions are
interpretations of the return profiles. Aerial data rarely reaches the stem.
Only the clump centers and scatter represent individual groups of returns.
"""
from argparse import ArgumentParser
from importlib import import_module
from json import dumps
from pathlib import Path

import laspy
import numpy as np
from scipy.spatial import cKDTree

terrain = import_module('prepare-terrain')
LEVEL = terrain.LEVEL
C, S = np.cos(0.1165), np.sin(0.1165)


def points(path):
    blocks = []
    with laspy.open(path) as f:
        for chunk in f.chunk_iterator(1_000_000):
            east = np.asarray(chunk.x)-terrain.EAST
            north = np.asarray(chunk.y)-terrain.NORTH
            h = np.asarray(chunk.z)
            x = east*terrain.C - north*terrain.S
            z = -east*terrain.S - north*terrain.C
            take = ((x > -26) & (x < 170) & (z > -90) & (z < 105)
                    & (h > 193) & (h < 237) & (chunk.classification == 1))
            if np.any(take):
                blocks.append(np.stack((x[take], z[take], h[take]), axis=1))
    return np.concatenate(blocks)


def clusters(samples, count, radius=1.575):
    # Deterministic farthest-point initialization, then centroid relaxation.
    # At the edge of a crown a lone return could just as easily be a pole.
    distance, _ = cKDTree(samples).query(samples, k=4)
    samples = samples[distance[:, -1] < 1.08]
    assert len(samples) >= count
    center = np.mean(samples, axis=0)
    d = np.full(len(samples), np.inf)
    centers = []
    for _ in range(count):
        center = samples[np.sum((samples-center)**2, axis=1).argmin()]
        centers.append(center)
        d = np.minimum(d, np.sum((samples-center)**2, axis=1))
        center = samples[d.argmax()]
    centers = np.array(centers)
    for _ in range(14):
        labels = cKDTree(centers).query(samples)[1]
        new = np.array([samples[labels == i].mean(axis=0) for i in range(count)])
        if np.array_equal(new, centers):
            break
        centers = new
    # A half-width for rendering leaf groups, from the 80th percentile
    # horizontal and vertical spread. The margin fills sparse winter gaps.
    result = []
    for i, center in enumerate(centers):
        delta = samples[labels == i] - center
        spread = np.percentile(np.linalg.norm(delta, axis=1), 80)
        r = np.clip(spread + .26, .46, radius)
        x, z, y = center
        result.append([x, z, y-LEVEL, r])
    return np.array(sorted(result, key=lambda a: a[2])), len(samples)


def groups(p):
    x, z, y = p.T
    # Regions around the five lawn trees. Separate the two close crowns.
    for i, (a, b, r, bottom, n) in enumerate([
        (15.98, -21.05, 3.52, 208.68, 37),
        (24.02, -10.13, 3.39, 208.47, 27),
        (25.92, -4.18, 3.41, 208.46, 30),
        (26.07, 3.73, 3.83, 208.08, 49),
        (23.54, 11.02, 3.84, 208.19, 41),
    ]):
        k = (np.hypot(x-a, z-b) < r) & (y > bottom) & (y < 214.24)
        if i == 1:
            k &= z < -7.14 - .25*(x-25)
        if i == 2:
            k &= z >= -7.14 - .25*(x-25)
        yield 'court'+str(i), a, b, p[k], n

    # The largest crown on the academic plaza leans across the path.
    # The smaller crown meets it to the southeast. Assigning the overlap
    # is approximate. Keep the wall and covered drive out of the mask.
    u = (x-104)*C - (z-51)*S
    v = (x-104)*S + (z-51)*C
    plaza = (u > 1.885) & (v > 8.59) & (u < 14.52) & (v < 21.384)
    plaza &= (y > 199.39) & (y < 208.77)
    divide = 8.51 + (v-14.3)*.041 + (y-201.5)*.23
    for label, a, b, k, n in [
        ('plaza', 7.231, 12.253, plaza & (u < divide), 82),
        ('plazaSide', 13.164, 12.093, plaza & (u >= divide), 48),
        ('plazaBed', 15.744, 12.12,
            (u >= 13.78) & (u < 18) & (v > 9.67) & (v < 15.32)
            & (y > 196.485) & (y <= 199.39), 21),
    ]:
        yield label, 104 + C*a + S*b, 51 - S*a + C*b, p[k], n

    # Two different profiles on the Whittington hillside. The first
    # overhangs a small curved block planter. The second forks above
    # the east lawn and reaches over Pine. Exclude the long hedge and
    # wall at ~197 m, the street furniture and the wires above Pine.
    east = ((u > 25.883) & (x < 141.54) & (z > 39.36) & (z < 50.654)
            & (y > 196.938) & (y < 211.15))
    east &= ((x > 131.8) | (y > 198.4) | (z < 43.12))
    yield 'planter', 135.817, 46.284, p[east], 126
    pine = ((x > 119.256) & (x < 142.248) & (z > 16.459) & (z < 38.312)
            & ((u > 25.984) | (v < -13.53)) & (y > 197.43) & (y < 213.67))
    pine &= (x < 137.6) | (y > 198.1) | (z < 30.51)
    yield 'pineCorner', 133.049, 28.627, p[pine], 256

    # Narrow crown growing beside the drop to the old service road.
    edge = (x > 53.4) & (x < 58.057) & (z > 2.47) & (z < 8.02)
    edge &= (y > 206.84) & (y < 211.78)
    yield 'service', 56.18, 5.927, p[edge], 23

    # The open-grown tree on the Whittington Place island casts a
    # continuous shadow on the Avenue. The two lower peaks at either
    # edge are excluded where they fall beneath the main crown.
    island = (x > 152.17) & (x < 169.71) & (z > -31.18) & (z < -13.64)
    island &= (y > 194.23) & (y < 209.143)
    island &= (x > 158.31) | (y > 199.01) | ((z > -26.24) & (z < -18.48))
    yield 'island', 161.784, -24.574, p[island], 164

    # On the steep bank, normalizing heights to the ground below each
    # branch moves peaks downhill. Split the stand by absolute height
    # and horizontal proximity to the high points. Stem estimates
    # also use the two fall 2024 views across the Administration roof.
    pines = (x > -23.35) & (x < -2.15) & (z > 29.5) & (z < 46.72)
    pines &= (y > 214.87) & (y < 228.05)
    tops = [(-19.75, 35.75), (-16.25, 40.25), (-12.25, 40.75), (-7.25, 40.25)]
    stand = p[pines]
    distance, nearest = cKDTree(tops).query(stand[:, :2])
    stems = [(-19.51, 35.93, 68), (-16.19, 39.57, 71),
             (-11.69, 39.51, 55), (-7.72, 40.488, 83)]
    for i, (a, b, n) in enumerate(stems):
        k = (nearest == i) & (distance < 5.89)
        yield 'stand'+str(i), a, b, stand[k], n

    # Lower foliage behind the courtyard flags. The higher stand above
    # stops at 214.87 m. The December view has a second layer on the
    # bank. Fit this separately so the upper envelope does not move.
    below = (x > -12.65) & (x < -5.1) & (z > 35.28) & (z < 42.85)
    below &= (y > 209.85) & (y <= 214.87)
    yield 'flagBank', -10.13, 38.641, p[below], 32

    # Two overlapping crowns on the opposite hillside. The western
    # peak overhangs a clearing in the lower returns. The trunk is
    # uncertain. Keep the sightline from the October 2024 photo open.
    hill = (x > -24) & (x < -10.25) & (z > 89.33) & (z < 102.07)
    hill &= (y > 220.8) & (y < 236.37)
    west = x < -16.27 + .079*(y-226) - .16*(z-95.8)
    yield 'overlook', -16.239, 95.612, p[hill & west], 83
    yield 'overlookSide', -15.115, 97.46, p[hill & ~west], 85


def prepare(cloud):
    lines = ['// Generated by tools/prepare-branches.py. Local centimetres.',
             'export const groves = {']
    for key, a, b, p, n in groups(cloud):
        centers, used = clusters(p, n, 2.157 if key in ('island', 'pineCorner') else 1.575)
        packed = np.rint(centers*100).astype('int32')
        data = [round(a, 3), round(b, 3), packed.ravel().tolist()]
        lines.append('  '+key+': '+dumps(data, separators=(',', ':'))+',')
        print(key, used, 'returns', n, 'clusters')
    lines.extend(['}', ''])
    return '\n'.join(lines)


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('laz')
    parser.add_argument('--output', type=Path, default=Path('src/branches-data.js'))
    args = parser.parse_args()
    args.output.write_text(prepare(points(args.laz)))
