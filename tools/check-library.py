"""Report the low roof and the step below the upper library windows.

Run with the unmodified 3DEP tile used for prepare-scan.py. The returns
constrain the stepped roof line, not the inside face of the glass.
"""
from argparse import ArgumentParser
from importlib import import_module
from pathlib import Path

import numpy as np


def report(path):
    read = import_module("prepare-scan").read
    x, z, h, _ = read(path, (-26.15, -4.35, -22.4, 4.35)).T
    print("X interval (m)       Count   Minimum  Median   Maximum (NAVD88 m)")
    low = (np.abs(z) < 4.35) & (h >= 220.40) & (h <= 221.40)
    boundaries = [-26.15, -24.50, -23.65, -23.35, -22.90, -22.40]
    for a, b in zip(boundaries, boundaries[1:]):
        values = h[low & (x >= a) & (x < b)]
        result = f"[{a:.2f}, {b:.2f}) {len(values):7}"
        if len(values):
            result += " " + " ".join(f"{v:8.3f}" for v in np.percentile(values, [0, 50, 100]))
        print(result)
    step = h[low & (x >= -23.35) & (x < -22.90)]
    print("Of those in the fourth strip,",
          np.count_nonzero((step >= 220.67) & (step <= 220.78)),
          "lie between 220.67 and 220.78 m.")


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("tile", type=Path, help="Path to 15SVU940190.laz")
    report(parser.parse_args().tile)
