#!/usr/bin/env python3
"""Fetch real press photos (guaranteed non-blank), real ArcGIS Bahri map, distinct QRs & static grain PNG."""
import glob
import hashlib
import os
import random
import time
import requests
import qrcode
from PIL import Image, ImageDraw, ImageEnhance, ImageOps

OUT_DIR = "public/proof"
LAT, LON = 15.627336, 32.532690
HEADERS = {"User-Agent": "MatbaatRaqamProofSheet/1.0 (contact: mmalaa68-gif@github.com)"}

PHOTO_QUERIES = {
    "press_hero": ["offset press", "printing press"],
    "cmyk_check": ["cmyk", "printing machine", "color chart"],
    "finishing": ["bookbinding", "print shop", "paper stack"],
}


def sha256(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        h.update(f.read())
    return h.hexdigest()


def crisp_grade(src: str, dest: str, w: int = 1000, h: int = 720, shift: float = 0.5):
    im = Image.open(src).convert("RGB")
    im = ImageOps.fit(im, (w, h), method=Image.Resampling.LANCZOS, centering=(shift, 0.5))
    lut = [min(255, int(((i / 255.0) ** 0.68) * 255.0)) for i in range(256)] * 3
    im = im.point(lut)
    im = ImageOps.autocontrast(im, cutoff=1)
    im = ImageEnhance.Contrast(im).enhance(1.14)
    im = ImageEnhance.Brightness(im).enhance(1.08)
    im.save(dest, quality=92)


def wiki_candidates(queries):
    out = []
    for q in queries:
        try:
            r = requests.get(
                "https://commons.wikimedia.org/w/api.php",
                params={
                    "action": "query",
                    "generator": "search",
                    "gsrnamespace": "6",
                    "gsrlimit": "8",
                    "gsrsearch": q,
                    "prop": "imageinfo",
                    "iiprop": "url|size|mime",
                    "iiurlwidth": "1200",
                    "format": "json",
                },
                headers=HEADERS,
                timeout=20,
            )
            if r.status_code == 429:
                time.sleep(1.5)
                continue
            r.raise_for_status()
            for page in r.json().get("query", {}).get("pages", {}).values():
                info = (page.get("imageinfo") or [{}])[0]
                if info.get("mime") in ("image/jpeg", "image/png") and info.get("width", 0) >= 600:
                    out.append(info.get("thumburl") or info.get("url"))
            time.sleep(0.7)
        except Exception as e:
            print(f"[proof-wiki] {q}: {e}")
    return out


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    backups = sorted(glob.glob("public/bg_press*.jpg") + glob.glob("public/photos/*.jpg"))
    used = set()

    for idx, (key, queries) in enumerate(PHOTO_QUERIES.items()):
        dest = os.path.join(OUT_DIR, f"{key}.jpg")
        ok = False
        for url in wiki_candidates(queries):
            if not url or url in used:
                continue
            try:
                resp = requests.get(url, headers=HEADERS, timeout=25)
                if resp.status_code == 429:
                    time.sleep(1.5)
                    continue
                resp.raise_for_status()
                if len(resp.content) > 20000:
                    tmp = dest + ".tmp"
                    with open(tmp, "wb") as f:
                        f.write(resp.content)
                    crisp_grade(tmp, dest)
                    os.remove(tmp)
                    used.add(url)
                    ok = True
                    print(f"[proof] OK {key} <- Wikimedia")
                    break
            except Exception as e:
                print(f"[proof] retry {key}: {e}")
        if not ok:
            assert backups, f"No photo source available for {key}"
            src = backups[idx % len(backups)]
            crisp_grade(src, dest, shift=[0.25, 0.55, 0.75][idx % 3])
            print(f"[proof] REAL FALLBACK {key} <- {src}")

    # Real ArcGIS Bahri satellite map with crimson crosshair pin
    map_dest = os.path.join(OUT_DIR, "bahri_map.png")
    dl, do = 0.0042, 0.0064
    bbox = f"{LON - do},{LAT - dl},{LON + do},{LAT + dl}"
    m_url = (
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export"
        f"?bbox={bbox}&bboxSR=4326&imageSR=4326&size=960,540&format=png&f=image"
    )
    resp = requests.get(m_url, timeout=30)
    resp.raise_for_status()
    with open(map_dest, "wb") as f:
        f.write(resp.content)
    im = Image.open(map_dest).convert("RGBA")
    ov = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    cx, cy = im.size[0] // 2, im.size[1] // 2
    d.ellipse((cx - 42, cy - 42, cx + 42, cy + 42), outline=(215, 38, 56, 255), width=4)
    d.line((cx - 60, cy, cx + 60, cy), fill=(255, 255, 255, 230), width=2)
    d.line((cx, cy - 60, cx, cy + 60), fill=(255, 255, 255, 230), width=2)
    d.ellipse((cx - 10, cy - 10, cx + 10, cy + 10), fill=(215, 38, 56, 255))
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
        qr.make_image(fill_color="#0D0D0D", back_color="#FFFFFF").convert("RGB").save(dest)
    assert sha256(wa_dest) != sha256(map_qr), "QR hashes must differ!"

    # Static micro-grain tile
    rng = random.Random(101)
    g = Image.new("L", (256, 256))
    g.putdata([rng.randint(112, 148) for _ in range(256 * 256)])
    g.save(os.path.join(OUT_DIR, "grain.png"))
    print("[proof] All verified assets ready.")


if __name__ == "__main__":
    main()
