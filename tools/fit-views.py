"""Refit pinhole cameras from annotated exterior views and check held-out points.

Run with the optional packages listed in tools/requirements.txt. The controls
live in docs/view-control.csv and docs/east-control.csv. Neither source images
nor network access are required.
Output is diagnostic. No code, artwork or survey data is overwritten.
"""

import csv
from pathlib import Path

import numpy as np
from scipy.optimize import least_squares


# Each row contains rough starting values, scales for a soft penalty on large
# deviations, and its weight in pixels. These scales are modeling choices,
# not measured precision. Pose is (x, height above datum, z, yaw, tilt, roll)
# followed by (focal length, principal x, principal y) in reference pixels.
SETTINGS = {
    "courtyard": (
        [22, 1.45, -16, -0.75, 0.24, 0, 620, 465, 310],
        [14, 0.32, 13, 0.32, 0.20, 0.025, 44, 30, 30], 2,
    ),
    "clock": (
        [35, 1.62, -4, -0.434, -0.075, 0.001, 762, 490, 326.5],
        [13, 0.33, 12, 0.35, 0.18, 0.02, 54, 30, 36], 5,
    ),
    "stairs": (
        [68, 11.4, -8, -0.963, -0.16, 0, 1822, 465, 310.5],
        [15, 3, 15, 0.33, 0.16, 0.01, 77, 18, 20], 4,
    ),
    "pine": (
        [50, -3.35, 56, -2.2, 0.134, 0, 883, 490, 326.5],
        [20, 0.9, 15, 0.33, 0.16, 0.02, 44, 24, 36], 3,
    ),
    "cic": (
        [157, -11.95, 54, -0.645, 0.012, 0, 642, 400, 800 / 3],
        [13, 0.19, 15, 0.42, 0.12, 0.015, 123, 9, 76], 3,
    ),
    # Keep the panorama near the open corner of the old wing so the
    # nearby parapet does not eclipse the court. This is a framing
    # constraint only. Its scale says nothing about survey precision.
    "panorama": (
        [41.9, 17.46, 30.66, -2.21, -0.19, 0, 324, 512, 162],
        [0.04, 0.048, 0.04, 0.12, 0.12, 0.02, 24, 17, 66], 4,
    ),
    "court": (
        [-99, 9.95, -13.5, 1.535, 0.038, 0, 671, 440.5, 309],
        [9, 0.5, 10, 0.34, 0.12, 0.023, 98, 23, 84], 4,
    ),
    "plaza": (
        [187, 51, 78, -1.42, -0.76, -0.04, 919, 455, 307.5],
        [20, 22, 21, 0.21, 0.15, 0.04, 202, 42, 52], 3,
    ),
    # Keep the first eye just off the south wall, with enough room
    # for the trailing camera when stepping into the walking view.
    "patio": (
        [-50., 8.65, 11.2, 2.24, .005, 0, 780, 750, 773],
        [.93, .145, .037, .24, .016, .003, 105, 136, 113], 4,
    ),
    "shades": (
        [-46.5, 8.67, 8.87, 2.59, .002, -.001, 783, 433.75, 909],
        [1.1,.131, .451, .28, .009,.004,146,105,142], 4,
    ),
    "arrival": (
        [21, -4.83, 64, 3.48, .25, 0, 601, 512, 384],
        [6, 1., 6, .31, .16, .025, 117, 22, 25], 4,
    ),
    "overlook": (
        [-26, 9, 109, 2.75, -.018, 0, 2920, 750, 500],
        [11, 10, 13, .3, .08, .02, 65, 18, 21], 4,
    ),
}


def project(camera, xyz):
    x, y, z, yaw, tilt, roll, f, cx, cy = camera
    s, c = np.sin(yaw), np.cos(yaw)
    right = np.array([-c, 0, s])
    front = np.array([s * np.cos(tilt), np.sin(tilt), c * np.cos(tilt)])
    up = np.cross(right, front)
    axes = np.array([
        right * np.cos(roll) + up * np.sin(roll),
        right * np.sin(roll) - up * np.cos(roll),
        front,
    ])
    local = (xyz - [x, y, z]) @ axes.T
    return [cx, cy] + f * local[..., :2] / local[..., 2:]


# Visible pavement edges in Campus-Administration-Building-C.jpg. Use the
# central walk and both edges of the diagonal path. Each record contains
# 3D edge samples, image columns and the observed edge row in each column.
# Project a line through the samples so the fit does not assume which part
# of a featureless strip of concrete corresponds to an individual pixel.
CLOCK_EDGES = [
    (
        np.array(
            [
                [16.0108, -0.1009, 0.8604],
                [19.0031, -0.097, 0.8586],
                [21.9954, -0.0957, 0.8568],
                [25.9852, -0.0966, 0.8543],
            ]
        ),
        np.array([339, 382, 429, 501, 572, 653, 717, 755, 815, 887, 967]),
        np.array([647, 646, 643, 638, 633, 628, 625, 623, 619, 616, 611]),
    ),
    (
        np.array(
            [
                [12.0199, -0.2119, 9.2364],
                [13.9991, -0.2744, 10.5861],
                [16.001, -0.3347, 12.0234],
                [18.0185, -0.3837, 13.3059],
                [19.016, -0.4031, 13.962],
                [19.9785, -0.4164, 14.6278],
                [21.0065, -0.4191, 15.3371],
            ]
        ),
        np.array([490, 558, 626, 694, 762, 830, 898, 966]),
        np.array([507, 508, 509, 510, 511, 512, 513, 514]),
    ),
    (
        np.array(
            [
                [12.0041, -0.185, 7.1178],
                [13.9801, -0.2414, 8.4326],
                [15.9795, -0.3048, 9.8505],
                [17.9771, -0.3605, 11.2],
                [19.0117, -0.3845, 11.8577],
                [20.0145, -0.4033, 12.5187],
                [20.9769, -0.4164, 13.1845],
            ]
        ),
        np.array([490, 558, 626, 694, 762, 830, 898, 966]),
        np.array([513, 513, 516, 517, 518, 519, 521, 522]),
    ),
]


def clock_ground(p):
    errors = []
    for path, columns, marks in CLOCK_EDGES:
        line = project(p, path)
        order = line[:, 0].argsort()
        predicted = np.interp(columns, line[order, 0], line[order, 1])
        errors.extend(predicted - marks)
    return np.array(errors)


# Marked jambs and horizontal members on the east elevation.
# Model coordinates and crop sizes are also checked in the JS test.
def east_windows():
    xyz, axes, target = [], [], []

    def add(z, y, axis, pixel):
        xyz.append([-9.48, y-206, z])
        axes.append(axis)
        target.append(float(pixel))

    path = Path(__file__).resolve().parents[1] / 'docs' / 'east-control.csv'
    with path.open() as f:
        for row in csv.DictReader(f):
            z, width, top, base = (float(row[key+'_m']) for key in ('z', 'width', 'head', 'sill'))
            mid = (base+top)/2
            add(z+width/2, mid, 0, row['left_px'])
            add(z-width/2, mid, 0, row['right_px'])
            for part in ('head', 'sill', 'rail'):
                if row[part+'_px']:
                    add(z, float(row[part+'_m']), 1, row[part+'_px'])
    return np.array(xyz), np.array(axes), np.array(target)


EAST = east_windows()


def panorama_windows(p):
    xyz, axes, target = EAST
    full = project(p, xyz)*[3742/1024, 1500/410.4]
    crop = (full-[1280, 197])*(973/1154)
    return crop[np.arange(len(target)), axes] - target


def fit(name, points, omitted=None):
    initial, scale, weight = SETTINGS[name]
    start = initial
    if name == "clock":
        # The four bright lamp centers, 25 to 28 in the table, can be
        # located more reliably than partly screened masonry corners.
        gains = np.ones(len(points) + int(omitted is not None))
        gains[24:28] = 2.5
        if omitted is not None:
            gains = np.delete(gains, omitted)
        start = [22, 1.55, -5, -0.266, 0.08, 0.01, 860, 535, 326]

    def residual(p):
        delta = project(p, points[:, :3]) - points[:, 3:]
        error = delta.ravel()
        if name == "clock":
            error = np.r_[(delta * gains[:, None]).ravel(), 0.8 * clock_ground(p)]
        if name == "panorama":
            # The jamb and rail lines are better resolved in the original
            # than roof corners hidden by trees. Use half a reference
            # pixel per crop pixel, including in the leave-one-out runs.
            error = np.r_[error, 0.5 * panorama_windows(p)]
        return np.r_[error, weight * (p - initial) / scale]

    result = least_squares(residual, start, loss="soft_l1", f_scale=3, max_nfev=2500)
    if not result.success:
        raise RuntimeError(result.message)
    return result.x


def run():
    controls = {k: [] for k in SETTINGS}
    with (Path(__file__).resolve().parents[1] / "docs" / "view-control.csv").open() as f:
        rows = csv.reader(f)
        next(rows)
        for name, seq, *values in rows:
            assert int(seq) == len(controls[name]) + 1
            controls[name].append(list(map(float, values)))

    errors = []
    for name, values in controls.items():
        points = np.array(values)
        solution = fit(name, points)
        print(name, "pose and intrinsics", solution.round(5).tolist())
        if name == "panorama":
            windows = panorama_windows(solution.round(5))
            print("  East crop, RMS / max px",
                  np.round([np.sqrt(np.mean(windows**2)), np.max(abs(windows))], 3))
        missing = []
        for i, row in enumerate(points):
            other = np.delete(points, i, axis=0)
            prediction = project(fit(name, other, i), row[:3])
            missing.append(np.linalg.norm(prediction - row[3:]))
        # Each reference width is twice the initial principal x.
        width = SETTINGS[name][0][7] * 2
        errors.extend(100 * np.array(missing) / width)
        print("  Held out, median / p90 / max px", np.percentile(missing, [50, 90, 100]).round(2))
    print(len(errors), "held out, median / p90 / max % of width", np.percentile(errors, [50, 90, 100]).round(3))


if __name__ == "__main__":
    run()
