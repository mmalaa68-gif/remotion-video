import numpy as np
import wave
from pathlib import Path

RATE = 48000
DURATION = 15.0
N = int(RATE * DURATION)

t = np.arange(N) / RATE
audio = np.zeros(N, dtype=np.float64)

def add(signal, volume=1.0):
    global audio
    audio[:] += signal * volume

# Deep cinematic bass
bass = (
    np.sin(2*np.pi*55*t) * 0.48 +
    np.sin(2*np.pi*82.4*t) * 0.18 +
    np.sin(2*np.pi*110*t) * 0.10
)
add(bass, 0.42)

# Musical harmonic atmosphere
for freq, vol in [
    (110, 0.11),
    (164.81, 0.075),
    (220, 0.055),
    (329.63, 0.035),
    (440, 0.025)
]:
    add(np.sin(2*np.pi*freq*t) *
        (0.5+0.5*np.sin(2*np.pi*0.08*t)), vol)

# Slow evolving pad
pad = (
    np.sin(2*np.pi*146.83*t) +
    np.sin(2*np.pi*174.61*t*1.001) +
    np.sin(2*np.pi*220*t*0.999)
) / 3

add(pad * (0.5+0.5*np.sin(2*np.pi*0.06*t)), 0.13)

# Rhythmic pulse: 120 BPM
beat = 60/120

for k in range(int(DURATION/beat)+1):
    start = k*beat
    idx = int(start*RATE)
    length = min(int(0.22*RATE), N-idx)

    if length <= 0:
        continue

    x = np.arange(length)/RATE

    # Kick
    if k % 2 == 0:
        envelope = np.exp(-x*19)
        sweep = 70 - 30*np.minimum(x/0.22,1)
        phase = 2*np.pi*np.cumsum(sweep)/RATE
        audio[idx:idx+length] += (
            np.sin(phase)*envelope*0.45
        )

    # Percussive metallic click
    noise = np.random.default_rng(k).normal(0,1,length)
    envelope = np.exp(-x*48)
    audio[idx:idx+length] += noise*envelope*0.025

# Cinematic transition impacts
for moment in [0.2,3.0,6.0,9.0,12.0,14.0]:
    idx=int(moment*RATE)
    length=min(int(1.0*RATE),N-idx)
    if length<=0:
        continue

    x=np.arange(length)/RATE
    sweep=90-65*x
    phase=2*np.pi*np.cumsum(sweep)/RATE
    impact=np.sin(phase)*np.exp(-x*5)
    add_array=impact*0.28
    audio[idx:idx+length] += add_array

# Intro and outro fades
fade_in=np.minimum(t/1.1,1)
fade_out=np.minimum((DURATION-t)/1.8,1)
audio *= fade_in*fade_out

# Soft saturation
audio=np.tanh(audio*1.6)

# Stereo width
left=audio
right=np.roll(audio, 180)*0.98
stereo=np.column_stack((left,right))

peak=np.max(np.abs(stereo))
if peak>0:
    stereo=stereo*(0.88/peak)

pcm=(stereo*32767).astype(np.int16)

out=Path(__file__).resolve().parents[1]/"music.wav"
with wave.open(str(out),"wb") as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(RATE)
    f.writeframes(pcm.tobytes())

print(f"Soundtrack created: {out}")
