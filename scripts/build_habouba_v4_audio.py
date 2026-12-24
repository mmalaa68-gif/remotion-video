import math
import os
import random
import struct
import subprocess
import wave

OUT_DIR = "public/bin-habouba"
os.makedirs(OUT_DIR, exist_ok=True)
base_mp3 = os.path.join(OUT_DIR, "soundtrack_v2.mp3")
steam_wav = os.path.join(OUT_DIR, "steam_sfx.wav")
out_mp3 = os.path.join(OUT_DIR, "soundtrack_v4.mp3")

SR = 44100
DUR = 24.0
N = int(SR * DUR)
rng = random.Random(24)

# Gentle filtered coffee-steam hiss peaking softly during Scene 2 (3.4-6.9s) and Scene 5 (12.5-16.3s)
with wave.open(steam_wav, "w") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    buf = bytearray()
    prev_l = 0.0
    prev_r = 0.0
    for i in range(N):
        t = i / SR
        env = 0.0
        # Scene 2 soft steam bed
        if 3.4 <= t <= 6.9:
            u = (t - 3.4) / 3.5
            env = max(env, 0.35 * math.sin(math.pi * u))
        # Scene 5 cup steam peak
        if 12.5 <= t <= 16.3:
            u = (t - 12.5) / 3.8
            env = max(env, 0.65 * math.sin(math.pi * u))
        # Subtle pink-ish noise
        nl = (rng.random() * 2 - 1) * 0.14
        nr = (rng.random() * 2 - 1) * 0.14
        prev_l = prev_l * 0.72 + nl * 0.28
        prev_r = prev_r * 0.72 + nr * 0.28
        sL = max(-32767, min(32767, int(prev_l * env * 32767)))
        sR = max(-32767, min(32767, int(prev_r * env * 32767)))
        buf += struct.pack("<hh", sL, sR)
    wf.writeframes(buf)

if os.path.exists(base_mp3):
    # Extend base soundtrack gently to 24.0s and mix with soft steam layer
    subprocess.run(
        [
            "ffmpeg", "-y",
            "-stream_loop", "1", "-i", base_mp3,
            "-i", steam_wav,
            "-filter_complex",
            "[0:a]atrim=0:24.0,afade=t=out:st=22.4:d=1.6,volume=0.92[m];"
            "[1:a]highpass=f=900,lowpass=f=5200,volume=0.45[s];"
            "[m][s]amix=inputs=2:duration=first:dropout_transition=0,loudnorm=I=-14:TP=-1.2:LRA=10[out]",
            "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "192k", out_mp3,
        ],
        check=True,
    )
else:
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", steam_wav,
            "-af", "loudnorm=I=-15:TP=-1.5:LRA=10",
            "-c:a", "libmp3lame", "-b:a", "192k", out_mp3,
        ],
        check=True,
    )

os.remove(steam_wav)
print("Built:", out_mp3)
