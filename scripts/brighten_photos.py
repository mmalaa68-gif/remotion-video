#!/usr/bin/env python3
"""Lift shadow detail on dark printing press source photos via PIL gamma curve."""
import glob
import os
from PIL import Image, ImageEnhance, ImageOps


def brighten(path: str, gamma: float = 0.58, contrast: float = 1.12, brightness: float = 1.18):
    im = Image.open(path).convert("RGB")
    lut = [min(255, int(((i / 255.0) ** gamma) * 255.0)) for i in range(256)] * 3
    im = im.point(lut)
    im = ImageOps.autocontrast(im, cutoff=1)
    im = ImageEnhance.Brightness(im).enhance(brightness)
    im = ImageEnhance.Contrast(im).enhance(contrast)
    im.save(path, quality=92)
    print(f"[brighten] updated {path} ({im.size[0]}x{im.size[1]})")


def main():
    targets = sorted(glob.glob("public/bg_press*.jpg") + glob.glob("public/photos/*.jpg"))
    if not targets:
        print("[brighten] no matching press photos found")
        return
    for p in targets:
        if os.path.isfile(p):
            brighten(p)


if __name__ == "__main__":
    main()
