import math
import os
import json
import urllib.request
from io import BytesIO
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
from PIL import Image, ImageEnhance, ImageOps

os.makedirs("public/fonts", exist_ok=True)
HEADERS = {"User-Agent": "Mozilla/5.0"}

# ==========================================================
# 1) Download real Arabic geometric font (Cairo)
# ==========================================================
FONT_URLS = {
    "public/fonts/Cairo-Bold.ttf": "https://github.com/google/fonts/raw/main/ofl/cairo/Cairo%5Bslnt%2Cwght%5D.ttf"
}
for dest, url in FONT_URLS.items():
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=20) as r:
            with open(dest, "wb") as f:
                f.write(r.read())
        print(f"Downloaded font: {dest}")
    except Exception as e:
        print(f"Font download warn: {e}")

# ==========================================================
# 2) Stitch real satellite imagery + export EXACT pixel coords
# ==========================================================
def latlon_to_tile(lat, lon, z):
    n = 2.0 ** z
    x = (lon + 180.0) / 360.0 * n
    lr = math.radians(lat)
    y = (1.0 - math.log(math.tan(lr) + 1.0 / math.cos(lr)) / math.pi) / 2.0 * n
    return x, y

def build_map(out_path, center_lat, center_lon, zoom, out_w=1080, out_h=1920):
    cx, cy = latlon_to_tile(center_lat, center_lon, zoom)
    tile_sz = 256
    tiles_x = math.ceil(out_w / tile_sz) + 2
    tiles_y = math.ceil(out_h / tile_sz) + 2
    start_tx = int(math.floor(cx - tiles_x / 2))
    start_ty = int(math.floor(cy - tiles_y / 2))

    canvas = Image.new("RGB", (tiles_x * tile_sz, tiles_y * tile_sz), (7, 14, 28))
    for dx in range(tiles_x):
        for dy in range(tiles_y):
            tx, ty = start_tx + dx, start_ty + dy
            url = f"https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{zoom}/{ty}/{tx}"
            try:
                req = urllib.request.Request(url, headers=HEADERS)
                with urllib.request.urlopen(req, timeout=15) as resp:
                    tile = Image.open(BytesIO(resp.read())).convert("RGB")
                    canvas.paste(tile, (dx * tile_sz, dy * tile_sz))
            except Exception as e:
                print(f"tile warn {zoom}/{ty}/{tx}: {e}")

    px_cx = (cx - start_tx) * tile_sz
    px_cy = (cy - start_ty) * tile_sz
    left = int(px_cx - out_w / 2)
    top = int(px_cy - out_h / 2)
    cropped = canvas.crop((left, top, left + out_w, top + out_h))

    # Cinema royal-navy & muted-gold LUT grade
    gray = ImageOps.grayscale(cropped)
    tinted = ImageOps.colorize(gray, black="#040812", mid="#0E2245", white="#DFC690")
    graded = Image.blend(cropped, tinted, 0.74)
    graded = ImageEnhance.Contrast(graded).enhance(1.26)
    graded = ImageEnhance.Brightness(graded).enhance(0.86)
    graded.save(out_path, "JPEG", quality=93)

    def to_pixel(lat, lon):
        tx, ty = latlon_to_tile(lat, lon, zoom)
        return round((tx - start_tx) * tile_sz - left, 1), round((ty - start_ty) * tile_sz - top, 1)

    return to_pixel

WIDE_CENTER = (15.606, 32.528)
KHARTOUM_PT = (15.585, 32.525)
RAQAM_PT = (15.627336, 32.532690)

wide_proj = build_map("public/map_wide.jpg", WIDE_CENTER[0], WIDE_CENTER[1], 13, 1080, 1920)
build_map("public/map_zoom.jpg", RAQAM_PT[0], RAQAM_PT[1], 16, 1080, 1920)

k_x, k_y = wide_proj(*KHARTOUM_PT)
r_x, r_y = wide_proj(*RAQAM_PT)

with open("src/mapData.ts", "w", encoding="utf-8") as f:
    f.write(
        "export const MAP_DATA = "
        + json.dumps({"khartoum": {"x": k_x, "y": k_y}, "raqam": {"x": r_x, "y": r_y}}, indent=2)
        + ";\n"
    )
print(f"Exported src/mapData.ts -> Khartoum({k_x},{k_y}) Raqam({r_x},{r_y})")

# ==========================================================
# 3) Studio-grade vectorized cinematic score & SFX (44.1kHz)
# ==========================================================
sr = 44100
dur = 75.0
N = int(sr * dur)
t = np.linspace(0, dur, N, endpoint=False, dtype=np.float64)

def lowpass(sig, cutoff, order=3):
    sos = butter(order, min(cutoff, sr * 0.45) / (sr / 2), btype="low", output="sos")
    return sosfilt(sos, sig).astype(np.float64)

def bandpass(sig, low, high, order=2):
    sos = butter(order, [low / (sr / 2), min(high, sr * 0.45) / (sr / 2)], btype="band", output="sos")
    return sosfilt(sos, sig).astype(np.float64)

def make_detuned_pad(freq, start, end, gain=0.14, cutoff=700, fade_in=2.2, fade_out=2.8):
    mask = (t >= start) & (t < end)
    idx = np.where(mask)[0]
    if len(idx) == 0:
        return np.zeros(N, dtype=np.float64), np.zeros(N, dtype=np.float64)
    lt = t[idx] - start
    seg_dur = end - start
    env = np.ones_like(lt)
    fi = np.minimum(1.0, lt / fade_in)
    fo = np.minimum(1.0, (seg_dur - lt) / fade_out)
    env = (fi ** 1.6) * (fo ** 1.4)

    detunes = [-0.011, -0.006, -0.002, 0.0, 0.0025, 0.007, 0.012]
    L = np.zeros_like(lt)
    R = np.zeros_like(lt)
    for k, d in enumerate(detunes):
        f = freq * (1.0 + d)
        # Warm soft-saw using first 6 harmonics
        wave = np.zeros_like(lt)
        for h in range(1, 7):
            wave += (np.sin(2 * np.pi * f * h * lt + k * 0.8 + h * 0.3) / (h ** 1.35))
        pan = k / (len(detunes) - 1)
        L += wave * (1.0 - pan * 0.7)
        R += wave * (0.3 + pan * 0.7)

    L = lowpass(L / len(detunes), cutoff) * env * gain
    R = lowpass(R / len(detunes), cutoff) * env * gain
    out_l = np.zeros(N, dtype=np.float64)
    out_r = np.zeros(N, dtype=np.float64)
    out_l[idx] = L
    out_r[idx] = R
    return out_l, out_r

def add_pluck(out_l, out_r, freq, time_s, gain=0.11, pan=0.5):
    i0 = int(time_s * sr)
    plen = int(2.4 * sr)
    if i0 >= N:
        return
    i1 = min(N, i0 + plen)
    lt = np.linspace(0, (i1 - i0) / sr, i1 - i0, endpoint=False, dtype=np.float64)
    env = (1.0 - np.exp(-lt * 180.0)) * np.exp(-lt * 2.1)
    tone = (
        0.70 * np.sin(2 * np.pi * freq * lt)
        + 0.25 * np.sin(2 * np.pi * freq * 2.0 * lt) * np.exp(-lt * 3.5)
        + 0.12 * np.sin(2 * np.pi * freq * 3.0 * lt) * np.exp(-lt * 6.0)
    ) * env * gain
    out_l[i0:i1] += tone * (1.0 - pan * 0.55)
    out_r[i0:i1] += tone * (0.45 + pan * 0.55)

L = np.zeros(N, dtype=np.float64)
R = np.zeros(N, dtype=np.float64)

# Chord progression: Am9 -> Fmaj7 -> Dm9 (quiet) -> Gsus4 (journey) -> Cmaj9 (new era) -> Am(add9) (finale)
chords = [
    (0.0, 12.5, [110.0, 164.81, 196.0, 246.94], 680, 0.22),
    (11.0, 26.5, [87.31, 130.81, 164.81, 220.0], 820, 0.26),
    (25.0, 38.5, [73.42, 110.0, 174.61], 460, 0.20),
    (37.0, 50.5, [98.0, 146.83, 196.0, 261.63], 1050, 0.29),
    (49.0, 63.5, [130.81, 196.0, 246.94, 293.66], 1250, 0.30),
    (62.0, 75.0, [110.0, 164.81, 220.0, 329.63], 1150, 0.28),
]
for s, e, notes, cut, g in chords:
    for f in notes:
        pl, pr = make_detuned_pad(f, s, e, gain=g / len(notes) * 1.45, cutoff=cut)
        L += pl
        R += pr
    # Deep sub root
    sl, sr_ch = make_detuned_pad(notes[0] / 2.0, s, e, gain=0.14, cutoff=140)
    L += sl
    R += sr_ch

# Sparse expressive piano/harp plucks synchronized to pacing
arp = [
    (2.6, 440.0, 0.35), (4.2, 329.63, 0.65), (6.0, 392.0, 0.4), (8.2, 493.88, 0.7),
    (12.2, 349.23, 0.3), (14.0, 440.0, 0.7), (16.2, 523.25, 0.4), (19.0, 392.0, 0.6), (22.0, 440.0, 0.45),
    (27.5, 293.66, 0.5), (31.5, 349.23, 0.5),
    (38.5, 392.0, 0.3), (40.2, 493.88, 0.7), (42.0, 587.33, 0.35), (44.0, 523.25, 0.65), (46.2, 659.25, 0.45),
    (50.5, 523.25, 0.35), (52.5, 587.33, 0.65), (54.5, 659.25, 0.4), (57.0, 783.99, 0.6), (59.5, 659.25, 0.5),
    (63.6, 440.0, 0.5), (64.1, 659.25, 0.3), (64.6, 880.0, 0.7),
]
for ts, freq, pan in arp:
    add_pluck(L, R, freq, ts, gain=0.11 if ts < 62 else 0.14, pan=pan)

# Cinematic stereo whooshes + sub impacts at every chapter cut
rng = np.random.default_rng(42)
scene_cuts = [11.0, 25.0, 37.0, 49.0, 62.0]
for idx, c in enumerate(scene_cuts):
    # Pre-cut whoosh riser
    w_len = int(1.15 * sr)
    i0 = max(0, int((c - 0.85) * sr))
    i1 = min(N, i0 + w_len)
    seg_n = i1 - i0
    noise = rng.standard_normal(seg_n).astype(np.float64)
    filtered = bandpass(noise, 180, 2600, order=2)
    pos = np.linspace(0, 1, seg_n, dtype=np.float64)
    w_env = np.sin(np.pi * pos) ** 2.2 * 0.24
    pan = pos if idx % 2 == 0 else 1.0 - pos
    L[i0:i1] += filtered * w_env * (1.0 - pan * 0.65)
    R[i0:i1] += filtered * w_env * (0.35 + pan * 0.65)

    # Low sub-boom impact
    b_len = int(1.8 * sr)
    bi0 = int(c * sr)
    bi1 = min(N, bi0 + b_len)
    blt = np.linspace(0, (bi1 - bi0) / sr, bi1 - bi0, endpoint=False, dtype=np.float64)
    f_sweep = 36.0 + 68.0 * np.exp(-blt * 7.5)
    phase = 2 * np.pi * np.cumsum(f_sweep) / sr
    boom = np.sin(phase) * np.exp(-blt * 2.6) * 0.38
    L[bi0:bi1] += boom
    R[bi0:bi1] += boom

# Opening ink drop resonant chime at 1.65s
add_pluck(L, R, 587.33, 1.65, gain=0.16, pan=0.5)
add_pluck(L, R, 1174.66, 1.65, gain=0.07, pan=0.5)

# Lush stereo ping-pong delay (reverb illusion)
for delay_s, feedback in [(0.34, 0.30), (0.68, 0.20), (1.05, 0.12)]:
    d = int(delay_s * sr)
    if d < N:
        L[d:] += R[:-d] * feedback
        R[d:] += L[:-d] * feedback

# Master fade in/out & soft limiter
master_env = np.minimum(1.0, t / 1.8) * np.minimum(1.0, (dur - t) / 3.8)
L = np.tanh(L * master_env * 1.15)
R = np.tanh(R * master_env * 1.15)
L = np.nan_to_num(L, nan=0.0, posinf=0.0, neginf=0.0)
R = np.nan_to_num(R, nan=0.0, posinf=0.0, neginf=0.0)
peak = max(float(np.max(np.abs(L))), float(np.max(np.abs(R))))
print(f"Audio stats BEFORE norm -> peak={peak:.4f}, rms={float(np.sqrt(np.mean(L**2))):.4f}")
if peak < 1e-4:
    raise RuntimeError("Soundtrack generated silence!")
L = (L / peak * 0.89 * 32767.0).astype(np.int16)
R = (R / peak * 0.89 * 32767.0).astype(np.int16)

stereo = np.column_stack((L, R))
wavfile.write("public/soundtrack.wav", sr, stereo)
print("Generated studio soundtrack: public/soundtrack.wav")
