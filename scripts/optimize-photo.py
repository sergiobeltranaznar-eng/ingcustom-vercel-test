#!/usr/bin/env python3
"""Genera miniatura y versión de artículo WebP sin modificar el original."""
import argparse
from pathlib import Path
from PIL import Image, ImageOps

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--name", required=True, help="Nombre descriptivo sin extensión")
    parser.add_argument("--large", type=int, choices=(960, 1200), default=960)
    args = parser.parse_args()
    if Path(args.name).name != args.name or not args.name.strip():
        parser.error("--name debe ser un nombre de archivo sin carpetas")
    args.output.mkdir(parents=True, exist_ok=True)
    with Image.open(args.source) as source:
        original = ImageOps.exif_transpose(source).convert("RGB")
        for size, quality, target in [(480, 78, 100_000), (args.large, 82, 250_000)]:
            img = original.copy()
            img.thumbnail((size, 1400), Image.Resampling.LANCZOS)
            path = args.output / f"{args.name}-{size}.webp"
            if path.exists():
                raise FileExistsError(f"No se sobrescribe {path}; elige un nombre distinto.")
            while True:
                img.save(path, format="WEBP", quality=quality, method=5)
                if path.stat().st_size <= target or quality <= 65:
                    break
                quality = max(65, quality - 4)
            warning = " (revisar tamaño)" if path.stat().st_size > target else ""
            print(f"{path}: {img.width}x{img.height}, {path.stat().st_size:,} bytes{warning}")
if __name__ == "__main__":
    main()
