"""Compare the simulator roof planes to USGS first returns. See docs/SURVEY.md."""
from argparse import ArgumentParser
from pathlib import Path
import csv
import json
import subprocess

import laspy
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
# Use the JS frame and the exact roof surfaces consumed by the renderer.
program = """
import {east,north,cos} from './src/survey-data.js'
import {facets} from './src/roofs.js'
console.log(JSON.stringify({east,north,cos,facets}))
"""
model = json.loads(subprocess.check_output(
    ['node', '--input-type=module', '-e', program], cwd=ROOT))
C = model['cos']
S = np.sqrt(1-C*C)
WEST, TOP, EAST, BOTTOM = -96, -96, 161, 116
STEP = .5
WIDTH, HEIGHT = int((EAST-WEST)/STEP), int((BOTTOM-TOP)/STEP)


def read_cloud(path):
    """Keep the highest non-noise first return per half-metre square."""
    grid = np.full((HEIGHT*WIDTH, 4), -np.inf)
    count = 0
    points = []
    with laspy.open(path) as file:
        for data in file.chunk_iterator(1_000_000):
            count += len(data)
            e = np.asarray(data.x) - model['east']
            n = np.asarray(data.y) - model['north']
            x, z = C*e-S*n, -S*e-C*n
            m = ((x >= WEST) & (x < EAST) & (z >= TOP) & (z < BOTTOM)
                 & (np.asarray(data.return_number) == 1)
                 & ~np.isin(np.asarray(data.classification), [7, 18])
                 & ~np.asarray(data.withheld, dtype=bool))
            if not np.any(m):
                continue
            x, z = x[m], z[m]
            y = np.asarray(data.z)[m]
            points.append(np.c_[x, z, y])
            k = ((x-WEST)/STEP).astype(int) + WIDTH*((z-TOP)/STEP).astype(int)
            # Deterministic tie break independent of the processing block size.
            ids = np.arange(len(k))
            choice = np.lexsort((ids, -y, k))
            select = choice[np.r_[True, np.diff(k[choice]) != 0]]
            v = select[y[select] > grid[k[select], 0]]
            grid[k[v]] = np.c_[y[v], x[v], z[v], np.asarray(data.point_source_id)[m][v]]
        if count != file.header.point_count:
            raise ValueError('Incomplete point cloud')
    print(f'{count:,} returns read, {np.isfinite(grid[:,0]).sum():,} populated cells in reference crop')
    return grid, np.concatenate(points)


def project(x, z):
    """Intersect a vertical ray with each convex surface, keeping the top hit."""
    pred = np.full(x.shape, -np.inf)
    panel = np.full(x.shape, -1, int)
    for i, surface in enumerate(model['facets']):
        vertices = np.array(surface['vertices'])
        u, h, v = vertices.T
        candidates = np.nonzero((x >= u.min()) & (x <= u.max())
                                & (z >= v.min()) & (z <= v.max()))[0]
        if not len(candidates):
            continue
        # Both clockwise and counterclockwise loops occur at mirrored wings.
        edges = ((x[candidates, None] - u)*np.diff(v, append=v[0])
                 - (z[candidates, None] - v)*np.diff(u, append=u[0]))
        ids = candidates[(edges.min(axis=1) >= -1e-7) | (edges.max(axis=1) <= 1e-7)]
        M = np.c_[u, v, np.ones_like(u)]
        params, _, rank, _ = np.linalg.lstsq(M, h, rcond=None)
        if rank < 3 or np.max(abs(M @ params - h)) > .001:
            raise ValueError('Degenerate or non-planar surface ' + str(i))
        y = x[ids]*params[0] + z[ids]*params[1] + params[2]
        top = y > pred[ids]
        panel[ids[top]] = i
        pred[ids[top]] = y[top]
    return pred, panel


def metrics(name, err):
    a = np.abs(err)
    return [name, len(err), f'{np.median(err):.3f}', f'{np.median(a):.3f}',
            f'{np.percentile(a,90):.3f}', f'{np.mean(a <= .25)*100:.1f}',
            f'{np.mean(a <= 1)*100:.1f}']


def cross_sections():
    """Generate approximately 1 m stations on exposed plan-view outlines."""
    # Using the union prevents internal seams and layered parapet tops
    # from being misreported as independent exterior edges.
    from shapely import Polygon, contains_xy, get_parts, union_all
    outlines = [Polygon(np.array(f['vertices'])[:, [0, 2]])
                for f in model['facets']]
    outline = union_all(outlines, grid_size=.001)
    for component in get_parts(outline):
        for ring in [component.exterior, *component.interiors]:
            coords = np.array(ring.simplify(.02).coords)
            for a, b in zip(coords, coords[1:]):
                length = np.linalg.norm(b-a)
                if length < 1.2:
                    continue
                tangent = (b-a)/length
                normal = tangent[::-1] * [-1, 1]
                if contains_xy(outline, *((a+b)/2 + normal*.08)):
                    normal *= -1
                for s in np.linspace(.56, length-.56, int(length-.1)):
                    yield [*(a+tangent*s), *normal]


def check_edges(points, names, out):
    """Diagnostic distance to the last plausible roof echo along each normal.

    The point cloud is not a survey of the actual drip line. Sparse scan
    patterns tend to end short of it, and tree branches, wall feedback and
    decorative returns can extend past it. Keep the signed bias visible.
    """
    from scipy.spatial import cKDTree
    xy, h = points[:, :2], points[:, 2]
    stations = np.array(list(cross_sections()))
    x, z, nx, nz = stations.T
    heights, panels = project(x-.12*nx, z-.12*nz)
    _, across = project(x+1.2*nx, z+1.2*nz)
    nearby = cKDTree(xy).query_ball_point(stations[:, :2], 2.2)
    offsets = np.full(len(stations), np.nan)
    groups = np.where(panels == -1, 'Unassigned', names[panels])
    for i, ids in enumerate(nearby):
        if panels[i] < 0 or across[i] >= 0 or len(ids) < 3:
            continue
        delta = xy[ids] - stations[i, :2]
        normal = delta @ stations[i, 2:4]
        tangent = delta @ [-nz[i], nx[i]]
        compatible = ((abs(tangent) < .55) & (abs(normal) <= 2)
                      & (abs(h[ids]-heights[i]) <= .78))
        band = np.sort(normal[compatible])
        if len(band) < 3 or band[-1]-band[-2] > .55:
            continue
        offsets[i] = band[-1]

    rows = [['roof_group', 'stations', 'accepted', 'median_signed_m',
             'median_absolute_m', 'p90_absolute_m', 'within_0.25_m_pct',
             'within_1_m_pct']]
    for name in [*dict.fromkeys(groups), 'All outlines']:
        m = (groups == name) if name != 'All outlines' else np.ones(len(x), bool)
        ok = m & np.isfinite(offsets)
        stats = metrics(name, offsets[ok]) if ok.any() else [name, 0] + ['']*5
        rows.append([name, m.sum(), *stats[1:]])
    with (out/'roof-edges.csv').open('w', encoding='utf8', newline='') as f:
        csv.writer(f, lineterminator='\n').writerows(rows)
    print(*rows[-1])



def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='USGS 15SVU940190 LAZ')
    parser.add_argument('--out', type=Path, default=ROOT/'docs')
    parser.add_argument('--panels', action='store_true')
    opts = parser.parse_args()
    grid, points = read_cloud(opts.source)
    h, x, z, swath = grid.T
    exists = np.isfinite(h)
    predicted, ids = project(x, z)
    ok = (ids >= 0) & exists
    residual = np.zeros_like(x)
    residual[ok] = predicted[ok] - h[ok]
    names = np.array([a['group'] for a in model['facets']])
    groups = names[ids]
    rows = [['roof_group', 'cells', 'median_signed_m', 'median_absolute_m',
             'p90_absolute_m', 'within_0.25_m_pct', 'within_1_m_pct']]
    for key in dict.fromkeys(names):
        rows.append(metrics(key, residual[ok & (groups == key)]))
    rows.append(metrics('All modeled surfaces', residual[ok]))
    opts.out.mkdir(parents=True, exist_ok=True)
    with (opts.out/'roof-fit.csv').open('w', encoding='utf8', newline='') as f:
        csv.writer(f, lineterminator='\n').writerows(rows)
    for row in rows:
        print(*row)
    for n in np.unique(swath[ok]):
        print(*metrics(f'Swath {n:.0f}', residual[ok & (swath == n)]))
    check_edges(points, names, opts.out)
    if opts.panels:
        for i, group in enumerate(names):
            if (ids == i).any():
                print(*metrics(f'{i} {group}', residual[ids == i]))
            else:
                print('No observed samples', i, group)
    # Draw the observed surface as a gray relief, then color each matched
    # square by absolute discrepancy. No photograph or map tile is involved.
    alt = h.reshape(HEIGHT, WIDTH)
    from scipy.ndimage import distance_transform_edt, gaussian_filter
    nearest = distance_transform_edt(~np.isfinite(alt), return_distances=False,
                                     return_indices=True)
    smooth = gaussian_filter(alt[tuple(nearest)], .8)
    dz, dx = np.gradient(smooth, STEP)
    shade = (.55*(dx+dz)+.72)/np.sqrt(1+dx*dx+dz*dz)
    gray = np.clip(42+42*shade+(smooth-198)*.94, 23, 139)
    canvas = np.clip(gray.reshape(-1,1)*[.77,.91,1.08], 0, 255).astype('uint8')
    a = abs(residual)
    canvas[ok & (a <= .1)] = [82,204,179]
    canvas[ok & (a > .1)] = [173,219,162]
    canvas[ok & (a > .25)] = [255,196,79]
    canvas[ok & (a > 1.)] = [233,100,84]
    pic = Image.fromarray(canvas.reshape(HEIGHT, WIDTH, 3))
    pic.resize((WIDTH*3, HEIGHT*3), Image.Resampling.NEAREST).save(
        opts.out/'roof-fit.png', optimize=True)


if __name__ == '__main__':
    main()
