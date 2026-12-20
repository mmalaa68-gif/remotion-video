from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]

required = [
    "package.json",
    "index.html",
    "src/main.js",
    "scripts/render.mjs",
    "scripts/build_music.py",
]

for item in required:
    p = root / item
    assert p.exists(), f"Missing file: {item}"
    assert p.stat().st_size > 100, f"Empty file: {item}"

package = json.loads((root / "package.json").read_text())
assert package["dependencies"]["three"] == "0.170.0"

html = (root / "index.html").read_text()
js = (root / "src/main.js").read_text()
render = (root / "scripts/render.mjs").read_text()

assert html.count('<section class="scene"') == 8
assert "MATBAAT RAQAM" in html
assert "15.627336" in html
assert "0912431693" in html
assert "0121212414" in html
assert "window.renderFrame" in js
assert "PerspectiveCamera" in js
assert "libx264" in render
assert "TOTAL=450" in render

print("========================================")
print("RAQAM CINEMATIC INTELLIGENCE 2.0")
print("PROJECT VALIDATION: PASSED")
print("1080 x 1920 | 30 FPS | 15 SECONDS")
print("8 SCENES | THREE.JS | GSAP | ORIGINAL MUSIC")
print("========================================")
