import math
import os
import random
import struct
import subprocess
import wave

OUT_DIR = "public/bin-habouba"
os.makedirs(OUT_DIR, exist_ok=True)
raw_wav = os.path.join(OUT_DIR, "master_raw.wav")
out_mp3 = os.path.join(OUT_DIR, "soundtrack_master.mp3")

SR = 44100
DUR = 25.0
N = int(SR * DUR)
rng = random.Random(202612)

hits = [4.2, 6.4, 8.0, 9.8, 13.6, 16.4, 20.0]
chords = [
    (0.0, 146.83, 4.4),    # Act I: 3D Stage D3
    (4.2, 174.61, 2.3),    # Live footage F3
    (6.4, 220.00, 1.7),    # Punch #1 A3
    (8.0, 196.00, 1.9),    # Punch #2 G3
    (9.8, 146.83, 4.0),    # Cup + Steam breath D3
    (13.6, 164.81, 3.0),   # Shop Tilt-shift E3
    (16.4, 174.61, 3.8),   # Location F3
    (20.0, 146.83, 5.0),   # Act III signature D3 resolve
]

with wave.open(raw_wav, "w") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    buf = bytearray()
    pl = 0.0
    pr = 0.0

    for i in range(N):
        t = i / SR
        master = 1.0
        if t < 0.4:
            master = t / 0.4
        elif t > DUR - 2.0:
            master = max(0.0, (DUR - t) / 2.0)

        pad = 0.0
        for st, f, d in chords:
            if st - 0.1 <= t < st + d + 0.55:
                u = max(0.0, min(1.0, (t - st) / d))
                e = math.sin(math.pi * u) ** 0.85
                pad += e * (
                    0.115 * math.sin(2 * math.pi * f * t)
                    + 0.048 * math.sin(2 * math.pi * (f * 1.5) * t + 0.25)
                    + 0.024 * math.sin(2 * math.pi * (f * 2.0) * t)
                )

        sub = 0.13 * math.sin(2 * math.pi * 73.42 * t)
        if t < 4.2:
            sub *= 0.62
        elif t >= 20.0:
            sub += 0.06 * math.sin(2 * math.pi * 110.0 * t)

        pulse = 0.0
        if (4.2 <= t < 9.8) or (13.6 <= t < 16.4):
            gp = (t - 4.2) % 0.52
            pulse = 0.085 * math.exp(-gp * 30.0) * math.sin(2 * math.pi * 78.0 * gp)

        hit = 0.0
        for h in hits:
            if h <= t < h + 0.45:
                dt = t - h
                hit += 0.21 * math.exp(-dt * 11.5) * math.sin(2 * math.pi * (92.0 - 34.0 * dt) * dt)
                hit += 0.024 * math.exp(-dt * 18.0) * (rng.random() * 2 - 1)

        # Steam hiss softly centered on Cup scene (9.8s - 13.6s)
        sl = sr = 0.0
        if 9.8 <= t <= 13.6:
            u = (t - 9.8) / 3.8
            es = math.sin(math.pi * u)
            nl = (rng.random() * 2 - 1) * 0.14
            nr = (rng.random() * 2 - 1) * 0.14
            pl = pl * 0.72 + nl * 0.28
            pr = pr * 0.72 + nr * 0.28
            sl = pl * es * 0.5
            sr = pr * es * 0.5

        L = (sub + pad * 0.96 + pulse + hit + sl) * master
        R = (sub + pad * 1.04 + pulse + hit * 0.94 + sr) * master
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
