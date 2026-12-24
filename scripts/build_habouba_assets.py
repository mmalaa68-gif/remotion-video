import math
import os
import random
import struct
import subprocess
import wave

OUT_DIR = "public/bin-habouba"
os.makedirs(OUT_DIR, exist_ok=True)

# 1. Static film grain PNG tile (256x256) - avoids heavy SVG feTurbulence
grain_path = os.path.join(OUT_DIR, "grain.png")
try:
    from PIL import Image
    rng = random.Random(42)
    img = Image.new("RGBA", (256, 256))
    px = img.load()
    for y in range(256):
        for x in range(256):
            v = rng.randint(95, 165)
            px[x, y] = (v, v, v, 38)
    img.save(grain_path)
except Exception:
    subprocess.run(
        [
            "ffmpeg", "-y", "-f", "lavfi",
            "-i", "color=c=gray:s=256x256:d=1",
            "-vf", "noise=alls=22:allf=t+u",
            "-frames:v", "1", grain_path,
        ],
        check=True,
    )

# 2. Warm Hijaz-inspired coffee commercial soundtrack (26.0s stereo WAV -> MP3)
SR = 44100
DUR = 26.0
N = int(SR * DUR)
raw_wav = os.path.join(OUT_DIR, "soundtrack_raw.wav")
final_mp3 = os.path.join(OUT_DIR, "soundtrack.mp3")

# D Hijaz / warm acoustic frequencies (Hz)
notes = [
    (0.0, 146.83, 5.0),   # D3
    (4.5, 155.56, 4.2),   # Eb3
    (8.5, 185.00, 4.8),   # F#3
    (13.0, 196.00, 4.8),  # G3
    (17.5, 146.83, 3.8),  # D3
    (21.0, 220.00, 5.0),  # A3 -> D3 warmth
]
hits = [0.05, 4.5, 8.5, 13.0, 17.5, 21.0]
rng = random.Random(7)

with wave.open(raw_wav, "w") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    frames = bytearray()
    for i in range(N):
        t = i / SR
        # Master fade in/out
        env_master = 1.0
        if t < 0.8:
            env_master = t / 0.8
        elif t > DUR - 1.6:
            env_master = max(0.0, (DUR - t) / 1.6)

        # Deep warm coffeehouse bass drone
        pad = 0.14 * math.sin(2 * math.pi * 73.42 * t)
        pad += 0.08 * math.sin(2 * math.pi * 110.0 * t + 0.3)

        # Warm evolving Hijaz chords
        chord = 0.0
        for st, f, d in notes:
            if st <= t < st + d:
                u = (t - st) / d
                e = math.sin(math.pi * u) ** 1.3
                chord += e * (
                    0.11 * math.sin(2 * math.pi * f * t)
                    + 0.05 * math.sin(2 * math.pi * (f * 2.0) * t)
                    + 0.025 * math.sin(2 * math.pi * (f * 1.5) * t)
                )

        # Subtle gentle roast-shaker / heartbeat pulse
        beat_phase = (t % 0.85)
        pulse = 0.06 * math.exp(-beat_phase * 28.0) * math.sin(2 * math.pi * 92.0 * beat_phase)
        if t < 1.0 or t > 24.5:
            pulse *= 0.2

        # Soft transition hits (warm low thump + subtle air)
        tr = 0.0
        for h in hits:
            if h <= t < h + 0.65:
                dt = t - h
                tr += 0.18 * math.exp(-dt * 9.0) * math.sin(2 * math.pi * (68.0 - 20.0 * dt) * dt)
                tr += 0.025 * math.exp(-dt * 12.0) * (rng.random() * 2 - 1)

        # Very delicate warm vinyl/roast crackle bed
        crackle = 0.004 * (rng.random() * 2 - 1)
        if rng.random() < 0.0007:
            crackle += 0.03 * (rng.random() * 2 - 1)

        L = (pad + chord * 0.98 + pulse + tr + crackle) * env_master
        R = (pad + chord * 1.02 + pulse + tr + crackle * 0.9) * env_master
        sL = max(-32767, min(32767, int(L * 32767)))
        sR = max(-32767, min(32767, int(R * 32767)))
        frames += struct.pack("<hh", sL, sR)
    wf.writeframes(frames)

subprocess.run(
    [
        "ffmpeg", "-y", "-i", raw_wav,
        "-af", "lowpass=f=4200,loudnorm=I=-15:TP=-1.5:LRA=11",
        "-c:a", "libmp3lame", "-b:a", "192k", final_mp3,
    ],
    check=True,
)
os.remove(raw_wav)
print("Generated:", grain_path, final_mp3)
