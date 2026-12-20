#!/usr/bin/env python3
"""Build assets for experiments/raqam-ink-editorial/"""
from __future__ import annotations
import hashlib, os, subprocess, sys
from pathlib import Path
import numpy as np

try:
    import qrcode
    from qrcode.constants import ERROR_CORRECT_H
except ImportError:
    subprocess.check_call([sys.executable, "-m", "pip", "install", "qrcode[pil]", "-q"])
    import qrcode
    from qrcode.constants import ERROR_CORRECT_H

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "assets" / "raqam-ink"
OUT.mkdir(parents=True, exist_ok=True)

WHATSAPP_URL = "https://wa.me/249912431693"
LOCATION_URL = "https://maps.google.com/?q=15.627336,32.532690"
LAT, LON = 15.627336, 32.532690

def make_qr(data: str, filename: str) -> Path:
    qr = qrcode.QRCode(version=None, error_correction=ERROR_CORRECT_H, box_size=14, border=3)
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#0F0F0F", back_color="#FFFFFF")
    path = OUT / filename
    img.save(path)
    size = path.stat().st_size
    sha = hashlib.sha256(path.read_bytes()).hexdigest()[:16]
    print(f"  QR {filename}: {size} bytes, SHA256={sha}")
    if size < 1500:
        raise RuntimeError(f"{filename} too small ({size} < 1500)")
    return path

def fetch_map() -> Path:
    import urllib.request
    url = (
        "https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/export"
        f"?bbox={LON-0.008},{LAT-0.006},{LON+0.008},{LAT+0.006}"
        "&bboxSR=4326&imageSR=4326&size=840,520&format=jpg&f=image"
    )
    path = OUT / "map_bahri.jpg"
    req = urllib.request.Request(url, headers={"User-Agent": "MATBAAT-RAQAM-video/1.0 (educational)"})
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            path.write_bytes(resp.read())
        print(f"  Map saved: {path.stat().st_size} bytes")
    except Exception as e:
        print(f"  Map fetch failed ({e}), creating placeholder")
        from PIL import Image, ImageDraw
        img = Image.new("RGB", (840, 520), (30, 45, 40))
        d = ImageDraw.Draw(img)
        d.text((300, 240), "BAHRI MAP", fill=(200, 200, 180))
        img.save(path, quality=90)
    return path

def make_music_120bpm(duration_s: float = 34.0) -> Path:
    sr = 44100
    t = np.linspace(0, duration_s, int(sr * duration_s), endpoint=False)
    bpm = 120
    beat = 60.0 / bpm
    kick = np.zeros_like(t)
    for i in range(int(duration_s / beat) + 1):
        start = i * beat
        idx = (t >= start) & (t < start + 0.12)
        env = np.exp(-35 * (t[idx] - start))
        kick[idx] += 0.7 * env * np.sin(2 * np.pi * 55 * (t[idx] - start))
    hat = np.zeros_like(t)
    rng = np.random.default_rng(42)
    for i in range(int(duration_s / (beat / 2)) + 1):
        start = i * (beat / 2) + beat / 4
        idx = (t >= start) & (t < start + 0.04)
        env = np.exp(-80 * (t[idx] - start))
        hat[idx] += 0.12 * env * rng.standard_normal(idx.sum())
    bass = 0.18 * np.sin(2 * np.pi * 55 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * (bpm / 60) * t))
    mix = kick + hat + bass
    mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.85
    mix_i16 = (mix * 32767).astype(np.int16)
    raw = OUT / "music_raw.wav"
    import wave
    with wave.open(str(raw), "w") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(mix_i16.tobytes())
    out = OUT / "music.mp3"
    cmd = ["ffmpeg", "-y", "-i", str(raw), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
           "-ar", "44100", "-ac", "2", "-b:a", "192k", str(out)]
    subprocess.run(cmd, check=True, capture_output=True)
    raw.unlink(missing_ok=True)
    print(f"  Music: {out.stat().st_size} bytes (120 BPM, loudnorm)")
    return out

def main() -> None:
    print("Building raqam-ink-editorial assets...")
    qr1 = make_qr(WHATSAPP_URL, "qr_whatsapp.png")
    qr2 = make_qr(LOCATION_URL, "qr_location.png")
    h1 = hashlib.sha256(qr1.read_bytes()).hexdigest()
    h2 = hashlib.sha256(qr2.read_bytes()).hexdigest()
    if h1 == h2:
        raise RuntimeError("QR hashes are identical")
    print("  QR hashes differ: OK")
    fetch_map()
    make_music_120bpm(34.0)
    print("Done → public/assets/raqam-ink/")

if __name__ == "__main__":
    main()
