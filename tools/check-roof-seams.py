"""Measure the repeat on the main CIC roof in a local copy of the plaza photograph."""
from argparse import ArgumentParser
from importlib import import_module
from pathlib import Path
import json
import subprocess

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter1d, map_coordinates
from scipy.optimize import minimize_scalar

project = import_module("fit-views").project
ROOT = Path(__file__).resolve().parents[1]
STEP = 0.016


def strips(path):
    # Use the untextured, scan-fitted corners and the same camera as the
    # public viewpoint. No seam spacing or simulated texture enters the fit.
    source = """
    import {facets} from './src/roofs.js'
    import {datum} from './src/elevation.js'
    import {viewpoints} from './src/viewpoints.js'
    const panel=facets.find(p=>p.finish==='slate')
    const view=viewpoints.find(v=>v.code==='plaza')
    console.log(JSON.stringify([view,panel.vertices,datum]))
    """
    view, vertices, datum = json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", source], cwd=ROOT))
    a, b, _, c = np.array(vertices) - [0, datum, 0]
    x, z = b - a, c - a
    run = np.linspace(0.62, np.linalg.norm(x[[0, 2]]) - 0.645, 32)
    across = np.arange(0.64, np.linalg.norm(z[[0, 2]]) - 0.799, STEP)
    xyz = (a + np.outer(run, x / np.linalg.norm(x[[0, 2]]))[:, None, :]
           + np.outer(across, z / np.linalg.norm(z[[0, 2]])))
    w, h, *lens = view["lens"]
    uv = project(view["pose"] + lens, xyz) / [w, h]
    with Image.open(path) as image:
        if abs(image.width / image.height - w / h) > 0.002 or image.width < 1800:
            raise ValueError("Use the original uncropped, high-resolution CIC plaza photo.")
        ij = (uv * image.size - 0.5).transpose(2, 0, 1)[::-1]
        rgb = np.asarray(image.convert("RGB")).transpose(2, 0, 1)
        return np.mean([map_coordinates(ch, ij, order=1) for ch in rgb], axis=0)


def fit(group):
    # Remove low-frequency shading. Take the median amplitude across eight
    # lines so a single stain or bright specular highlight has little weight.
    residual = group - gaussian_filter1d(group, 0.155 / STEP)
    rows = residual / np.maximum(1, np.std(residual, axis=1))[:, None]
    x = np.arange(rows.shape[1]) * STEP

    def power(period):
        return np.median(abs(rows @ np.exp(2j * np.pi * x / period))) / len(x)

    periods = np.arange(0.2, 1.1, 0.001)
    best = periods[np.argmax([power(v) for v in periods])]
    return minimize_scalar(lambda v: -power(v), bounds=(best - 0.001, best + 0.001),
                           method="bounded").x


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("photo", type=Path)
    image = strips(parser.parse_args().photo)
    values = np.array([fit(group) for group in np.array_split(image, 4)])
    print("Four bands, metres", values.round(4))
    print(f"Median {np.median(values):.4f} m, {np.median(values) / 0.0254:.2f} in")
    print("Model comparison only. The camera fit introduces shared scale error.")


if __name__ == "__main__":
    main()
