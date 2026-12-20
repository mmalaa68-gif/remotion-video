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
OUT = ROOT / "experiments" / "hyperframes-raqam"
ASSETS = OUT / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)

SR = 48000
TOTAL_S = 30.0
HEADERS = {"User-Agent": "MatbaatRaqamHyperFrames/1.0 (https://github.com/mmalaa68-gif/remotion-video)"}


def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def download_alexandria_font():
    dst = ASSETS / "Alexandria.ttf"
    url = "https://github.com/google/fonts/raw/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf"
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        dst.write_bytes(resp.read())
    assert dst.stat().st_size > 40_000, "Font download too small"
    print(f"[FONT OK] Alexandria.ttf ({dst.stat().st_size} bytes)")


def make_qr(url: str, filename: str) -> str:
    path = ASSETS / filename
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=12,
        border=2,
    )
    qr.add_data(url)
    qr.make(fit=True)
    # Pure black on white for 100% reliable rendering & phone camera scanning
    img = qr.make_image(fill_color="#0F0F0F", back_color="#FFFFFF").convert("RGB")
    img.save(str(path), format="PNG")
    sz = path.stat().st_size
    assert sz > 1500, f"QR too small: {filename} ({sz} bytes)"
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    print(f"[QR OK] {filename} ({sz} bytes) sha256={digest[:16]}... -> {url}")
    return digest


def make_grain():
    rng = np.random.default_rng(42)
    noise = rng.normal(128, 22, (512, 512)).clip(0, 255).astype(np.uint8)
    alpha = np.full((512, 512), 18, dtype=np.uint8)
    Image.fromarray(np.dstack([noise, noise, noise, alpha]), mode="RGBA").save(str(ASSETS / "grain.png"))


def latlon_to_tile(lat: float, lon: float, zoom: int):
    lat_r = math.radians(lat)
    n = 2.0 ** zoom
    return (
        int((lon + 180.0) / 360.0 * n),
        int((1.0 - math.asinh(math.tan(lat_r)) / math.pi) / 2.0 * n),
    )


def fetch_bahri_map():
    dst = ASSETS / "bahri_map.jpg"
    cx, cy = latlon_to_tile(15.627336, 32.532690, 15)
    canvas = Image.new("RGB", (768, 768), (22, 22, 22))
    ok = 0
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            tx, ty = cx + dx, cy + dy
            url = f"https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/15/{ty}/{tx}"
            try:
                req = urllib.request.Request(url, headers=HEADERS)
                with urllib.request.urlopen(req, timeout=12) as resp:
                    tp = ASSETS / f"_t_{tx}_{ty}.jpg"
                    tp.write_bytes(resp.read())
                    canvas.paste(Image.open(tp).convert("RGB"), ((dx + 1) * 256, (dy + 1) * 256))
                    tp.unlink(missing_ok=True)
                    ok += 1
            except Exception as e:
                print(f"[WARN] Map tile {tx},{ty}: {e}")
    canvas = ImageEnhance.Contrast(canvas).enhance(1.10)
    canvas.save(str(dst), format="JPEG", quality=92)
    print(f"[MAP OK] bahri_map.jpg ({ok}/9 tiles)")


def fetch_press_photo():
    dst = ASSETS / "photo_press.jpg"
    for q in ("offset printing press machine", "printing press ink", "letterpress printing"):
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
                img = ImageEnhance.Contrast(img).enhance(1.12)
                img = ImageEnhance.Color(img).enhance(0.90)
                img.save(str(dst), format="JPEG", quality=92)
                tmp.unlink(missing_ok=True)
                print(f"[PHOTO OK] {pg.get('title')} ({img.size[0]}x{img.size[1]})")
                return
        except Exception as e:
            print(f"[WARN] Wikimedia '{q}': {e}")
            time.sleep(0.7)
    # Clean editorial carbon grid fallback (never flat blue!)
    arr = np.full((1080, 1080, 3), 24, dtype=np.uint8)
    for y in range(0, 1080, 28):
        arr[y:y+2, :, :] = 48
    Image.fromarray(arr).save(str(dst), format="JPEG", quality=92)
    print("[PHOTO WARN] Used carbon halftone fallback.")


def build_groove_audio():
    bed_wav = ASSETS / "_bed.wav"
    sfx_wav = ASSETS / "_sfx.wav"
    master_wav = ASSETS / "master_mix.wav"

    n = int(SR * TOTAL_S)
    t = np.linspace(0, TOTAL_S, n, endpoint=False, dtype=np.float32)
    beat_s = 0.50  # 120 BPM
    bar_s = 2.00
    beat_phase = np.mod(t, beat_s)
    bar_idx = np.floor(t / bar_s).astype(np.int32)
    rng = np.random.default_rng(7)

    kick_gate = np.clip((t - 0.5) / 1.0, 0.0, 1.0) * np.clip((TOTAL_S - 2.0 - t) / 1.6, 0.0, 1.0)
    kick_env = np.exp(-beat_phase * 22.0) * (beat_phase < 0.28)
    kick_phase = 2.0 * np.pi * (44.0 * beat_phase + (74.0 / 34.0) * (1.0 - np.exp(-beat_phase * 34.0)))
    kick = np.sin(kick_phase) * kick_env * 0.58 * kick_gate
    sc = 1.0 - 0.42 * np.exp(-beat_phase * 11.0) * kick_gate

    roots = np.array([55.00, 43.65, 65.41, 49.00], dtype=np.float32)
    fb = roots[bar_idx % 4]
    sub_p = np.mod(t, 0.25)
    bass_env = np.exp(-sub_p * 5.0) * (0.68 + 0.32 * (np.mod(np.floor(t / 0.25), 2) == 0))
    bass = (np.sin(2*np.pi*fb*t)*0.82 + np.sin(2*np.pi*fb*2*t)*0.22) * bass_env * sc * 0.34

    noise = rng.normal(0.0, 1.0, n).astype(np.float32)
    hp = np.diff(noise, prepend=noise[0])
    hat_p = np.mod(t + 0.25, beat_s)
    hat = hp * np.exp(-hat_p * 58.0) * (hat_p < 0.09) * 0.11 * kick_gate

    chords = [
        [220.00, 261.63, 329.63, 392.00],
        [174.61, 220.00, 261.63, 329.63],
        [196.00, 261.63, 329.63, 392.00],
        [196.00, 246.94, 293.66, 392.00],
    ]
    bar_p = np.mod(t, bar_s)
    c_env = np.exp(-bar_p * 1.45) * np.minimum(1.0, bar_p / 0.03)
    cL = np.zeros(n, dtype=np.float32)
    cR = np.zeros(n, dtype=np.float32)
    for ci in range(4):
        m = (bar_idx % 4) == ci
        for j, fq in enumerate(chords[ci]):
            w = np.sin(2*np.pi*fq*t + j*0.5) * (0.26 / (j + 1.0))
            cL += w * (1.0 if j % 2 == 0 else 0.72) * m
            cR += w * (0.72 if j % 2 == 0 else 1.0) * m
    cL *= c_env * sc * 0.42
    cR *= c_env * sc * 0.42

    fade = np.minimum(1.0, t / 0.8) * np.minimum(1.0, np.maximum(0.0, (TOTAL_S - t) / 2.2))
    L = np.tanh((kick + bass + hat + cL) * 0.95) * fade * 0.85
    R = np.tanh((kick + bass + hat*0.92 + cR) * 0.95) * fade * 0.85
    pcm = np.clip(np.stack([L, R], axis=1) * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(str(bed_wav), "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes())

    # Optional real Freesound CC0 SFX at scene cuts (0.0, 4.5, 9.5, 14.5, 19.5, 24.0s)
    sfx_dir = ROOT / "public" / "sfx"
    cuts = [(0.05, "paper_turn"), (4.50, "whoosh_soft"), (9.50, "impact_subtle"), (14.50, "whoosh_soft"), (19.50, "click_clean"), (24.00, "impact_subtle")]
    inputs = ["-f", "lavfi", "-t", f"{TOTAL_S:.3f}", "-i", f"anullsrc=r={SR}:cl=stereo"]
    parts, labels, idx = [], ["[0:a]"], 1
    if sfx_dir.exists():
        for ts, name in cuts:
            found = next((sfx_dir / f"{name}{ext}" for ext in (".wav", ".mp3", ".ogg") if (sfx_dir / f"{name}{ext}").exists()), None)
            if found:
                inputs += ["-i", str(found)]
                ms = int(round(ts * 1000))
                parts.append(f"[{idx}:a]aresample={SR},aformat=channel_layouts=stereo,adelay={ms}|{ms},volume=0.40[sx{idx}]")
                labels.append(f"[sx{idx}]"); idx += 1
    parts.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0[out]")
    run(["ffmpeg", "-y", *inputs, "-filter_complex", ";".join(parts), "-map", "[out]", "-t", f"{TOTAL_S:.3f}", "-ar", str(SR), "-ac", "2", str(sfx_wav)])
    run(["ffmpeg", "-y", "-i", str(bed_wav), "-i", str(sfx_wav), "-filter_complex", "[0:a][1:a]amix=inputs=2:normalize=0,loudnorm=I=-15:TP=-1.2:LRA=9[out]", "-map", "[out]", "-t", f"{TOTAL_S:.3f}", "-ar", str(SR), "-ac", "2", str(master_wav)])
    bed_wav.unlink(missing_ok=True); sfx_wav.unlink(missing_ok=True)
    print(f"[AUDIO OK] master_mix.wav ({TOTAL_S:.1f}s, 120 BPM + SFX)")


def main():
    download_alexandria_font()
    make_grain()
    sha_wa = make_qr("https://wa.me/249912431693", "qr_whatsapp.png")
    sha_loc = make_qr("https://maps.google.com/?q=15.627336,32.532690", "qr_location.png")
    assert sha_wa != sha_loc, "QR codes must be distinct!"
    fetch_bahri_map()
    fetch_press_photo()
    build_groove_audio()
    print("=== ASSETS VERIFIED ===")
    for f in sorted(ASSETS.iterdir()):
        print(f"  {f.name}: {f.stat().st_size} bytes")


if __name__ == "__main__":
    main()
