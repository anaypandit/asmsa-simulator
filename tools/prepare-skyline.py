"""Extract approximate neighborhood roofs and wooded slopes from 2025 3DEP returns."""
from argparse import ArgumentParser
from hashlib import sha256
from importlib import import_module
from json import dumps
from pathlib import Path

import laspy
import numpy as np
from rasterio.features import shapes
from scipy import ndimage as ndi
from shapely.geometry import shape, box
from shapely import affinity

v = import_module("prepare-valley")
t = v.terrain
W, D = v.W, v.D
SHAPE = (D*4, W*4)


def returns(file, cache=None):
    if cache:
        key = sha256(file.read_bytes()).hexdigest()
        data = cache / f"{key}-{W}-{D}-2.npz"
        if data.exists():
            with np.load(data, allow_pickle=False) as record:
                return record['dsm'], record['multi'], record['count']
    dsm = np.full(SHAPE, -999, 'float32')
    multi = np.zeros(SHAPE, 'uint16')
    count = 0
    with laspy.open(file) as reader:
        crs = reader.header.parse_crs()
        if not crs or 'UTM zone 15N' not in crs.to_wkt() or 'NAVD88' not in crs.to_wkt():
            raise ValueError('Expecting 3DEP UTM 15N, NAVD88 in metres')
        total = 0
        for chunk in reader.chunk_iterator(1_000_000):
            total += len(chunk)
            a, b = np.asarray(chunk.x)-t.EAST, np.asarray(chunk.y)-t.NORTH
            x, z = a*t.C-b*t.S, -a*t.S-b*t.C
            valid = ((np.abs(x) < W) & (np.abs(z) < D) &
                     (np.asarray(chunk.classification) == 1) & (np.asarray(chunk.withheld)==0))
            if not valid.any():
                continue
            j = ((z[valid]+D)*2).astype('int32')
            k = ((x[valid]+W)*2).astype('int32')
            h = np.asarray(chunk.z[valid])-t.LEVEL
            np.maximum.at(dsm, (j,k), h)
            leaf = np.asarray(chunk.return_number[valid]) > 1
            np.add.at(multi, (j[leaf], k[leaf]), 1)
            count += len(h)
        if total != reader.header.point_count:
            raise ValueError('Truncated tile')
        print(f'{file.name} {total:,} returns, {count:,} unclassified in the study area', flush=True)
    if cache:
        cache.mkdir(exist_ok=True, parents=True)
        np.savez_compressed(data, dsm=dsm, multi=multi, count=count)
    return dsm, multi, count


def collect(files, cache=None):
    dsm = np.full(SHAPE, -999, 'float32')
    multi = np.zeros(SHAPE, 'float32')
    total = 0
    for file in files:
        surface, echoes, count = returns(file, cache)
        np.maximum(dsm, surface, out=dsm)
        multi += echoes
        if not count:
            raise ValueError(f'{file.name} does not intersect the study area')
        total += int(count)
    print(f'{total:,} returns used', flush=True)
    return dsm, multi


def inputs(tiles, aerial, clouds, cache=None):
    dsm, multiple = collect(clouds, cache)
    dem = v.sample_grid(*v.surface(tiles), *np.meshgrid(
        np.arange(-W,W,.5)+.25, np.arange(-D,D,.5)+.25))
    # Vegetation indices help distinguish roofing from the top of the canopy.
    bands = v.spectra(aerial, *np.meshgrid(np.arange(-W,W)+.5, np.arange(-D,D)+.5))
    r,g,b,nir = bands
    ndvi = (nir-r)/np.maximum(1,nir+r)
    green = (g-.4*r-.6*b)/np.maximum(35,g)
    vegetation = ndi.zoom(ndi.gaussian_filter(ndvi+.56*green,.72), 2, order=1)
    return dsm, multiple, dem, vegetation, bands


def roof_mask(dsm, multi, dem, vegetation):
    # Smooth single-return surfaces, including sloping roofs. The local
    # height range suppresses jagged tree crowns and overhead utility lines.
    nearby = ndi.maximum_filter(dsm, 3)
    smooth = ndi.median_filter(nearby, 3)
    jump = ndi.maximum_filter(smooth, 3)-ndi.minimum_filter(smooth, 3)
    density = ndi.uniform_filter((dsm>dem+2.1).astype('float32'), 5)
    echoes = ndi.gaussian_filter(multi, 1.8)
    stable = ((smooth>dem+2.25) & (jump<1.45) & (density>.45) &
              (vegetation<.17) & (echoes<1.45))
    # Avoid fusing distinct rooftops separated by a narrow alley.
    mask = ndi.binary_opening(ndi.binary_closing(stable, iterations=2), iterations=2)
    return mask


def clipped(poly, n=1.2):
    # Rectangular footprint when supported by the samples, simplified
    # outline elsewhere. Small gaps under overhanging trees are expected.
    p = affinity.affine_transform(poly, [.5,0,0,.5,-W,-D])
    p = p.buffer(.34, join_style='mitre').simplify(n, preserve_topology=True)
    rectangle = p.minimum_rotated_rectangle
    if p.area/rectangle.area > .839:
        return rectangle
    return p


def appearance(rgb):
    r,g,b = rgb
    return int(np.clip((g-40)/30, 0, 5)) + (6 if r>g*1.24 and r>b*1.33 else
                                               12 if g>r*1.1 and b>r else 0)


def section(poly, heights, x, z):
    # Determine whether a symmetric ridge explains more of the surface than
    # a simple flat roof. Return the eave and ridge heights plus ridge axis.
    corners = list(poly.minimum_rotated_rectangle.exterior.coords)
    low, high = np.percentile(heights,[6,96])
    mid = float(np.median(heights))
    flat = float(np.median(np.abs(heights-mid)))
    base = float(np.percentile(heights,66))
    result = [base,base,0,0,1]
    if high-low < .84 or high-low > 9:
        return result
    error = .74*flat
    for (a,b),(c,d) in zip(corners[:2],corners[1:3]):
        span = np.hypot(a-c,b-d)
        theta = np.arctan2(d-b,c-a)
        origin = (a+c)*.5*np.cos(theta)+(b+d)*.5*np.sin(theta)
        offset = np.abs((x*np.cos(theta)+z*np.sin(theta)-origin)/(span*.5))
        incline = np.maximum(0,1-offset)
        roof, slope = np.linalg.lstsq(np.c_[np.ones(len(x)),incline],
                                     np.clip(heights,low,high),rcond=None)[0]
        diff = np.median(np.abs(heights-roof-incline*slope))
        if diff<error and .85<slope<.56*span and diff<.57:
            error = diff
            result = [roof,roof+slope,theta,origin,span*.5]
    return result


def built(mask, dsm, dem, bands):
    labels, _ = ndi.label(mask)
    sizes = np.bincount(labels.ravel())
    parts = ndi.find_objects(labels)
    # These envelopes hold the separately modeled campus and its immediate
    # neighbors. Keep the automatic distant silhouettes outside those groups.
    excluded = [box(-191,-89,156,103), box(150,-99,204,82)]
    groups = []
    for geom, index in shapes(labels.astype('int32'), mask=mask):
        k = int(index)
        if sizes[k]<152:
            continue
        raw = shape(geom).buffer(0)
        if raw.geom_type != 'Polygon':
            continue
        p = clipped(raw)
        if p.geom_type != 'Polygon' or p.area<37 or p.minimum_rotated_rectangle.area>p.area*3:
            continue
        if any(p.intersection(b).area>.19*p.area for b in excluded):
            continue
        part = parts[k-1]
        j,i = np.nonzero((labels[part]==k)&(dsm[part] > dem[part]+2.05))
        j,i = j+part[0].start,i+part[1].start
        if len(i)<72:
            continue
        z,x = j*.5+.25-D,i*.5+.25-W
        heights = dsm[j,i]
        params = section(p, heights, x, z)
        if params[0] < np.percentile(dem[j,i],40)+1.85:
            continue
        rgb = np.median(bands[:3,j//2,i//2],axis=1)
        corners = np.array(p.exterior.coords)[:-1]
        groups.append([round(float(a),4 if n==2 else 2) for n,a in enumerate(params)] +
                      [appearance(rgb),np.round(corners,1).tolist()])
    return sorted(groups,key=lambda item:item[6][0])


def forest(dsm, multi, dem, vegetation, mask):
    # One summary per 4 m cell. Do not treat these samples as a tree count.
    cover = ndi.uniform_filter((dsm>dem+3).astype('float32'),7)
    leaf = ndi.gaussian_filter(multi, 3)
    roof = ndi.maximum_filter(mask, 9)
    high = ndi.gaussian_filter(ndi.maximum_filter(np.maximum(dsm-dem,0),5),1.75)
    good = ((vegetation>.06)&(leaf>.32) | (vegetation>.21)&(leaf>.11) |
            (leaf>1.95)) & (cover>.11) & ~roof & (high>4)
    def cells(a):
        return a.reshape(D//2,8,W//2,8).transpose(0,2,1,3).reshape(D//2,W//2,64)

    # Keep the local cover test, then locate the actual return clusters
    # in each patch. An unsupported max from the next patch can generate
    # a very tall silhouette over a wire or an empty strip of road.
    x,z = np.meshgrid(np.arange(-W,W,4)+2,np.arange(-D,D,4)+2)
    outside = (np.abs(x)>=206) | (np.abs(z)>=142)
    hits = (dsm>dem+3) & (dsm<dem+44) & ~mask
    tree = outside & cells(good).any(-1) & (cells(hits).sum(-1)>=6)
    blocks = cells(np.where(hits, dsm, -999))[tree]
    rank = np.argsort(blocks, axis=1, kind='stable')[:, -6:-1]
    top = np.take_along_axis(blocks, rank, axis=1).mean(axis=1)
    row = np.rint((rank//8).mean(axis=1)).astype(int)
    col = np.rint((rank%8).mean(axis=1)).astype(int)
    level = cells(dem)[tree][np.arange(len(col)),row*8+col]
    height = np.rint((top-level)*4).astype(int)
    usable = (height>=14) & (height<180)
    packed = np.zeros(x.shape,dtype='uint8')
    packed[tree] = np.where(usable, col+8*row+64*(height%2), 0)
    crowns = np.zeros_like(packed)
    crowns[tree] = np.where(usable, height//2, 0)
    return crowns,packed


def main():
    p = ArgumentParser(description=__doc__)
    p.add_argument('--tiles', type=Path, nargs=3, required=True)
    p.add_argument('--aerial', type=Path, nargs=2, required=True)
    p.add_argument('--clouds', type=Path, nargs=3, required=True)
    p.add_argument('--cache', type=Path, help="Optional cache of per-tile return grids")
    p.add_argument('--out', type=Path, default=Path('src/skyline-data.js'))
    args = p.parse_args()
    dsm,multi,dem,veg,bands = inputs(args.tiles,args.aerial,args.clouds,args.cache)
    mask = roof_mask(dsm,multi,dem,veg)
    shapes = built(mask,dsm,dem,bands)
    trees,centres = forest(dsm,multi,dem,veg,mask)
    args.out.write_text(
        '// Approximate silhouettes outside campus. 3DEP and USDA NAIP 2025. See docs/SURVEY.md.\n'
        'export const outlines = [\n'+''.join('  '+dumps(b)+',\n' for b in shapes)+']\n'
        f"export const woodland =\n  '{v.encode(trees)}'\n"
        f"export const centres =\n  '{v.encode(centres)}'\n", encoding='utf8')
    print(f'{len(shapes):,} neighborhood roof groups, {np.count_nonzero(trees):,} wooded cells, '
          f'{args.out.stat().st_size:,} bytes')


if __name__ == '__main__':
    main()
