"""Refit pinhole cameras from annotated exterior views and check held-out points.

Run with the optional packages listed in tools/requirements.txt. The controls
live in docs/view-control.csv. Source images and network access are not needed.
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


def fit(name, points):
    initial, scale, weight = SETTINGS[name]

    def residual(p):
        delta = project(p, points[:, :3]) - points[:, 3:]
        return np.r_[delta.ravel(), weight * (p - initial) / scale]

    result = least_squares(residual, initial, loss="soft_l1", f_scale=3, max_nfev=2500)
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
        missing = []
        for i, row in enumerate(points):
            other = np.delete(points, i, axis=0)
            prediction = project(fit(name, other), row[:3])
            missing.append(np.linalg.norm(prediction - row[3:]))
        # Each reference width is twice the initial principal x.
        width = SETTINGS[name][0][7] * 2
        errors.extend(100 * np.array(missing) / width)
        print("  Held out, median / p90 / max px", np.percentile(missing, [50, 90, 100]).round(2))
    print(len(errors), "held out, median / p90 / max % of width", np.percentile(errors, [50, 90, 100]).round(3))


if __name__ == "__main__":
    run()
