import math
import os
import random
import struct
import subprocess
import wave

OUT_DIR = "public/bin-habouba"
os.makedirs(OUT_DIR, exist_ok=True)
raw_wav = os.path.join(OUT_DIR, "premium_raw.wav")
out_mp3 = os.path.join(OUT_DIR, "soundtrack_premium.mp3")

SR = 44100
DUR = 22.0
N = int(SR * DUR)
rng = random.Random(2026)

# Beat-synced edit markers (seconds)
hard_hits = [2.6, 4.7, 6.2, 7.8, 11.4, 14.0, 17.6]
# 3-Act harmonic progression (D minor warm luxury coffee mood)
chords = [
    (0.0, 146.83, 2.8),    # Act I: intimate D3 opening
    (2.6, 174.61, 2.2),    # F3 spark on live footage
    (4.7, 220.00, 1.6),    # A3 punch #1
    (6.2, 196.00, 1.7),    # G3 punch #2
    (7.8, 146.83, 3.8),    # Act II breath: deep warm D3 on cup + steam
    (11.4, 164.81, 2.8),   # E3 warm shop glide
    (14.0, 174.61, 3.8),   # F3 location reveal
    (17.6, 146.83, 4.4),   # Act III resolve: full D3 + A3 signature chord
]

with wave.open(raw_wav, "w") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    buf = bytearray()
    prev_l = 0.0
    prev_r = 0.0

    for i in range(N):
        t = i / SR

        # Master envelope
        master = 1.0
        if t < 0.35:
            master = t / 0.35
        elif t > DUR - 1.9:
            master = max(0.0, (DUR - t) / 1.9)

        # Warm evolving string/pad bed
        pad = 0.0
        for st, f, d in chords:
            if st - 0.1 <= t < st + d + 0.55:
                u = max(0.0, min(1.0, (t - st) / d))
                e = math.sin(math.pi * u) ** 0.85
                pad += e * (
                    0.115 * math.sin(2 * math.pi * f * t)
                    + 0.048 * math.sin(2 * math.pi * (f * 1.5) * t + 0.25)
                    + 0.025 * math.sin(2 * math.pi * (f * 2.0) * t)
                )

        # Sub-bass anchor
        sub = 0.13 * math.sin(2 * math.pi * 73.42 * t)
        if t < 2.6:
            sub *= 0.55
        elif t >= 17.6:
            sub += 0.06 * math.sin(2 * math.pi * 110.0 * t)

        # Act II rhythmic pulse (only between 2.6s - 7.8s and 11.4s - 14.0s)
        pulse = 0.0
        if (2.6 <= t < 7.8) or (11.4 <= t < 14.0):
            gp = (t - 2.6) % 0.52
            pulse = 0.085 * math.exp(-gp * 30.0) * math.sin(2 * math.pi * 78.0 * gp)

        # Crisp filmic transition impact synced to each cut
        hit = 0.0
        for h in hard_hits:
            if h <= t < h + 0.45:
                dt = t - h
                hit += 0.21 * math.exp(-dt * 11.5) * math.sin(2 * math.pi * (92.0 - 34.0 * dt) * dt)
                hit += 0.024 * math.exp(-dt * 18.0) * (rng.random() * 2 - 1)

        # Delicate real-feel steam breath during Cup scene (7.8s - 11.4s)
        steam = 0.0
        if 7.8 <= t <= 11.4:
            u = (t - 7.8) / 3.6
            env_s = math.sin(math.pi * u)
            nl = (rng.random() * 2 - 1) * 0.14
            nr = (rng.random() * 2 - 1) * 0.14
            prev_l = prev_l * 0.72 + nl * 0.28
            prev_r = prev_r * 0.72 + nr * 0.28
            steam_l = prev_l * env_s * 0.48
            steam_r = prev_r * env_s * 0.48
        else:
            steam_l = steam_r = 0.0

        L = (sub + pad * 0.96 + pulse + hit + steam_l) * master
        R = (sub + pad * 1.04 + pulse + hit * 0.94 + steam_r) * master
        buf += struct.pack(
            "<hh",
            max(-32767, min(32767, int(L * 32767))),
            max(-32767, min(32767, int(R * 32767))),
        )
    wf.writeframes(buf)

subprocess.run(
    [
        "ffmpeg", "-y", "-i", raw_wav,
        "-af", "lowpass=f=5400,loudnorm=I=-14:TP=-1.2:LRA=10",
        "-c:a", "libmp3lame", "-b:a", "192k", out_mp3,
    ],
    check=True,
)
os.remove(raw_wav)
print("Built:", out_mp3)
