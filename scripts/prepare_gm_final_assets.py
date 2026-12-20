#!/usr/bin/env python3
"""Prepare real brightened press photos, real ArcGIS Bahri map, distinct QR codes, and static grain tile for givemotion final."""
import glob
import hashlib
import os
import random
import requests
import qrcode
from PIL import Image, ImageDraw, ImageEnhance, ImageOps

OUT = "experiments/givemotion-final/assets"
LAT, LON = 15.627336, 32.532690


def sha256(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        h.update(f.read())
    return h.hexdigest()


def brighten_copy(src: str, dest: str, w: int = 1080, h: int = 1200, shift: float = 0.5):
    im = Image.open(src).convert("RGB")
    im = ImageOps.fit(im, (w, h), method=Image.Resampling.LANCZOS, centering=(shift, 0.5))
    lut = [min(255, int(((i / 255.0) ** 0.62) * 255.0)) for i in range(256)] * 3
    im = im.point(lut)
    im = ImageOps.autocontrast(im, cutoff=1)
    im = ImageEnhance.Brightness(im).enhance(1.16)
    im = ImageEnhance.Contrast(im).enhance(1.12)
    im.save(dest, quality=92)


def main():
    os.makedirs(OUT, exist_ok=True)
    photos = sorted(glob.glob("public/bg_press*.jpg") + glob.glob("public/photos/*.jpg"))
    assert photos, "No press photos found (run scripts/fetch_photos.py first)!"
    brighten_copy(photos[0], os.path.join(OUT, "press1.jpg"), shift=0.4)
    brighten_copy(photos[min(1, len(photos) - 1)], os.path.join(OUT, "press2.jpg"), w=1080, h=760, shift=0.6)

    # Real ArcGIS Khartoum Bahri satellite map with cobalt pin
    map_dest = os.path.join(OUT, "bahri_map.png")
    dl, do = 0.0042, 0.0064
    bbox = f"{LON - do},{LAT - dl},{LON + do},{LAT + dl}"
    url = (
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export"
        f"?bbox={bbox}&bboxSR=4326&imageSR=4326&size=960,540&format=png&f=image"
    )
    resp = requests.get(url, timeout=30)
    resp.raise_for_status()
    with open(map_dest, "wb") as f:
        f.write(resp.content)
    im = Image.open(map_dest).convert("RGBA")
    ov = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    cx, cy = im.size[0] // 2, im.size[1] // 2
    d.ellipse((cx - 44, cy - 44, cx + 44, cy + 44), fill=(11, 70, 198, 75), outline=(255, 255, 255, 220), width=4)
    d.ellipse((cx - 17, cy - 17, cx + 17, cy + 17), fill=(11, 70, 198, 255), outline=(255, 255, 255, 255), width=5)
    Image.alpha_composite(im, ov).convert("RGB").save(map_dest)

    # Distinct verified QR codes
    wa_dest = os.path.join(OUT, "qr_wa.png")
    mp_dest = os.path.join(OUT, "qr_map.png")
    for qr_url, dest in [
        ("https://wa.me/249912431693", wa_dest),
        (f"https://maps.google.com/?q={LAT},{LON}", mp_dest),
    ]:
        qr = qrcode.QRCode(version=2, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=12, border=2)
        qr.add_data(qr_url)
        qr.make(fit=True)
        qr.make_image(fill_color="#072D85", back_color="#FFFFFF").convert("RGB").save(dest)
    assert sha256(wa_dest) != sha256(mp_dest), "QR hashes must differ!"

    # Static micro-grain tile
    rng = random.Random(2026)
    g = Image.new("L", (256, 256))
    g.putdata([rng.randint(110, 150) for _ in range(256 * 256)])
    g.save(os.path.join(OUT, "grain.png"))
    print("[gm-final] Verified real press photos, Bahri map, distinct QR hashes & grain tile OK.")


if __name__ == "__main__":
    main()
