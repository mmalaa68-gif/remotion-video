import os
import numpy as np
from scipy.io import wavfile
import qrcode

os.makedirs("public", exist_ok=True)
os.makedirs("src", exist_ok=True)

# 1) Real per-frame audio-reactive envelope (2250 frames @ 30fps)
sr, data = wavfile.read("public/soundtrack.wav")
mono = np.abs(data.astype(np.float64).mean(axis=1) if data.ndim > 1 else data.astype(np.float64))
total_frames = 2250
spf = max(1, len(mono) // total_frames)
energies = [float(np.sqrt(np.mean(mono[f*spf:(f+1)*spf] ** 2))) if (f+1)*spf <= len(mono) else 0.0 for f in range(total_frames)]
arr = np.array(energies, dtype=np.float64)
mx = float(np.max(arr)) if np.max(arr) > 1e-9 else 1.0
arr = np.clip(arr / mx, 0.0, 1.0)
smooth, val = [], 0.0
for x in arr:
    val = val * 0.68 + float(x) * 0.32
    smooth.append(round(val, 3))
with open("src/audioEnergy.ts", "w", encoding="utf-8") as f:
    f.write("export const AUDIO_ENERGY: number[] = " + str(smooth) + ";\n")

# 2) Two crisp high-contrast scannable QR codes (Google Maps + WhatsApp 0912431693)
def make_qr(url, out_path):
    qr = qrcode.QRCode(version=2, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=12, border=2)
    qr.add_data(url)
    qr.make(fit=True)
    qr.make_image(fill_color="#0A0C10", back_color="#FFFFFF").convert("RGB").save(out_path, "PNG")

make_qr("https://maps.google.com/?q=15.627336,32.532690", "public/qr_maps.png")
make_qr("https://wa.me/249912431693", "public/qr_whatsapp.png")
print("Generated audioEnergy.ts, qr_maps.png, and qr_whatsapp.png")
