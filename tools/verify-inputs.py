"""Check local spatial inputs against the December 2026 reference set."""
import argparse
import hashlib
import json
from pathlib import Path

import rasterio
from rasterio.windows import from_bounds


def aerial(file):
    # Compare only the 4-band pixel windows used for the simulation. The
    # distribution may be a full source tile or an aligned lossless crop.
    with rasterio.open(file) as src:
        if src.crs.to_epsg() != 26915 or src.count != 4:
            raise ValueError(f'Expected 4-band NAIP in UTM 15N at {file}')
        footprints = {
            'city-sw.tif': (493729.8, 3818820.6, 494278.8, 3820700.4),
            'city-se.tif': (494250.6, 3818820.6, 495700.2, 3820700.4),
        }
        win = from_bounds(*footprints[file.name], src.transform)
        pixels = src.read(window=win.round_offsets().round_lengths())
        return hashlib.sha256(pixels.tobytes()).hexdigest()


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('directory', type=Path)
    args = p.parse_args()
    inputs = json.loads(Path(__file__).with_name('inputs.json').read_text())
    errors = 0
    for name, data in inputs.items():
        file = args.directory / name
        if not file.is_file():
            print('Missing', file)
            errors += 1
            continue
        if 'pixels_sha256' in data:
            actual = aerial(file)
            expected = data['pixels_sha256']
        else:
            with file.open('rb') as src:
                actual = hashlib.file_digest(src, 'sha256').hexdigest()
            expected = data['sha256']
        if actual != expected:
            print('Different input', file, actual)
            errors += 1
        else:
            print('OK', name)
    if errors:
        raise SystemExit(f'{errors} inputs missing or changed')


if __name__ == '__main__':
    main()
