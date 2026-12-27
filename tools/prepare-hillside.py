"""Extend the 0.5 m walking grid uphill over the 2025 greenhouse and clearing."""
from argparse import ArgumentParser
from importlib import import_module
from pathlib import Path

import numpy as np
from json import dumps
from scipy.ndimage import gaussian_filter, maximum_filter
from scipy.interpolate import griddata

v = import_module("prepare-valley")
t = v.terrain
LEFT, TOP = -432, -80


def cover(aerial):
    # Categorical surface tints over the clearing. A soft local average of
    # red, near infrared and visible greenness separates pale spoil, bare
    # soil, dry meadow, grass and tree cover on the same half-metre grid.
    x, z = np.meshgrid(np.arange(-400, -220, .5)+.25, np.arange(-60, 60, .5)+.25)
    r,g,b,nir = v.spectra(aerial,x,z)
    ndvi = (nir-r)/np.maximum(1,r+nir)
    green = (g - (.65*r+.35*b))/np.maximum(46,g)
    index = gaussian_filter(ndvi+.82*green, 1.09)
    return np.digitize(index,[-.135,-.08,-.032,.036,.1,.17,.24]).astype('uint8')


def brush_layer(x,z,height,tops):
    # A return close to the ground can be a trunk or a low branch.
    # Keep patches with horizontal spread below a stand of taller trees.
    # Estimate the patch centre from the observations rather than
    # assigning every shrub to the centre of the two-metre square.
    overhead = maximum_filter(tops,15)
    low = (height>.36) & (height<4.31)
    u,v = x[low]+424, z[low]+80
    row,col = (v*.5).astype(int),(u*.5).astype(int)
    bins = [[] for _ in range(112*80)]
    for i,a,b,h in zip(row*112+col,u,v,height[low]):
        bins[i].append((a,b,h))
    values=np.zeros((2,len(bins)),dtype='uint8')
    for i,group in enumerate(bins):
        if len(group)<4:
            continue
        a,b,h=np.array(group).T
        if (np.ptp(a)+np.ptp(b)<1.12 or np.percentile(h,15)>1.26 or
                overhead[int(b.mean()*2),int(a.mean()*2)]<5.1):
            continue
        values[0,i]=round(np.percentile(h,80)*10)
        values[1,i]=int((a.mean()%2)*8)+16*int((b.mean()%2)*8)
    print(f'{len(u):,} low observations, {np.count_nonzero(values[0]):,} patches with support near the ground')
    return values


def hillside_grove(tiles,dem,affine):
    scan = import_module('prepare-scan')
    bounds=(-424,-80,-200,80)
    pts=np.concatenate([scan.read(f,bounds) for f in tiles])
    x,z,h,_=pts.T
    height=h-t.LEVEL-v.sample_grid(dem,affine,x,z)
    # Suppress rooftop echoes on this small patch. At the clearing edge
    # favor peaks supported by a cluster of returns at multiple heights.
    ij=((z+80)*2).astype(int),((x+424)*2).astype(int)
    mx=np.zeros((320,448))
    np.maximum.at(mx,ij,height)
    dense=gaussian_filter((mx>2.9).astype(float),3)
    top=gaussian_filter(maximum_filter(mx,3),1.8)
    core=(top==maximum_filter(top,10)) & (top>3.1)
    row,col=np.indices(mx.shape)
    rest=(top>4.6)&(dense>.14)&(row%4==0)&(col%4==1)
    j,k=np.nonzero(core|rest)
    crown=[]
    for i in np.argsort(-top[j,k]-core[j,k]*35-dense[j,k]*6):
        a,b=k[i]*.5-423.75,j[i]*.5-79.75
        if a> -207 or a < -406 or abs(b)>70 or (a<-380 and b>33):
            continue
        if any((a-u)**2+(b-w)**2 < 4.1**2 for u,w,_,_ in crown):
            continue
        samples=mx[j[i]-4:j[i]+5,k[i]-4:k[i]+5]
        h=max(top[j[i],k[i]],np.quantile(samples,.94))
        if not 3.2<h<34:
            continue
        radius=np.clip(.25*h+1,1.4,6.3)
        if any((a-u)**2+(b-w)**2 < (.65*(radius+r))**2 for u,w,_,r in crown):
            continue
        crown.append([float(a),float(b),round(float(h),2),round(float(radius),2)])
    print(f'{len(pts):,} hillside observations, {len(crown)} vegetation candidates')
    raw = '[\n' + ''.join('  '+dumps(tree)+',\n' for tree in crown) + ']'
    return raw, v.encode(brush_layer(x,z,height,top))


def stockpiles(path):
    # Two relief patches for stockpiles removed by the bare-earth filter.
    # Preserve the surrounding DEM at the patch edges. No sample from the
    # small structure or from the trees enters either interpolation.
    scan = import_module("prepare-scan")
    points = scan.read(path,(-332,-16,-276,21))
    chunks=[]
    for left,top in [(-300,-15),(-326,1)]:
        x,z,h,_=points.T
        mask = (x>=left)&(x<=left+20)&(z>=top)&(z<=top+18)
        X,Z=np.meshgrid(np.arange(41)*.5+left, np.arange(37)*.5+top)
        raw = griddata((x[mask],z[mask]),h[mask],(X,Z),method='linear')
        # Heights below 216 m and overhead objects are excluded.
        if np.nanmax(raw)>227 or np.nanmin(raw)<216:
            raise ValueError('Unexpected surface inside the stockpile patch')
        chunks.append(np.where(np.isnan(raw), -20, raw-t.LEVEL))
    return t.encode(np.vstack(chunks),100)


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('tiles', nargs='+', type=Path, help='USGS OPR GeoTIFF files')
    parser.add_argument('--aerial', type=Path, required=True)
    parser.add_argument('--cloud', type=Path, required=True,nargs='+')
    parser.add_argument('--out', type=Path, default=Path('src/hillside-data.js'))
    args = parser.parse_args()
    x, z = np.meshgrid(np.arange(LEFT, -t.HALF_WIDTH + t.STEP, t.STEP),
                       np.arange(TOP, -TOP + t.STEP, t.STEP))
    # Interpolate in double precision like the main grid, including the
    # overlapping column. No extrapolation at the USGS tile boundary.
    heights, affine = v.surface(args.tiles)
    land = v.sample_grid(heights.astype('float64'), affine, x, z)
    patches=stockpiles(args.cloud[0])
    grove,brush=hillside_grove(args.cloud,heights,affine)
    tint=v.encode(cover([args.aerial]))
    args.out.write_text(
        '// Resampled March 2025 USGS bare-earth heights. See tools/prepare-hillside.py.\n'
        f'export const hillLeft = {LEFT}, hillTop = {TOP}\n'
        f"export const hillGrid =\n  '{t.encode(land, 100)}'\n"
        f"export const hillCover =\n  '{tint}'\n"
        f"export const upperCrowns = {grove}\n"
        f"export const lowGrowth =\n  '{brush}'\n"
        f"export const spoils =\n  '{patches}'\n", encoding='utf8')
    print(f'Hillside {land.size:,} samples, {args.out.stat().st_size:,} bytes')


if __name__ == '__main__':
    main()
