import glob, hashlib, os, shutil, subprocess, sys, urllib.request, wave
import numpy as np
import qrcode
from PIL import Image
from qrcode.constants import ERROR_CORRECT_H

OUT = "public/rve-kinetic"
os.makedirs(OUT, exist_ok=True)

FPS, BPM, DUR = 30, 100, 30.0
BEAT = 60.0 / BPM            # 0.6s = 18 frames exactly
SR = 44100
N = int(SR * DUR)
rng = np.random.default_rng(11)
mix = np.zeros(N)


def add(sig, start, gain=1.0):
    i = int(round(start * SR))
    if i >= N or i + len(sig) <= 0:
        return
    s = 0
    if i < 0:
        s, i = -i, 0
    seg = sig[s:]
    j = min(N, i + len(seg))
    mix[i:j] += seg[: j - i] * gain


def t(d):
    return np.arange(int(d * SR)) / SR


def kick():
    x = t(0.38)
    ph = 2 * np.pi * np.cumsum(46 + 110 * np.exp(-x * 30)) / SR
    return np.sin(ph) * np.exp(-x * 9)


def snare():
    x = t(0.22)
    noise = np.diff(rng.standard_normal(len(x)), prepend=0)
    return noise * np.exp(-x * 22) * 0.7 + np.sin(2 * np.pi * 190 * x) * np.exp(-x * 30) * 0.5


def hat():
    x = t(0.05)
    return np.diff(rng.standard_normal(len(x)), prepend=0) * np.exp(-x * 80)


def bass(f, d):
    x = t(d)
    s = np.sin(2 * np.pi * f * x) + 0.28 * np.sin(4 * np.pi * f * x)
    return s * np.minimum(1, x * 90) * np.exp(-x * 2.4)


def pad(freqs, d):
    x = t(d)
    s = sum(np.sin(2 * np.pi * f * x) for f in freqs) / len(freqs)
    return s * np.sin(np.pi * x / d) ** 2


def impact():
    x = t(0.6)
    ph = 2 * np.pi * np.cumsum(95 * np.exp(-x * 4) + 32) / SR
    body = np.sin(ph) * np.exp(-x * 6)
    burst = np.diff(rng.standard_normal(len(x)), prepend=0) * np.exp(-x * 16) * 0.5
    return body + burst


def whoosh(d=0.5):
    x = t(d)
    n = rng.standard_normal(len(x))
    out = np.zeros(len(x))
    y = 0.0
    for i in range(len(x)):
        y += (0.02 + 0.5 * (i / len(x))) * (n[i] - y)
        out[i] = y
    return out * np.sin(np.pi * np.arange(len(x)) / len(x)) ** 2


def tick():
    x = t(0.07)
    return np.sin(2 * np.pi * 1320 * x) * np.exp(-x * 55)


TOTAL_BEATS = int(DUR / BEAT)
ROOTS = [55.0, 43.65, 65.41, 49.0]
CHORDS = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]]
K, S, H = kick(), snare(), hat()

for b in range(TOTAL_BEATS):
    add(K, b * BEAT, 0.9)
    if b % 2 == 1:
        add(S, b * BEAT, 0.4)
    if b >= 4:
        add(H, b * BEAT + BEAT / 2, 0.16)
    if b >= 8 and b % 2 == 0:
        add(bass(ROOTS[(b // 4) % 4], BEAT * 1.7), b * BEAT, 0.34)
        add(bass(ROOTS[(b // 4) % 4] * 1.5, BEAT * 0.6), b * BEAT + BEAT * 1.5, 0.22)
    if b % 4 == 0 and b >= 8:
        add(pad(CHORDS[(b // 4) % 4], BEAT * 4), b * BEAT, 0.07)

# Scene starts in frames (all beat-aligned) -> impact + pre-whoosh
SCENES_F = [0, 144, 342, 540, 684]
for fr in SCENES_F:
    st = fr / FPS
    add(impact(), st, 0.8)
    add(whoosh(), st - 0.5, 0.5)
# S1 word hits and title hit
for fr in (18, 36, 54, 72):
    add(impact()[: int(0.25 * SR)], fr / FPS, 0.5)
# S2 year changes
for fr in (144 + 54, 144 + 108):
    add(impact()[: int(0.3 * SR)], fr / FPS, 0.5)
# S3 service line ticks
for i in range(8):
    add(tick(), (342 + 12 + i * 18) / FPS, 0.3)

mix /= np.max(np.abs(mix)) * 1.05
fade = np.ones(N)
fo = int(1.6 * SR)
fade[-fo:] = np.linspace(1, 0, fo)
pcm = (mix * fade * 32767).astype(np.int16)
raw = os.path.join(OUT, "raw.wav")
with wave.open(raw, "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
subprocess.run(
    ["ffmpeg", "-y", "-i", raw, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-ac", "2",
     os.path.join(OUT, "music.wav")], check=True, capture_output=True)
os.remove(raw)
print("music ok")


# ---------- QR (two separate, pure black on white) ----------
def make_qr(data, name):
    qr = qrcode.QRCode(error_correction=ERROR_CORRECT_H, box_size=20, border=3)
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#0F0F0F", back_color="#FFFFFF").convert("RGB")
    img = img.resize((1600, 1600), Image.NEAREST)
    p = os.path.join(OUT, name)
    img.save(p)
    assert img.size[0] > 1500, name
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


h1 = make_qr("https://wa.me/249912431693", "qr_whatsapp.png")
h2 = make_qr("https://maps.google.com/?q=15.627336,32.532690", "qr_location.png")
assert h1 != h2, "QR fingerprints must differ"
print("QR ok", h1[:12], h2[:12])

# ---------- static grain (no SVG feTurbulence) ----------
g = rng.normal(128, 38, (1960, 1120)).clip(0, 255).astype(np.uint8)
Image.fromarray(g, "L").convert("RGB").save(os.path.join(OUT, "grain.png"))
print("grain ok")

# ---------- Alexandria font: reuse local copy first, then download ----------
dst = os.path.join(OUT, "Alexandria.ttf")
found = [p for p in glob.glob("**/Alexandria*.ttf", recursive=True)
         if "node_modules" not in p and os.path.abspath(p) != os.path.abspath(dst)]
if found:
    shutil.copy(found[0], dst)
    print("font reused:", found[0])
else:
    urls = [
        "https://raw.githubusercontent.com/google/fonts/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf",
        "https://github.com/google/fonts/raw/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf",
    ]
    for u in urls:
        try:
            req = urllib.request.Request(u, headers={"User-Agent": "raqam-video-build/1.0"})
            data = urllib.request.urlopen(req, timeout=60).read()
            if len(data) > 50000:
                open(dst, "wb").write(data)
                print("font downloaded")
                break
        except Exception as e:
            print("font download failed:", e, file=sys.stderr)
if not os.path.exists(dst):
    print("ERROR: Alexandria.ttf not available - refusing to render with a fallback font", file=sys.stderr)
    sys.exit(1)
print("assets done")
