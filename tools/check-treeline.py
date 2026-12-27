"""Compare the visible ridge in the full-frame Over the rooftops view and a local reference."""
from argparse import ArgumentParser
from pathlib import Path

import numpy as np
from PIL import Image


def sky_edge(file, columns):
    with Image.open(file) as im:
        if abs(im.width / im.height - 1.5) > .003:
            raise ValueError('Use a full, uncropped 3:2 image without controls')
        red, green, blue = np.asarray(im.convert('RGB'), dtype='int16').transpose(2, 0, 1)
    h, w = blue.shape
    # A small majority filter ignores thin stray twigs. At each column
    # take the median across a 1.8 percent strip to reduce leaf noise.
    sky = (blue >= green - 3) & (blue > red + 4) & (blue > 94)
    padded = np.pad(sky, ((1, 1), (2, 2)), mode='symmetric')
    cells = np.lib.stride_tricks.sliding_window_view(padded,(3,5))
    threshold = cells.sum(axis=(-1,-2))<8
    heights = np.argmax(threshold, axis=0)
    if not threshold.any(axis=0).all():
        raise ValueError('Every column should include land')
    samples = [np.median(heights[round(w*(x-.009)):round(w*(x+.009))]) for x in columns]
    return np.rint(np.array(samples)*1000/h).astype(int)


def main():
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('reference', type=Path, help='ASMSA Campus-Administration-Building-E.jpg')
    parser.add_argument('render', type=Path, nargs='+', help='Simulator renders with the reference framing')
    args=parser.parse_args()
    # The rightmost quarter includes a close branch. The central peak
    # is clipped by the top of the photograph. Exclude both.
    u = np.arange(1, 16)/20
    reference = sky_edge(args.reference,u)
    keep = reference > 0
    print('Columns, % of width:', np.rint(u[keep]*100).astype(int))
    print('Photo rows / 1000:  ', reference[keep])
    for path in args.render:
        rows = sky_edge(path,u)
        error = abs(reference-rows)[keep]
        print(path.name, rows[keep], f'median {np.median(error):.1f}, max {error.max()} px')
    print('Image-space check only. Framing, season, foreground branches and lighting affect these values.')


if __name__=='__main__':
    main()
