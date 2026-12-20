#!/usr/bin/env python3
"""Fetch distinct free Wikimedia Commons macro print/paper photos, real ArcGIS Bahri map, distinct QRs, and static grain PNG."""
import hashlib
import os
import random
import requests
import qrcode
from PIL import Image, ImageDraw, ImageEnhance, ImageOps

OUT_DIR = "public/tactile"
LAT, LON = 15.627336, 32.532690
HEADERS = {"User-Agent": "MatbaatRaqamTactile/1.0 (https://github.com/mmalaa68-gif/remotion-video)"}

PHOTO_QUERIES = {
    "ink_macro": ["printing ink rollers offset", "cyan magenta yellow printing ink"],
    "paper_stack": ["white paper sheets stack", "paper ream printing"],
    "bookbind": ["bookbinding tools leather press", "hardcover book binding spine"],
    "swatch": ["pantone color chart printing", "color swatch fan deck"],
}


def sha256(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        h.update(f.read())
    return h.hexdigest()


def warm_editorial_grade(path: str, w: int = 1000, h: int = 760):
    im = Image.open(path).convert("RGB")
    im = ImageOps.fit(im, (w, h), method=Image.Resampling.LANCZOS)
    lut = [min(255, int(((i / 255.0) ** 0.78) * 255.0)) for i in range(256)] * 3
    im = im.point(lut)
    im = ImageOps.autocontrast(im, cutoff=1)
    im = ImageEnhance.Color(im).enhance(0.92)
    im = ImageEnhance.Contrast(im).enhance(1.10)
    im.save(path, quality=91)


def search_wiki(queries):
    for q in queries:
        try:
            r = requests.get(
                "https://commons.wikimedia.org/w/api.php",
                params={
                    "action": "query",
                    "generator": "search",
                    "gsrnamespace": "6",
                    "gsrlimit": "8",
                    "gsrsearch": f"{q} filetype:bitmap",
                    "prop": "imageinfo",
                    "iiprop": "url|size|mime",
                    "iiurlwidth": "1200",
                    "format": "json",
                },
                headers=HEADERS,
                timeout=20,
            )
            r.raise_for_status()
            pages = r.json().get("query", {}).get("pages", {})
            for page in pages.values():
                info = (page.get("imageinfo") or [{}])[0]
                mime = info.get("mime", "")
                w, h = info.get("width", 0), info.get("height", 0)
                url = info.get("thumburl") or info.get("url")
                if url and mime in ("image/jpeg", "image/png") and w >= 600 and h >= 400:
                    return url
        except Exception as e:
            print(f"[wiki] {q}: {e}")
    return None


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    used = set()
    fallbacks = [(30, 77, 59), (41, 37, 36), (120, 90, 48), (68, 64, 60)]
    for idx, (key, queries) in enumerate(PHOTO_QUERIES.items()):
        dest = os.path.join(OUT_DIR, f"{key}.jpg")
        url = search_wiki(queries)
        ok = False
        if url and url not in used:
            try:
                resp = requests.get(url, headers=HEADERS, timeout=25)
                resp.raise_for_status()
                if len(resp.content) > 15000:
                    with open(dest, "wb") as f:
                        f.write(resp.content)
                    warm_editorial_grade(dest)
                    used.add(url)
                    ok = True
                    print(f"[tactile] {key} saved")
            except Exception as e:
                print(f"[tactile] {key} download error: {e}")
        if not ok:
            Image.new("RGB", (1000, 760), fallbacks[idx % len(fallbacks)]).save(dest, quality=90)
            print(f"[tactile] {key} fallback created")

    # Real ArcGIS Bahri satellite map with forest+brass pin
    map_dest = os.path.join(OUT_DIR, "bahri_map.png")
    dl, do = 0.0042, 0.0064
    bbox = f"{LON - do},{LAT - dl},{LON + do},{LAT + dl}"
    m_url = (
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export"
        f"?bbox={bbox}&bboxSR=4326&imageSR=4326&size=960,560&format=png&f=image"
    )
    resp = requests.get(m_url, timeout=30)
    resp.raise_for_status()
    with open(map_dest, "wb") as f:
        f.write(resp.content)
    im = Image.open(map_dest).convert("RGBA")
    ov = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    cx, cy = im.size[0] // 2, im.size[1] // 2
    d.ellipse((cx - 46, cy - 46, cx + 46, cy + 46), fill=(30, 77, 59, 80), outline=(242, 236, 225, 220), width=4)
    d.ellipse((cx - 17, cy - 17, cx + 17, cy + 17), fill=(196, 139, 59, 255), outline=(255, 255, 255, 255), width=5)
    Image.alpha_composite(im, ov).convert("RGB").save(map_dest)

    # Distinct verified QR codes
    wa_dest = os.path.join(OUT_DIR, "qr_wa.png")
    map_qr = os.path.join(OUT_DIR, "qr_map.png")
    for url, dest in [
        ("https://wa.me/249912431693", wa_dest),
        (f"https://maps.google.com/?q={LAT},{LON}", map_qr),
    ]:
        qr = qrcode.QRCode(version=2, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=12, border=2)
        qr.add_data(url)
        qr.make(fit=True)
        qr.make_image(fill_color="#1E4D3B", back_color="#FFFFFF").convert("RGB").save(dest)
    assert sha256(wa_dest) != sha256(map_qr), "QR hashes must differ!"

    # Static paper grain tile (fast in Chromium)
    rng = random.Random(77)
    g = Image.new("L", (256, 256))
    g.putdata([rng.randint(100, 160) for _ in range(256 * 256)])
    g.save(os.path.join(OUT_DIR, "grain.png"))
    print("[tactile] All assets ready & verified.")


if __name__ == "__main__":
    main()
