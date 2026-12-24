import math
import os
import random
import struct
import subprocess
import wave

OUT_DIR = "public/bin-habouba"
os.makedirs(OUT_DIR, exist_ok=True)

# 1. Cutout hero product using rembg (with safe fallback so CI never breaks)
hero_src = os.path.join(OUT_DIR, "hero.jpg")
hero_cut = os.path.join(OUT_DIR, "hero_cutout.png")
cutout_ok = False
try:
    from rembg import remove
    from PIL import Image
    with open(hero_src, "rb") as f:
        out_bytes = remove(f.read())
    with open(hero_cut, "wb") as f:
        f.write(out_bytes)
    img = Image.open(hero_cut).convert("RGBA")
    if img.size[0] > 100 and img.getchannel("A").getbbox() is not None:
        cutout_ok = True
        print("Created clean cutout:", hero_cut, img.size)
except Exception as e:
    print("rembg fallback triggered:", e)

if not cutout_ok:
    # Copy original as PNG fallback so staticFile always resolves
    from PIL import Image
    Image.open(hero_src).convert("RGBA").save(hero_cut)
    print("Saved full-frame fallback:", hero_cut)

# 2. Static subtle cinema grain tile
grain_path = os.path.join(OUT_DIR, "grain_v2.png")
try:
    from PIL import Image
    rng = random.Random(101)
    g = Image.new("RGBA", (256, 256))
    px = g.load()
    for y in range(256):
        for x in range(256):
            v = rng.randint(100, 160)
            px[x, y] = (v, v, v, 32)
    g.save(grain_path)
except Exception:
    pass

# 3. Rhythmic 21.5s coffee commercial soundtrack synced to exact 8 cuts
SR = 44100
DUR = 21.5
N = int(SR * DUR)
raw_wav = os.path.join(OUT_DIR, "soundtrack_v2_raw.wav")
final_mp3 = os.path.join(OUT_DIR, "soundtrack_v2.mp3")

cuts = [0.0, 2.8, 5.2, 7.8, 10.1, 12.4, 14.8, 17.2]
chords = [
    (0.0, 146.83, 2.8),   # D3 tension macro
    (2.8, 185.00, 2.4),   # F#3 hero reveal
    (5.2, 155.56, 2.6),   # Eb3 live motion
    (7.8, 146.83, 2.3),   # D3 snap
    (10.1, 196.00, 2.3),  # G3 rhythm
    (12.4, 220.00, 2.4),  # A3 crema peak
    (14.8, 185.00, 2.4),  # F#3 shop warmth
    (17.2, 146.83, 4.3),  # D3 resolve / signature
]
rng = random.Random(17)

with wave.open(raw_wav, "w") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    buf = bytearray()
    for i in range(N):
        t = i / SR
        env = 1.0
        if t < 0.25:
            env = t / 0.25
        elif t > DUR - 1.2:
            env = max(0.0, (DUR - t) / 1.2)

        # Warm sub-bass coffeehouse resonance
        sub = 0.14 * math.sin(2 * math.pi * 73.42 * t)
        sub += 0.06 * math.sin(2 * math.pi * 110.0 * t)

        # Evolving Hijaz harmonic shimmer
        pad = 0.0
        for st, f, d in chords:
            if st <= t < st + d + 0.35:
                u = min(1.0, (t - st) / d)
                e = math.sin(math.pi * u) ** 0.9
                pad += e * (
                    0.095 * math.sin(2 * math.pi * f * t)
                    + 0.042 * math.sin(2 * math.pi * f * 2.0 * t + 0.2)
                    + 0.02 * math.sin(2 * math.pi * f * 1.5 * t)
                )

        # Commercial driving soft pulse (0.58s groove)
        gp = t % 0.58
        groove = 0.055 * math.exp(-gp * 32.0) * math.sin(2 * math.pi * 88.0 * gp)
        if t > 18.8:
            groove *= max(0.0, (21.5 - t) / 2.7)

        # Crisp optical match-cut whoosh + sub thump on every edit point
        hit = 0.0
        for c in cuts:
            if c - 0.12 <= t < c + 0.42:
                dt = t - c
                if dt >= 0:
                    hit += 0.22 * math.exp(-dt * 11.0) * math.sin(2 * math.pi * (82.0 - 28.0 * dt) * dt)
                    hit += 0.03 * math.exp(-dt * 16.0) * (rng.random() * 2 - 1)
                else:
                    hit += 0.022 * ((dt + 0.12) / 0.12) * (rng.random() * 2 - 1)

        L = (sub + pad * 0.96 + groove + hit) * env
        R = (sub + pad * 1.04 + groove + hit * 0.95) * env
        buf += struct.pack(
            "<hh",
            max(-32767, min(32767, int(L * 32767))),
            max(-32767, min(32767, int(R * 32767))),
        )
    wf.writeframes(buf)

subprocess.run(
    [
        "ffmpeg", "-y", "-i", raw_wav,
        "-af", "lowpass=f=4800,loudnorm=I=-14:TP=-1.2:LRA=10",
        "-c:a", "libmp3lame", "-b:a", "192k", final_mp3,
    ],
    check=True,
)
os.remove(raw_wav)
print("Generated v2 assets successfully.")
