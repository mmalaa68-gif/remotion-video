import json, subprocess, pathlib
root = pathlib.Path("src/math-unit7-v2")
out = pathlib.Path("public/math-unit7-v2"); out.mkdir(parents=True, exist_ok=True)
timing = []
for i, s in enumerate(json.loads((root / "slides.json").read_text(encoding="utf-8"))):
    row = []
    for j, line in enumerate(s["lines"]):
        f = out / f"{i}-{j}.mp3"
        subprocess.run(["edge-tts", "--voice", "ar-SA-HamedNeural", "--rate=-12%",
                        "--text", line[1], "--write-media", str(f)], check=True)
        d = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries",
                                     "format=duration", "-of", "csv=p=0", str(f)])
        row.append(int(float(d) * 30) + 1)
    timing.append(row)
(root / "timing.json").write_text(json.dumps(timing))
