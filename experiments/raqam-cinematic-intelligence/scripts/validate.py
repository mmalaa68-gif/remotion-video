from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]

package = json.loads((root / "package.json").read_text())
html = (root / "index.html").read_text()
scene = (root / "src/main.js").read_text()
renderer = (root / "scripts/render.mjs").read_text()

assert package["name"] == "raqam-cinematic-intelligence"
assert "three" in package["dependencies"]
assert "gsap" in package["dependencies"]
assert "1080" in html
assert "window.renderFrame" in scene
assert "PerspectiveCamera" in scene
assert "300" in renderer
assert "libx264" in renderer

print("RAQAM CINEMATIC INTELLIGENCE: VALIDATION PASSED")
