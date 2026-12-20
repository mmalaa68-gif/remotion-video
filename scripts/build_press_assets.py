import glob, hashlib, json, os, re, shutil, subprocess, sys, urllib.request, wave
import numpy as np
import qrcode
from PIL import Image
from qrcode.constants import ERROR_CORRECT_H

OUT = "public/rve-press"
os.makedirs(OUT, exist_ok=True)

# ---- single source of truth: the SAME file the video reads ----
T = json.load(open("src/rve-press/timeline.json"))
FPS, BPM, DUR = T["fps"], T["bpm"], T["duration"] / T["fps"]
BEAT = 60.0 / BPM                       # 0.6667s = 20 frames exactly
assert abs(BEAT * FPS - T["beat"]) < 1e-6, "beat must be an integer number of frames"
SR = 44100
N = int(SR * DUR)
rng = np.random.default_rng(23)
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


def noise(n):
    return np.diff(rng.standard_normal(n), prepend=0)


def kick():
    x = t(0.4)
    ph = 2 * np.pi * np.cumsum(48 + 105 * np.exp(-x * 28)) / SR
    return np.sin(ph) * np.exp(-x * 8)


def snare():
    x = t(0.24)
    return noise(len(x)) * np.exp(-x * 20) * 0.7 + np.sin(2 * np.pi * 185 * x) * np.exp(-x * 28) * 0.5


def hat():
    x = t(0.05)
    return noise(len(x)) * np.exp(-x * 85)


def bass(f, d):
    x = t(d)
    s = np.sin(2 * np.pi * f * x) + 0.3 * np.sin(4 * np.pi * f * x)
    return s * np.minimum(1, x * 90) * np.exp(-x * 2.3)


def pad(freqs, d):
    x = t(d)
    s = sum(np.sin(2 * np.pi * f * x) for f in freqs) / len(freqs)
    return s * np.sin(np.pi * x / d) ** 2


def impact():
    x = t(0.6)
    ph = 2 * np.pi * np.cumsum(90 * np.exp(-x * 4) + 32) / SR
    return np.sin(ph) * np.exp(-x * 6) + noise(len(x)) * np.exp(-x * 16) * 0.45


def clack():
    """mechanical press clack: two short noise clicks"""
    out = np.zeros(int(0.25 * SR))
    for off, g in ((0.0, 1.0), (0.07, 0.6)):
        x = t(0.035)
        c = noise(len(x)) * np.exp(-x * 120) * g
        i = int(off * SR)
        out[i:i + len(c)] += c
    return out


def whoosh(d=0.45):
    x = t(d)
    n = rng.standard_normal(len(x))
    out = np.zeros(len(x))
    y = 0.0
    for i in range(len(x)):
        y += (0.02 + 0.5 * (i / len(x))) * (n[i] - y)
        out[i] = y
    return out * np.sin(np.pi * np.arange(len(x)) / len(x)) ** 2


def tick(freq=1320):
    x = t(0.07)
    return np.sin(2 * np.pi * freq * x) * np.exp(-x * 55)


# ---- groove (D minor, 90 BPM) ----
TOTAL_BEATS = int(DUR / BEAT)
ROOTS = [73.42, 58.27, 87.31, 65.41]
CHORDS = [[146.83, 174.61, 220], [116.54, 146.83, 174.61], [174.61, 220, 261.63], [130.81, 164.81, 196]]
K, S, H = kick(), snare(), hat()
for b in range(TOTAL_BEATS):
    add(K, b * BEAT, 0.9)
    if b % 2 == 1:
        add(S, b * BEAT, 0.38)
    if b >= 4:
        add(H, b * BEAT + BEAT / 2, 0.15)
    if b >= 8 and b % 2 == 0:
        r = ROOTS[(b // 4) % 4]
        add(bass(r, BEAT * 1.6), b * BEAT, 0.34)
        add(bass(r * 1.5, BEAT * 0.5), b * BEAT + BEAT * 1.5, 0.2)
    if b % 4 == 0 and b >= 8:
        add(pad(CHORDS[(b // 4) % 4], BEAT * 4), b * BEAT, 0.07)

# ---- picture-locked sound, all frames come from timeline.json ----
A = T["audio"]
for f in A["moves"]:                     # J-cut: whoosh LEADS the camera move
    add(whoosh(), (f - A["whooshLead"]) / FPS, 0.5)
for f in A["impacts"]:                   # impact + press clack on arrival
    add(impact(), f / FPS, 0.75)
    add(clack(), f / FPS, 0.5)
sv = T["services"]
for i in range(sv["count"]):
    add(tick(), (sv["firstLine"] + i * sv["every"]) / FPS, 0.3)
for f in T["path"]["cards"]:
    add(tick(880), f / FPS, 0.3)
p = T["proof"]
for k, f in enumerate(range(p["countFrom"], p["countTo"], 3)):
    add(tick(900 + k * 45), f / FPS, 0.16)
for f in T["contact"]["qr"] + T["contact"]["phones"]:
    add(tick(1100), f / FPS, 0.3)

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


def loudnorm_two_pass(src, dst, I=-14.0, TP=-1.5, LRA=9.0):
    """real two-pass loudnorm: measure first, then apply the measured values"""
    base = f"loudnorm=I={I}:TP={TP}:LRA={LRA}"
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", src, "-af", base + ":print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True, check=True)
    m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S).group(0))
    af = (f"{base}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
          f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-i", src, "-af", af, "-ar", "44100", "-ac", "2", dst],
                   check=True, capture_output=True)


loudnorm_two_pass(raw, os.path.join(OUT, "music.wav"))
os.remove(raw)
print("music ok")


def make_qr(data, name):
    qr = qrcode.QRCode(error_correction=ERROR_CORRECT_H, box_size=20, border=3)
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#0F0F0F", back_color="#FFFFFF").convert("RGB")
    img = img.resize((1600, 1600), Image.NEAREST)
    pth = os.path.join(OUT, name)
    img.save(pth)
    assert img.size[0] > 1500, name
    return hashlib.sha256(open(pth, "rb").read()).hexdigest()


h1 = make_qr("https://wa.me/249912431693", "qr_whatsapp.png")
h2 = make_qr("https://maps.google.com/?q=15.627336,32.532690", "qr_location.png")
assert h1 != h2, "QR fingerprints must differ"
print("QR ok", h1[:12], h2[:12])

g = rng.normal(128, 38, (1960, 1120)).clip(0, 255).astype(np.uint8)
Image.fromarray(g, "L").convert("RGB").save(os.path.join(OUT, "grain.png"))
print("grain ok")

dst = os.path.join(OUT, "Alexandria.ttf")
found = [q for q in glob.glob("**/Alexandria*.ttf", recursive=True)
         if "node_modules" not in q and os.path.abspath(q) != os.path.abspath(dst)]
if found:
    shutil.copy(found[0], dst)
    print("font reused:", found[0])
else:
    for u in ("https://raw.githubusercontent.com/google/fonts/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf",
              "https://github.com/google/fonts/raw/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf"):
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
