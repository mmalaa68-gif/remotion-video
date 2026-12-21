import wave
from pathlib import Path
import numpy as np

out = Path("experiments/sgcrtvt-manim/audio.wav")
out.parent.mkdir(parents=True, exist_ok=True)
sr = 44100
dur = 19.0
n = int(sr * dur)
t = np.linspace(0, dur, n, endpoint=False)
beat = 0.5  # 120 BPM

mix = 0.14 * np.sin(2 * np.pi * 55.0 * t) * (0.8 + 0.2 * np.sin(2 * np.pi * t / 4.0))
for b in range(int(dur / beat)):
    idx = int(b * beat * sr)
    ln = int(0.09 * sr)
    end = min(n, idx + ln)
    lt = np.linspace(0, (end - idx) / sr, end - idx, endpoint=False)
    mix[idx:end] += 0.18 * np.sin(2 * np.pi * (120 * np.exp(-lt * 28) + 48) * lt) * np.exp(-lt * 22)

for st, f0 in [(0.2, 880.0), (2.6, 1046.5), (7.6, 1174.6), (12.4, 987.7), (16.2, 1318.5)]:
    idx = int(st * sr)
    ln = int(0.32 * sr)
    end = min(n, idx + ln)
    lt = np.linspace(0, (end - idx) / sr, end - idx, endpoint=False)
    mix[idx:end] += 0.14 * np.sin(2 * np.pi * f0 * lt) * (1 - np.exp(-lt * 90)) * np.exp(-lt * 9)

fi, fo = int(0.15 * sr), int(1.4 * sr)
mix[:fi] *= np.linspace(0, 1, fi)
mix[-fo:] *= np.linspace(1, 0, fo)
pcm = ((mix / (np.max(np.abs(mix)) + 1e-9)) * 0.85 * 32767).astype(np.int16)

with wave.open(str(out), "wb") as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(sr)
    wf.writeframes(pcm.tobytes())
assert out.exists() and out.stat().st_size > 10000
print(f"[OK] Generated {out} ({out.stat().st_size:,} B)")
