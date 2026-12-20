import hashlib
import math
import subprocess
import urllib.request
import wave
from pathlib import Path

import numpy as np
import qrcode
from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "public" / "rve_assets"
ASSETS.mkdir(parents=True, exist_ok=True)
SR = 48000
TOTAL_S = 30.0
HEADERS = {"User-Agent": "MatbaatRaqamRVE/1.0 (https://github.com/mmalaa68-gif/remotion-video)"}


def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def make_qr(url: str, name: str) -> str:
    p = ASSETS / name
    qr = qrcode.QRCode(version=None, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=12, border=2)
    qr.add_data(url)
    qr.make(fit=True)
    qr.make_image(fill_color="#0F0F0F", back_color="#FFFFFF").convert("RGB").save(str(p), format="PNG")
    assert p.stat().st_size > 1500
    sha = hashlib.sha256(p.read_bytes()).hexdigest()
    print(f"[QR OK] {name} ({p.stat().st_size}B) sha256={sha[:16]}...")
    return sha


def latlon_to_tile(lat: float, lon: float, z: int):
    lr = math.radians(lat)
    n = 2.0 ** z
    return int((lon + 180.0) / 360.0 * n), int((1.0 - math.asinh(math.tan(lr)) / math.pi) / 2.0 * n)


def fetch_map():
    dst = ASSETS / "bahri_map.jpg"
    cx, cy = latlon_to_tile(15.627336, 32.532690, 15)
    canvas = Image.new("RGB", (768, 768), (13, 31, 28))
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
    ImageEnhance.Contrast(canvas).enhance(1.10).save(str(dst), format="JPEG", quality=92)
    print(f"[MAP OK] bahri_map.jpg ({ok}/9 tiles)")


def download_font():
    dst = ASSETS / "Alexandria.ttf"
    url = "https://github.com/google/fonts/raw/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf"
    with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=20) as r:
        dst.write_bytes(r.read())
    assert dst.stat().st_size > 40_000
    print(f"[FONT OK] Alexandria.ttf ({dst.stat().st_size}B)")


def build_audio():
    bed = ASSETS / "_bed.wav"
    out = ASSETS / "rve_audio.mp3"
    n = int(SR * TOTAL_S)
    t = np.linspace(0, TOTAL_S, n, endpoint=False, dtype=np.float32)
    beat_s = 60.0 / 124.0
    bp = np.mod(t, beat_s)
    bi = np.floor(t / (beat_s * 4)).astype(np.int32)
    rng = np.random.default_rng(124)

    gate = np.clip((t - 0.3) / 0.8, 0, 1) * np.clip((TOTAL_S - 1.8 - t) / 1.4, 0, 1)
    kp = 2 * np.pi * (46 * bp + (78 / 36) * (1 - np.exp(-bp * 36)))
    kick = np.sin(kp) * np.exp(-bp * 24) * (bp < 0.25) * 0.54 * gate
    sc = 1 - 0.42 * np.exp(-bp * 12) * gate

    roots = np.array([65.41, 49.00, 55.00, 43.65], dtype=np.float32)
    fb = roots[bi % 4]
    sub_p = np.mod(t, beat_s * 0.5)
    bass = (np.sin(2*np.pi*fb*t)*0.82 + np.sin(2*np.pi*fb*2*t)*0.22) * np.exp(-sub_p * 5.2) * sc * 0.32

    hp = np.diff(rng.normal(0, 1, n).astype(np.float32), prepend=0)
    hat_p = np.mod(t + beat_s * 0.5, beat_s)
    hat = hp * np.exp(-hat_p * 60) * (hat_p < 0.08) * 0.11 * gate

    chords = [
        [261.63, 329.63, 392.00],
        [196.00, 246.94, 293.66],
        [220.00, 261.63, 329.63],
        [174.61, 220.00, 261.63],
    ]
    bar_p = np.mod(t, beat_s * 4)
    ce = np.exp(-bar_p * 1.6) * np.minimum(1, bar_p / 0.04)
    cL = np.zeros(n, dtype=np.float32)
    cR = np.zeros(n, dtype=np.float32)
    for ci in range(4):
        m = (bi % 4) == ci
        for j, fq in enumerate(chords[ci]):
            w = np.sin(2*np.pi*fq*t + j*0.5) * (0.28 / (j + 1))
            cL += w * (1 if j % 2 == 0 else 0.72) * m
            cR += w * (0.72 if j % 2 == 0 else 1) * m
    cL *= ce * sc * 0.42
    cR *= ce * sc * 0.42

    fade = np.minimum(1, t / 0.7) * np.minimum(1, np.maximum(0, (TOTAL_S - t) / 2.0))
    L = np.tanh((kick + bass + hat + cL) * 0.94) * fade * 0.85
    R = np.tanh((kick + bass + hat*0.92 + cR) * 0.94) * fade * 0.85
    pcm = np.clip(np.stack([L, R], axis=1) * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(str(bed), "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes())

    run(["ffmpeg", "-y", "-i", str(bed), "-af", "loudnorm=I=-15:TP=-1.2:LRA=9", "-b:a", "192k", str(out)])
    bed.unlink(missing_ok=True)
    print(f"[AUDIO OK] rve_audio.mp3 ({TOTAL_S:.1f}s, 124 BPM)")


def main():
    download_font()
    wa = make_qr("https://wa.me/249912431693", "qr_whatsapp.png")
    loc = make_qr("https://maps.google.com/?q=15.627336,32.532690", "qr_location.png")
    assert wa != loc
    fetch_map()
    build_audio()


if __name__ == "__main__":
    main()
