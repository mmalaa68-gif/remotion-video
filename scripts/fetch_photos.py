import json
import os
import urllib.parse
import urllib.request
from io import BytesIO
from PIL import Image, ImageEnhance, ImageOps

os.makedirs("public", exist_ok=True)
HEADERS = {"User-Agent": "RaqamFilmBuilder/1.0 (https://github.com/mmalaa68-gif/remotion-video)"}

TARGETS = {
    "public/bg_press1.jpg": "File:Web-fed offset press printing newspapers.jpg",
    "public/bg_press2.jpg": "File:Offset printing press 2.jpg",
    "public/bg_press3.jpg": "File:Offset printing press.jpg",
}

def make_fallback(path, w=1080, h=1920):
    img = Image.new("RGB", (w, h), (8, 16, 34))
    img.save(path, "JPEG", quality=90)

def fetch_and_grade(out_path, file_title):
    try:
        api = (
            "https://commons.wikimedia.org/w/api.php?action=query&format=json"
            "&prop=imageinfo&iiprop=url&iiurlwidth=1600&titles="
            + urllib.parse.quote(file_title)
        )
        req = urllib.request.Request(api, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=20) as r:
            data = json.loads(r.read().decode("utf-8"))
        pages = data.get("query", {}).get("pages", {})
        img_url = None
        for p in pages.values():
            info = p.get("imageinfo", [])
            if info:
                img_url = info[0].get("thumburl") or info[0].get("url")
                break
        if not img_url:
            raise RuntimeError("No URL returned from Wikimedia API")

        req_img = urllib.request.Request(img_url, headers=HEADERS)
        with urllib.request.urlopen(req_img, timeout=25) as r:
            raw = Image.open(BytesIO(r.read())).convert("RGB")

        # Center-crop to vertical 9:16 (1080x1920)
        target_ratio = 1080 / 1920
        rw, rh = raw.size
        src_ratio = rw / rh
        if src_ratio > target_ratio:
            new_w = int(rh * target_ratio)
            left = (rw - new_w) // 2
            raw = raw.crop((left, 0, left + new_w, rh))
        else:
            new_h = int(rw / target_ratio)
            top = (rh - new_h) // 2
            raw = raw.crop((0, top, rw, top + new_h))
        cropped = raw.resize((1080, 1920), Image.Resampling.LANCZOS)

        # Cinematic dark royal-navy & muted-gold LUT grade
        gray = ImageOps.grayscale(cropped)
        tinted = ImageOps.colorize(gray, black="#04070F", mid="#0B1933", white="#D8BE86")
        graded = Image.blend(cropped, tinted, 0.80)
        graded = ImageEnhance.Contrast(graded).enhance(1.22)
        graded = ImageEnhance.Brightness(graded).enhance(0.58)
        graded.save(out_path, "JPEG", quality=92)
        print(f"Saved graded photo: {out_path}")
    except Exception as e:
        print(f"Photo fallback for {out_path}: {e}")
        make_fallback(out_path)

for dest, title in TARGETS.items():
    fetch_and_grade(dest, title)
