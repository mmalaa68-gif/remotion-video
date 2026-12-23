import math, struct, wave, random

SR = 44100
DUR = 13.0
N = int(SR * DUR)
buf = [0.0] * N

def add_kick(t0, amp=0.65):
    start = int(t0 * SR)
    length = int(0.18 * SR)
    for i in range(length):
        if start + i >= N: break
        t = i / SR
        freq = 150.0 * math.exp(-26.0 * t) + 46.0
        env = math.exp(-18.0 * t)
        buf[start + i] += amp * env * math.sin(2 * math.pi * freq * t)

def add_hit(t0, amp=0.45):
    start = int(t0 * SR)
    length = int(0.24 * SR)
    for i in range(length):
        if start + i >= N: break
        t = i / SR
        env = math.exp(-14.0 * t)
        tone = math.sin(2 * math.pi * 220 * t) * 0.5 + math.sin(2 * math.pi * 440 * t) * 0.25
        noise = (random.random() * 2 - 1) * 0.35 * math.exp(-32.0 * t)
        buf[start + i] += amp * env * (tone + noise)

# Kick on every beat (120 BPM = every 0.5s)
b = 0.0
while b < DUR:
    add_kick(b, 0.7 if int(round(b / 0.5)) % 4 == 0 else 0.48)
    b += 0.5

# Scene change press hit on every bar (2.0s)
for bar_t in [0.0, 2.0, 4.0, 6.0, 8.0, 10.0, 12.0]:
    add_hit(bar_t, 0.55 if bar_t == 10.0 else 0.35)

# Riser sweeping into Bar 6 climax (8.0s -> 10.0s)
rs, re = int(8.0 * SR), int(10.0 * SR)
for i in range(rs, min(re, N)):
    p = (i - rs) / (re - rs)
    t = (i - rs) / SR
    f = 180.0 + 1200.0 * (p ** 2.4)
    buf[i] += 0.26 * (p ** 1.8) * (0.65 * math.sin(2 * math.pi * f * t) + 0.35 * (random.random() * 2 - 1))

with wave.open("out/raqam-soundtrack.wav", "w") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    frames = bytearray()
    for s in buf:
        v = max(-0.98, min(0.98, s))
        frames += struct.pack("<h", int(v * 32767))
    w.writeframes(frames)
print("✅ WAV soundtrack generated: out/raqam-soundtrack.wav")
