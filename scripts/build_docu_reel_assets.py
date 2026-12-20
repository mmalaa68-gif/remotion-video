import hashlib
import json
import math
import subprocess
import time
import urllib.request
import wave
from pathlib import Path

import numpy as np
import qrcode
from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "experiments" / "docu-reel-raqam"
ASSETS = OUT / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)
CFG = json.loads((OUT / "brand.config.json").read_text(encoding="utf-8"))

SR = 48000
TOTAL_S = float(CFG["duration_s"])
HEADERS = {"User-Agent": "MatbaatRaqamDocu/1.0 (https://github.com/mmalaa68-gif/remotion-video)"}


def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def download_font():
    dst = ASSETS / "Alexandria.ttf"
    url = "https://github.com/google/fonts/raw/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf"
    with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=20) as r:
        dst.write_bytes(r.read())
    assert dst.stat().st_size > 40_000
    print(f"[FONT OK] Alexandria.ttf ({dst.stat().st_size} bytes)")


def make_qr(url: str, filename: str) -> str:
    path = ASSETS / filename
    qr = qrcode.QRCode(version=None, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=12, border=2)
    qr.add_data(url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#101826", back_color="#FFFFFF").convert("RGB")
    img.save(str(path), format="PNG")
    sz = path.stat().st_size
    assert sz > 1500
    sha = hashlib.sha256(path.read_bytes()).hexdigest()
    print(f"[QR OK] {filename} ({sz} bytes) sha256={sha[:16]}...")
    return sha


def make_grain():
    rng = np.random.default_rng(19)
    noise = rng.normal(128, 20, (512, 512)).clip(0, 255).astype(np.uint8)
    alpha = np.full((512, 512), 18, dtype=np.uint8)
    Image.fromarray(np.dstack([noise, noise, noise, alpha]), mode="RGBA").save(str(ASSETS / "grain.png"))


def latlon_to_tile(lat: float, lon: float, zoom: int):
    lat_r = math.radians(lat)
    n = 2.0 ** zoom
    return int((lon + 180.0) / 360.0 * n), int((1.0 - math.asinh(math.tan(lat_r)) / math.pi) / 2.0 * n)


def fetch_map():
    dst = ASSETS / "bahri_map.jpg"
    cx, cy = latlon_to_tile(15.627336, 32.532690, 15)
    canvas = Image.new("RGB", (768, 768), (18, 28, 42))
    ok = 0
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            tx, ty = cx + dx, cy + dy
            url = f"https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/15/{ty}/{tx}"
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=12) as r:
                    tp = ASSETS / f"_t_{tx}_{ty}.jpg"
                    tp.write_bytes(r.read())
                    canvas.paste(Image.open(tp).convert("RGB"), ((dx + 1) * 256, (dy + 1) * 256))
                    tp.unlink(missing_ok=True)
                    ok += 1
            except Exception as e:
                print(f"[WARN] Tile {tx},{ty}: {e}")
    ImageEnhance.Contrast(canvas).enhance(1.08).save(str(dst), format="JPEG", quality=92)
    print(f"[MAP OK] bahri_map.jpg ({ok}/9 tiles)")


def fetch_press_photo():
    dst = ASSETS / "photo_press.jpg"
    for q in ("offset printing press machine", "vintage printing press", "bookbinding workshop"):
        try:
            api = (
                "https://commons.wikimedia.org/w/api.php?action=query&format=json"
                "&generator=search&gsrnamespace=6&gsrlimit=8"
                f"&gsrsearch={urllib.request.quote(q)}"
                "&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=1280"
            )
            with urllib.request.urlopen(urllib.request.Request(api, headers=HEADERS), timeout=15) as r:
                data = json.loads(r.read().decode("utf-8"))
            for pg in data.get("query", {}).get("pages", {}).values():
                info = (pg.get("imageinfo") or [{}])[0]
                if info.get("mime") not in ("image/jpeg", "image/png") or info.get("width", 0) < 700:
                    continue
                img_url = info.get("thumburl") or info.get("url")
                if not img_url:
                    continue
                with urllib.request.urlopen(urllib.request.Request(img_url, headers=HEADERS), timeout=20) as ir:
                    raw = ir.read()
                if len(raw) < 25_000:
                    continue
                tmp = dst.with_suffix(".tmp")
                tmp.write_bytes(raw)
                img = Image.open(tmp).convert("RGB")
                img = ImageEnhance.Contrast(img).enhance(1.08)
                img = ImageEnhance.Color(img).enhance(0.86)
                img.save(str(dst), format="JPEG", quality=92)
                tmp.unlink(missing_ok=True)
                print(f"[PHOTO OK] {pg.get('title')} ({img.size[0]}x{img.size[1]})")
                return
        except Exception as e:
            print(f"[WARN] Wikimedia '{q}': {e}")
            time.sleep(0.7)
    arr = np.full((900, 1200, 3), 32, dtype=np.uint8)
    for y in range(0, 900, 24):
        arr[y:y+2, :, :] = 58
    Image.fromarray(arr).save(str(dst), format="JPEG", quality=92)


def build_docu_audio():
    """Calm 96 BPM documentary pulse: deep warm sub, soft heartbeat kick, subtle felt chords + CC0 SFX."""
    bed_wav = ASSETS / "_bed.wav"
    sfx_wav = ASSETS / "_sfx.wav"
    master_wav = ASSETS / "master_mix.wav"

    n = int(SR * TOTAL_S)
    t = np.linspace(0, TOTAL_S, n, endpoint=False, dtype=np.float32)
    beat_s = 60.0 / 96.0  # 0.625s
    bar_s = beat_s * 4    # 2.50s
    bp = np.mod(t, beat_s)
    bi = np.floor(t / bar_s).astype(np.int32)

    gate = np.clip((t - 0.6) / 1.4, 0.0, 1.0) * np.clip((TOTAL_S - 2.2 - t) / 1.8, 0.0, 1.0)
    # Soft documentary heartbeat kick
    kp = 2.0 * np.pi * (40.0 * bp + (56.0 / 28.0) * (1.0 - np.exp(-bp * 28.0)))
    kick = np.sin(kp) * np.exp(-bp * 16.0) * (bp < 0.35) * 0.48 * gate
    sc = 1.0 - 0.32 * np.exp(-bp * 8.0) * gate

    # Warm cello-like low bass drone moving Dm -> Bb -> F -> C
    roots = np.array([73.42, 58.27, 87.31, 65.41], dtype=np.float32)
    fb = roots[bi % 4]
    bass = (np.sin(2*np.pi*fb*t)*0.78 + np.sin(2*np.pi*fb*2*t)*0.18) * sc * 0.28

    # Atmospheric pad chords
    chords = [
        [146.83, 174.61, 220.00, 261.63],  # Dm7
        [116.54, 174.61, 220.00, 293.66],  # Bbmaj7
        [130.81, 174.61, 220.00, 261.63],  # F
        [130.81, 164.81, 196.00, 261.63],  # C
    ]
    bar_p = np.mod(t, bar_s)
    c_env = np.exp(-bar_p * 0.85) * np.minimum(1.0, bar_p / 0.12)
    cL = np.zeros(n, dtype=np.float32)
    cR = np.zeros(n, dtype=np.float32)
    for ci in range(4):
        m = (bi % 4) == ci
        for j, fq in enumerate(chords[ci]):
            w = np.sin(2*np.pi*fq*t + j*0.7) * (0.25 / (j + 1.0))
            cL += w * (1.0 if j % 2 == 0 else 0.7) * m
            cR += w * (0.7 if j % 2 == 0 else 1.0) * m
    cL *= c_env * sc * 0.45
    cR *= c_env * sc * 0.45

    fade = np.minimum(1.0, t / 1.2) * np.minimum(1.0, np.maximum(0.0, (TOTAL_S - t) / 2.5))
    L = np.tanh((kick + bass + cL) * 0.92) * fade * 0.84
    R = np.tanh((kick + bass + cR) * 0.92) * fade * 0.84
    pcm = np.clip(np.stack([L, R], axis=1) * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(str(bed_wav), "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes())

    sfx_dir = ROOT / "public" / "sfx"
    cuts = [(0.10, "paper_turn"), (5.00, "whoosh_soft"), (10.50, "click_clean"), (16.00, "whoosh_soft"), (21.50, "click_clean"), (26.00, "impact_subtle")]
    inputs = ["-f", "lavfi", "-t", f"{TOTAL_S:.3f}", "-i", f"anullsrc=r={SR}:cl=stereo"]
    parts, labels, idx = [], ["[0:a]"], 1
    if sfx_dir.exists():
        for ts, name in cuts:
            found = next((sfx_dir / f"{name}{ext}" for ext in (".wav", ".mp3", ".ogg") if (sfx_dir / f"{name}{ext}").exists()), None)
            if found:
                inputs += ["-i", str(found)]
                ms = int(round(ts * 1000))
                parts.append(f"[{idx}:a]aresample={SR},aformat=channel_layouts=stereo,adelay={ms}|{ms},volume=0.38[sx{idx}]")
                labels.append(f"[sx{idx}]"); idx += 1
    parts.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0[out]")
    run(["ffmpeg", "-y", *inputs, "-filter_complex", ";".join(parts), "-map", "[out]", "-t", f"{TOTAL_S:.3f}", "-ar", str(SR), "-ac", "2", str(sfx_wav)])
    run(["ffmpeg", "-y", "-i", str(bed_wav), "-i", str(sfx_wav), "-filter_complex", "[0:a][1:a]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=10[out]", "-map", "[out]", "-t", f"{TOTAL_S:.3f}", "-ar", str(SR), "-ac", "2", str(master_wav)])
    bed_wav.unlink(missing_ok=True); sfx_wav.unlink(missing_ok=True)
    print(f"[AUDIO OK] master_mix.wav ({TOTAL_S:.1f}s, 96 BPM documentary)")


def main():
    download_font()
    make_grain()
    wa = make_qr(CFG["whatsapp_url"], "qr_whatsapp.png")
    loc = make_qr(CFG["maps_url"], "qr_location.png")
    assert wa != loc
    fetch_map()
    fetch_press_photo()
    build_docu_audio()
    for f in sorted(ASSETS.iterdir()):
        print(f"  {f.name}: {f.stat().st_size} bytes")


if __name__ == "__main__":
    main()
