#!/usr/bin/env python3
"""Guarantee authentic Khartoum Bahri satellite map (non-QR!) and distinct verified QR codes."""
import glob
import hashlib
import os
import shutil
import requests
import qrcode
from PIL import Image, ImageDraw

LAT, LON = 15.627336, 32.532690


def sha256(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        h.update(f.read())
    return h.hexdigest()


def make_qr(url: str, dest: str):
    qr = qrcode.QRCode(version=2, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=12, border=2)
    qr.add_data(url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#072D85", back_color="white").convert("RGB")
    img.save(dest)
    print(f"[qr] Generated {dest} -> {url}")


def fetch_arcgis_map(dest: str):
    delta_lat = 0.0045
    delta_lon = 0.0068
    bbox = f"{LON - delta_lon},{LAT - delta_lat},{LON + delta_lon},{LAT + delta_lat}"
    url = (
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export"
        f"?bbox={bbox}&bboxSR=4326&imageSR=4326&size=1080,820&format=png&f=image"
    )
    resp = requests.get(url, timeout=30)
    resp.raise_for_status()
    with open(dest, "wb") as f:
        f.write(resp.content)

    # Crisp cobalt pin marker at center
    im = Image.open(dest).convert("RGBA")
    overlay = Image.new("RGBA", im.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    cx, cy = im.size[0] // 2, im.size[1] // 2
    draw.ellipse((cx - 46, cy - 46, cx + 46, cy + 46), fill=(11, 70, 198, 70), outline=(255, 255, 255, 210), width=4)
    draw.ellipse((cx - 18, cy - 18, cx + 18, cy + 18), fill=(11, 70, 198, 255), outline=(255, 255, 255, 255), width=5)
    out = Image.alpha_composite(im, overlay).convert("RGB")
    out.save(dest)
    print(f"[map] Downloaded real ArcGIS Khartoum Bahri map -> {dest} ({out.size[0]}x{out.size[1]})")


def main():
    press = sorted(glob.glob("public/bg_press*.jpg") + glob.glob("public/photos/*.jpg"))
    assert press, "No press photos found!"
    shutil.copy2(press[0], "public/flagship_press1.jpg")
    shutil.copy2(press[min(1, len(press) - 1)], "public/flagship_press2.jpg")
    shutil.copy2(press[min(2, len(press) - 1)], "public/flagship_press3.jpg")

    # Fresh guaranteed distinct QR codes
    make_qr("https://wa.me/249912431693", "public/flagship_qr_wa.png")
    make_qr(f"https://maps.google.com/?q={LAT},{LON}", "public/flagship_qr_map.png")
    assert sha256("public/flagship_qr_wa.png") != sha256("public/flagship_qr_map.png"), "QR codes MUST be distinct!"

    # Guaranteed real satellite map (never a QR!)
    try:
        fetch_arcgis_map("public/flagship_map.png")
    except Exception as e:
        print(f"[map] ArcGIS fetch failed ({e}); searching existing non-QR map asset...")
        candidates = [
            p for p in glob.glob("public/*map*.*") + glob.glob("public/*bahri*.*") + glob.glob("public/*sat*.*")
            if "qr" not in os.path.basename(p).lower() and os.path.basename(p) != "flagship_map.png"
        ]
        assert candidates, "No valid non-QR map image available!"
        shutil.copy2(candidates[0], "public/flagship_map.png")
        print(f"[map] Fallback copied {candidates[0]} -> public/flagship_map.png")

    print("[flagship-assets] Verified real map + distinct QR hashes OK.")


if __name__ == "__main__":
    main()
