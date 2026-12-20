#!/usr/bin/env python3
"""Fetch distinct free Wikimedia Commons photos, real ArcGIS Bahri map, distinct QR codes, and static grain PNG."""
import hashlib
import os
import random
import requests
import qrcode
from PIL import Image, ImageDraw, ImageEnhance, ImageOps

OUT_DIR = "public/bento"
LAT, LON = 15.627336, 32.532690
HEADERS = {"User-Agent": "MatbaatRaqamBento/1.0 (https://github.com/mmalaa68-gif/remotion-video)"}

PHOTO_QUERIES = {
    "hero_press": ["offset printing press machine", "printing press rollers"],
    "commercial": ["stack of printed books paper", "printed magazines pile"],
    "design": ["graphic design color swatch pantone", "color swatch book printing"],
    "packaging": ["cardboard packaging boxes stack", "bookbinding press paper"],
    "sports": ["soccer jersey number back", "football shirt printing"],
    "stamps": ["rubber stamp ink pad office", "wooden rubber stamp"],
}


def sha256(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        h.update(f.read())
    return h.hexdigest()


def normalize_photo(path: str, target_w: int = 1000, target_h: int = 750):
    im = Image.open(path).convert("RGB")
    im = ImageOps.fit(im, (target_w, target_h), method=Image.Resampling.LANCZOS)
    lut = [min(255, int(((i / 255.0) ** 0.78) * 255.0)) for i in range(256)] * 3
    im = im.point(lut)
    im = ImageOps.autocontrast(im, cutoff=1)
    im = ImageEnhance.Color(im).enhance(1.06)
    im = ImageEnhance.Contrast(im).enhance(1.08)
    im.save(path, quality=90)


def search_wikimedia_image(queries):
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
            print(f"[wiki] query '{q}' error: {e}")
    return None


def make_fallback_card(dest: str, bg_rgb):
    im = Image.new("RGB", (1000, 750), bg_rgb)
    draw = ImageDraw.Draw(im)
    for x in range(0, 1000, 40):
        draw.line((x, 0, x, 750), fill=(255, 255, 255), width=1)
    im.save(dest, quality=90)


def fetch_photos():
    used_urls = set()
    palette_fallbacks = [
        (30, 41, 59),
        (51, 65, 85),
        (124, 45, 18),
        (17, 24, 39),
        (68, 64, 60),
        (39, 39, 42),
    ]
    for idx, (key, queries) in enumerate(PHOTO_QUERIES.items()):
        dest = os.path.join(OUT_DIR, f"{key}.jpg")
        url = search_wikimedia_image(queries)
        saved = False
        if url and url not in used_urls:
            try:
                resp = requests.get(url, headers=HEADERS, timeout=25)
                resp.raise_for_status()
                if len(resp.content) > 15000:
                    with open(dest, "wb") as f:
                        f.write(resp.content)
                    normalize_photo(dest)
                    used_urls.add(url)
                    saved = True
                    print(f"[bento-photo] {key} <- {url[:75]}...")
            except Exception as e:
                print(f"[bento-photo] download failed for {key}: {e}")
        if not saved:
            make_fallback_card(dest, palette_fallbacks[idx % len(palette_fallbacks)])
            print(f"[bento-photo] fallback generated for {key}")


def fetch_map():
    dest = os.path.join(OUT_DIR, "bahri_map.png")
    delta_lat, delta_lon = 0.0042, 0.0064
    bbox = f"{LON - delta_lon},{LAT - delta_lat},{LON + delta_lon},{LAT + delta_lat}"
    url = (
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export"
        f"?bbox={bbox}&bboxSR=4326&imageSR=4326&size=960,560&format=png&f=image"
    )
    resp = requests.get(url, timeout=30)
    resp.raise_for_status()
    with open(dest, "wb") as f:
        f.write(resp.content)
    im = Image.open(dest).convert("RGBA")
    ov = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    cx, cy = im.size[0] // 2, im.size[1] // 2
    d.ellipse((cx - 44, cy - 44, cx + 44, cy + 44), fill=(217, 78, 40, 75), outline=(255, 255, 255, 220), width=4)
    d.ellipse((cx - 17, cy - 17, cx + 17, cy + 17), fill=(217, 78, 40, 255), outline=(255, 255, 255, 255), width=5)
    Image.alpha_composite(im, ov).convert("RGB").save(dest)
    print(f"[bento-map] saved {dest}")


def make_qrs():
    wa_dest = os.path.join(OUT_DIR, "qr_wa.png")
    map_dest = os.path.join(OUT_DIR, "qr_map.png")
    for url, dest in [
        ("https://wa.me/249912431693", wa_dest),
        (f"https://maps.google.com/?q={LAT},{LON}", map_dest),
    ]:
        qr = qrcode.QRCode(version=2, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=12, border=2)
        qr.add_data(url)
        qr.make(fit=True)
        qr.make_image(fill_color="#111827", back_color="white").convert("RGB").save(dest)
    assert sha256(wa_dest) != sha256(map_dest), "QR hashes must differ!"
    print("[bento-qr] verified distinct SHA-256 hashes OK")


def make_static_grain():
    dest = os.path.join(OUT_DIR, "grain.png")
    rng = random.Random(42)
    im = Image.new("L", (256, 256))
    im.putdata([rng.randint(105, 155) for _ in range(256 * 256)])
    im.save(dest)
    print(f"[bento-grain] saved static {dest}")


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    fetch_photos()
    fetch_map()
    make_qrs()
    make_static_grain()


if __name__ == "__main__":
    main()
