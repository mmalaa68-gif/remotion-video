import math, os, struct, subprocess, wave

SR = 44100
DUR = 90.0
OUT_DIR = "public/ottoman"
os.makedirs(OUT_DIR, exist_ok=True)
WAV = os.path.join(OUT_DIR, "soundtrack.wav")
MP3 = os.path.join(OUT_DIR, "soundtrack.mp3")

# Gentle D minor pentatonic historical ambient bed + soft frame-drum pulse + scene swells
cuts = [0.0, 6.0, 18.0, 30.0, 42.0, 55.0, 68.0, 79.0]
n_samples = int(SR * DUR)

with wave.open(WAV, "w") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    buf = bytearray()
    for i in range(n_samples):
        t = i / SR
        # Warm low drone (D2 + A2)
        drone = 0.14 * math.sin(2 * math.pi * 73.42 * t) + 0.08 * math.sin(2 * math.pi * 110.0 * t)
        # Slow harmonic pad shimmer
        pad = 0.05 * math.sin(2 * math.pi * 146.83 * t) * (0.55 + 0.45 * math.sin(2 * math.pi * 0.12 * t))
        pad += 0.03 * math.sin(2 * math.pi * 220.0 * t) * (0.5 + 0.5 * math.cos(2 * math.pi * 0.09 * t))
        # Subtle frame-drum heartbeat every 1.25s
        beat = t % 1.25
        drum = 0.09 * math.exp(-beat * 18.0) * math.sin(2 * math.pi * 58.0 * beat)
        # Soft swell on scene transitions
        swell = 0.0
        for c in cuts:
            d = abs(t - c)
            if d < 0.7:
                swell += 0.12 * math.exp(-d * 4.5) * math.sin(2 * math.pi * 293.66 * t)
        # Fade in/out
        env = min(1.0, t / 2.0) * min(1.0, (DUR - t) / 2.5)
        sig = max(-0.95, min(0.95, (drone + pad + drum + swell) * env))
        s = int(sig * 32767)
        buf += struct.pack("<hh", s, s)
    wf.writeframes(buf)

subprocess.run([
    "ffmpeg", "-y", "-i", WAV,
    "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
    "-codec:a", "libmp3lame", "-qscale:a", "4", MP3
], check=True)
os.remove(WAV)
print("Generated:", MP3)
