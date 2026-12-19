import math
import os
import wave
import struct
import urllib.request
from PIL import Image, ImageEnhance, ImageOps

os.makedirs("public", exist_ok=True)

# -------- 1) Download & stitch real satellite maps --------
def latlon_to_tile(lat, lon, z):
    n = 2.0 ** z
    x = (lon + 180.0) / 360.0 * n
    lr = math.radians(lat)
    y = (1.0 - math.log(math.tan(lr) + 1.0 / math.cos(lr)) / math.pi) / 2.0 * n
    return x, y

def build_map(out_path, center_lat, center_lon, zoom, out_w=1080, out_h=1920, grade=True):
    cx, cy = latlon_to_tile(center_lat, center_lon, zoom)
    tile_sz = 256
    tiles_x = math.ceil(out_w / tile_sz) + 2
    tiles_y = math.ceil(out_h / tile_sz) + 2
    start_tx = int(math.floor(cx - tiles_x / 2))
    start_ty = int(math.floor(cy - tiles_y / 2))

    canvas = Image.new("RGB", (tiles_x * tile_sz, tiles_y * tile_sz), (11, 22, 44))
    headers = {"User-Agent": "Mozilla/5.0"}

    for dx in range(tiles_x):
        for dy in range(tiles_y):
            tx = start_tx + dx
            ty = start_ty + dy
            url = f"https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{zoom}/{ty}/{tx}"
            try:
                req = urllib.request.Request(url, headers=headers)
                with urllib.request.urlopen(req, timeout=15) as resp:
                    from io import BytesIO
                    tile = Image.open(BytesIO(resp.read())).convert("RGB")
                    canvas.paste(tile, (dx * tile_sz, dy * tile_sz))
            except Exception as e:
                print(f"tile warn {zoom}/{ty}/{tx}: {e}")

    px_cx = (cx - start_tx) * tile_sz
    px_cy = (cy - start_ty) * tile_sz
    left = int(px_cx - out_w / 2)
    top = int(px_cy - out_h / 2)
    cropped = canvas.crop((left, top, left + out_w, top + out_h))

    if grade:
        gray = ImageOps.grayscale(cropped)
        tinted = ImageOps.colorize(gray, black="#050B18", mid="#102447", white="#D8C39A")
        cropped = Image.blend(cropped, tinted, 0.72)
        cropped = ImageEnhance.Contrast(cropped).enhance(1.22)
        cropped = ImageEnhance.Brightness(cropped).enhance(0.88)

    cropped.save(out_path, "JPEG", quality=92)
    print(f"Saved {out_path}")

# Wide Nile confluence view (Khartoum + Khartoum Bahri)
build_map("public/map_wide.jpg", 15.605, 32.528, 13, 1080, 1920)
# Exact Raqam Printing Press location zoom (15.627336, 32.532690)
build_map("public/map_zoom.jpg", 15.627336, 32.532690, 16, 1080, 1920)

# -------- 2) Synthesize cinematic soundtrack + SFX --------
sr = 44100
dur = 75.0
n_samples = int(sr * dur)

def clamp_s(v):
    return max(-1.0, min(1.0, v))

with wave.open("public/soundtrack.wav", "w") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(sr)

    scene_cuts = [11.0, 25.0, 37.0, 49.0, 62.0]
    buf = bytearray()

    for i in range(n_samples):
        t = i / sr

        # Master envelope
        env = 1.0
        if t < 2.0:
            env = t / 2.0
        elif t > 71.0:
            env = max(0.0, (75.0 - t) / 4.0)

        # Shift emotional chord progression by chapter
        if t < 25.0:
            f1, f2, f3 = 55.0, 82.41, 110.0  # A1 warm root
        elif t < 37.0:
            f1, f2, f3 = 48.99, 73.42, 98.0  # G1 reflective low
        elif t < 49.0:
            f1, f2, f3 = 55.0, 82.41, 130.81  # rise toward transition
        elif t < 62.0:
            f1, f2, f3 = 65.41, 98.0, 130.81  # C2 confident lift
        else:
            f1, f2, f3 = 55.0, 110.0, 164.81  # A2 warm heroic resolution

        # Warm evolving ambient pad
        lfo = 0.72 + 0.28 * math.sin(2 * math.pi * 0.14 * t)
        pad_l = (
            0.24 * math.sin(2 * math.pi * f1 * t)
            + 0.14 * math.sin(2 * math.pi * f2 * t + 0.4)
            + 0.08 * math.sin(2 * math.pi * f3 * t + 0.9)
        ) * lfo
        pad_r = (
            0.24 * math.sin(2 * math.pi * f1 * t + 0.15)
            + 0.14 * math.sin(2 * math.pi * f2 * t + 0.65)
            + 0.08 * math.sin(2 * math.pi * f3 * t + 1.2)
        ) * lfo

        # Subtle slow heartbeat pulse (except quiet chapter 3)
        pulse_gain = 0.16 if (t < 25.0 or t >= 39.0) and t < 69.0 else 0.05
        beat_phase = t % 1.0
        beat = math.exp(-beat_phase * 9.0) * math.sin(2 * math.pi * 52.0 * beat_phase) * pulse_gain

        # Transition risers / soft sub hits at scene cuts
        hit = 0.0
        for c in scene_cuts:
            dt = t - c
            if 0.0 <= dt < 1.3:
                hit += math.exp(-dt * 4.5) * math.sin(2 * math.pi * (85.0 - dt * 32.0) * dt) * 0.34
            elif -0.8 <= dt < 0.0:
                prog = (dt + 0.8) / 0.8
                hit += (prog ** 2) * math.sin(2 * math.pi * (60.0 + prog * 180.0) * t) * 0.09

        # Opening ink drop ping
        if 1.6 <= t < 2.6:
            dt = t - 1.6
            hit += math.exp(-dt * 7.0) * math.sin(2 * math.pi * 520.0 * dt) * 0.20

        # Final logo shimmer chord at 63.5s
        if 63.5 <= t < 69.0:
            dt = t - 63.5
            hit += math.exp(-dt * 0.9) * (
                0.10 * math.sin(2 * math.pi * 220.0 * dt)
                + 0.08 * math.sin(2 * math.pi * 329.63 * dt)
                + 0.07 * math.sin(2 * math.pi * 440.0 * dt)
            )

        left = clamp_s((pad_l + beat + hit) * env * 0.85)
        right = clamp_s((pad_r + beat + hit) * env * 0.85)
        buf.extend(struct.pack("<hh", int(left * 32767), int(right * 32767)))

    wf.writeframes(buf)
print("Saved public/soundtrack.wav")
