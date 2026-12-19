import os
import numpy as np
from scipy.io import wavfile
import qrcode

os.makedirs("public", exist_ok=True)
os.makedirs("src", exist_ok=True)

# 1) Generate real per-frame audio-reactive energy envelope (2250 frames @ 30fps)
sr, data = wavfile.read("public/soundtrack.wav")
if data.ndim > 1:
    mono = data.astype(np.float64).mean(axis=1)
else:
    mono = data.astype(np.float64)
mono = np.abs(mono)

total_frames = 2250
samples_per_frame = max(1, len(mono) // total_frames)
energies = []
for f in range(total_frames):
    seg = mono[f * samples_per_frame : (f + 1) * samples_per_frame]
    rms = float(np.sqrt(np.mean(seg ** 2))) if len(seg) > 0 else 0.0
    energies.append(rms)

arr = np.array(energies, dtype=np.float64)
mx = float(np.max(arr)) if np.max(arr) > 1e-9 else 1.0
arr = np.clip(arr / mx, 0.0, 1.0)
# Smooth attack/release for cinematic pulsing
smooth = []
val = 0.0
for x in arr:
    val = val * 0.68 + float(x) * 0.32
    smooth.append(round(val, 3))

with open("src/audioEnergy.ts", "w", encoding="utf-8") as f:
    f.write("export const AUDIO_ENERGY: number[] = " + str(smooth) + ";\n")
print(f"Saved src/audioEnergy.ts ({len(smooth)} frames)")

# 2) Generate scannable brushed-gold-on-navy QR code for Raqam Printing Press location
maps_url = "https://maps.google.com/?q=15.627336,32.532690"
qr = qrcode.QRCode(
    version=2,
    error_correction=qrcode.constants.ERROR_CORRECT_H,
    box_size=12,
    border=2,
)
qr.add_data(maps_url)
qr.make(fit=True)
img = qr.make_image(fill_color="#EBD49E", back_color="#081226").convert("RGB")
img.save("public/location_qr.png", "PNG")
print("Saved public/location_qr.png")
