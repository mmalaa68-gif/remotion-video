import hashlib, os, subprocess, sys, urllib.request, wave
import numpy as np
import qrcode
from PIL import Image
from qrcode.constants import ERROR_CORRECT_H

OUT = "public/rve-editorial"
os.makedirs(OUT, exist_ok=True)
SR, DUR, BPM = 44100, 30.0, 110
N = int(SR * DUR)
BEAT = 60.0 / BPM
rng = np.random.default_rng(7)
mix = np.zeros(N)


def add(sig, start):
    i = int(start * SR)
    if i >= N:
        return
    j = min(N, i + len(sig))
    mix[i:j] += sig[: j - i]


def kick():
    tt = np.arange(int(0.35 * SR)) / SR
    f = 45 + 95 * np.exp(-tt * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9) * 0.9


def hat():
    tt = np.arange(int(0.06 * SR)) / SR
    n = np.diff(rng.standard_normal(len(tt)), prepend=0)
    return n * np.exp(-tt * 70) * 0.18


def bass(freq, dur):
    tt = np.arange(int(dur * SR)) / SR
    s = np.sin(2 * np.pi * freq * tt) + 0.3 * np.sin(4 * np.pi * freq * tt)
    return s * np.minimum(1, tt * 80) * np.exp(-tt * 2.2) * 0.35


def whoosh(dur=0.9):
    n = rng.standard_normal(int(dur * SR))
    out = np.zeros_like(n)
    y, L = 0.0, len(n)
    for i in range(L):
        y += (0.02 + 0.5 * (i / L)) * (n[i] - y)
        out[i] = y
    env = np.sin(np.pi * np.arange(L) / L) ** 2
    return out * env * 0.8


K, H = kick(), hat()
total_beats = int(DUR / BEAT) + 1
for b in range(total_beats):
    add(K, b * BEAT)
    add(H, b * BEAT + BEAT / 2)
notes = [55.0, 55.0, 65.41, 49.0]
for bar in range(total_beats // 4 + 1):
    t0 = bar * 4 * BEAT
    add(bass(notes[bar % 4], BEAT * 1.8), t0)
    add(bass(notes[bar % 4] * (1.5 if bar % 2 else 1), BEAT * 1.8), t0 + 2 * BEAT)
for ts in (5.0, 11.0, 20.0, 24.0):
    add(whoosh(), ts - 0.8)

mix /= np.max(np.abs(mix)) * 1.05
fade = np.ones(N)
fi, fo = int(1.0 * SR), int(1.5 * SR)
fade[:fi] = np.linspace(0, 1, fi)
fade[-fo:] = np.linspace(1, 0, fo)
pcm = (mix * fade * 32767).astype(np.int16)
raw = os.path.join(OUT, "raw.wav")
with wave.open(raw, "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
subprocess.run(
    ["ffmpeg", "-y", "-i", raw, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
     "-ar", "44100", "-ac", "2", os.path.join(OUT, "music.wav")],
    check=True, capture_output=True)
os.remove(raw)


def make_qr(data, name):
    qr = qrcode.QRCode(error_correction=ERROR_CORRECT_H, box_size=20, border=3)
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#0F0F0F", back_color="#FFFFFF").convert("RGB")
    img = img.resize((1600, 1600), Image.NEAREST)
    p = os.path.join(OUT, name)
    img.save(p)
    assert img.size[0] > 1500 and os.path.getsize(p) > 1500, name
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


h1 = make_qr("https://wa.me/249912431693", "qr_whatsapp.png")
h2 = make_qr("https://maps.google.com/?q=15.627336,32.532690", "qr_location.png")
assert h1 != h2
print("QR sha256:", h1[:16], h2[:16])

font_path = os.path.join(OUT, "Alexandria.ttf")
urls = [
    "https://github.com/google/fonts/raw/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf",
    "https://raw.githubusercontent.com/google/fonts/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf",
]
ok = False
for u in urls:
    try:
        req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 raqam-build"})
        data = urllib.request.urlopen(req, timeout=60).read()
        if len(data) > 50000:
            open(font_path, "wb").write(data)
            ok = True
            break
    except Exception as e:
        print("font try failed:", e, file=sys.stderr)
print("font ok" if ok else "WARNING: using fallback font")
print("assets done")
