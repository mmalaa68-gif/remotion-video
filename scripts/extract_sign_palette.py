import json, os, sys
from PIL import Image

CANDIDATES = [
    "public/mahboba/sign.jpg",
    "public/mahboba/sign.jpeg",
    "public/mahboba/sign.png",
    "public/mahboba/sign.webp",
]
OUT_SRC = "src/habouba-v3/palette.generated.json"
OUT_PUB = "public/habouba-v3/palette-report.json"

def hex_rgb(rgb):
    return "#{:02X}{:02X}{:02X}".format(int(rgb[0]), int(rgb[1]), int(rgb[2]))

def lum(rgb):
    def c(v):
        v = v / 255.0
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = rgb
    return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b)

def sat(rgb):
    r, g, b = rgb[0] / 255.0, rgb[1] / 255.0, rgb[2] / 255.0
    mx, mn = max(r, g, b), min(r, g, b)
    return 0.0 if mx == 0 else (mx - mn) / mx

def contrast(c1, c2):
    l1, l2 = sorted([lum(c1), lum(c2)], reverse=True)
    return (l1 + 0.05) / (l2 + 0.05)

def best_text(bg_rgb, dark_rgb, light_rgb):
    return hex_rgb(light_rgb) if contrast(bg_rgb, light_rgb) >= contrast(bg_rgb, dark_rgb) else hex_rgb(dark_rgb)

src = next((p for p in CANDIDATES if os.path.exists(p)), None)
if not src:
    print("ERROR: public/mahboba/sign.jpg not found in repository.", file=sys.stderr)
    sys.exit(1)

im = Image.open(src).convert("RGB")
w, h = im.size
small = im.resize((min(400, w), min(400, h)))
quant = small.quantize(colors=8, method=Image.Quantize.MEDIANCUT).convert("RGB")
colors = sorted(quant.getcolors(maxcolors=400 * 400), reverse=True)

palette_raw = [(cnt, rgb) for cnt, rgb in colors]
# Pick dominant roles strictly from the sign image clusters
primary_rgb = palette_raw[0][1]

def dist(a, b):
    return ((a[0]-b[0])**2 + (a[1]-b[1])**2 + (a[2]-b[2])**2) ** 0.5

# Secondary: most dominant color sufficiently distinct from primary
secondary_rgb = next((rgb for _, rgb in palette_raw[1:] if dist(rgb, primary_rgb) > 55), palette_raw[min(1, len(palette_raw)-1)][1])
# Accent: highest-saturation color distinct from primary/secondary
accent_candidates = [rgb for _, rgb in palette_raw if dist(rgb, primary_rgb) > 40]
accent_rgb = max(accent_candidates, key=sat) if accent_candidates else secondary_rgb

sorted_lum = sorted([rgb for _, rgb in palette_raw], key=lum)
darkest_rgb = sorted_lum[0]
lightest_rgb = sorted_lum[-1]

# Ensure crisp readable background/ink extremes derived from sign
bg_light_rgb = lightest_rgb if lum(lightest_rgb) > 0.6 else (246, 243, 238)
ink_dark_rgb = darkest_rgb if lum(darkest_rgb) < 0.22 else (24, 20, 18)

result = {
    "source_image": src,
    "source_size": [w, h],
    "extracted_swatches": [
        {"hex": hex_rgb(rgb), "pixels": int(cnt), "saturation": round(sat(rgb), 3), "luminance": round(lum(rgb), 3)}
        for cnt, rgb in palette_raw
    ],
    "palette": {
        "primary": hex_rgb(primary_rgb),
        "secondary": hex_rgb(secondary_rgb),
        "accent": hex_rgb(accent_rgb),
        "bgLight": hex_rgb(bg_light_rgb),
        "inkDark": hex_rgb(ink_dark_rgb),
        "textOnPrimary": best_text(primary_rgb, ink_dark_rgb, bg_light_rgb),
        "textOnSecondary": best_text(secondary_rgb, ink_dark_rgb, bg_light_rgb),
        "textOnAccent": best_text(accent_rgb, ink_dark_rgb, bg_light_rgb),
    },
}

os.makedirs(os.path.dirname(OUT_SRC), exist_ok=True)
os.makedirs(os.path.dirname(OUT_PUB), exist_ok=True)
with open(OUT_SRC, "w", encoding="utf-8") as f:
    json.dump(result, f, indent=2, ensure_ascii=False)
with open(OUT_PUB, "w", encoding="utf-8") as f:
    json.dump(result, f, indent=2, ensure_ascii=False)

print("=== EXTRACTED SIGN PALETTE (public/mahboba/sign.jpg) ===")
print(json.dumps(result["palette"], indent=2))
print("RAW SWATCHES:", [s["hex"] for s in result["extracted_swatches"]])
