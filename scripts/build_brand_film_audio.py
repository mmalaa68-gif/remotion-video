import asyncio
import os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
import edge_tts

VOICE = "ar-SA-HamedNeural"
RATE = "-8%"
PITCH = "-4Hz"

SEGMENTS = [
    ("bf1", "كل فكرة عظيمة تبدأ بخطوة... وفي عام ألفين وواحد، بدأت حكاية طارق لخدمات الطباعة."),
    ("bf2", "سنوات من العمل، والتطوير، وصناعة التفاصيل."),
    ("bf3", "من الطباعة إلى التصميم، ومن الفكرة إلى المنتج النهائي. تطورت الرحلة، وتجددت الهوية."),
    ("bf4", "وفي عام ألفين وستة وعشرين، وُلدت مطبعة رقم. هوية جديدة، وخبرة تمتد عبر الزمن."),
    ("bf5", "الطباعة التجارية والمؤسسية، التصميم، التشطيب والتجهيز، وصناعة الأختام والأدوات المرتبطة بها."),
    ("bf6", "نحوّل الأفكار إلى واقع... ونترك لكل عمل بصمته."),
]

SR = 48000
DUR = 75.0

def env_exp(n, attack=0.005, decay=0.25):
    t = np.arange(n, dtype=np.float64) / SR
    return np.clip(t / max(attack, 1e-5), 0.0, 1.0) * np.exp(-t / max(decay, 1e-5))

def add_sig(buf, start_s, sig):
    i0 = int(start_s * SR)
    if i0 >= len(buf):
        return
    n = min(len(sig), len(buf) - i0)
    buf[i0:i0+n, 0] += sig[:n]
    buf[i0:i0+n, 1] += sig[:n]

def sub_boom(dur_s=1.2, f0=100.0, f1=32.0, amp=0.55):
    n = int(dur_s * SR)
    t = np.arange(n, dtype=np.float64) / SR
    freqs = f0 * ((f1 / f0) ** (t / dur_s))
    return amp * np.sin(2 * np.pi * np.cumsum(freqs) / SR) * env_exp(n, 0.005, dur_s * 0.4)

def ink_drop():
    n = int(0.35 * SR)
    t = np.arange(n, dtype=np.float64) / SR
    freqs = 380.0 * (1.0 + 1.8 * np.exp(-t / 0.06))
    return 0.48 * np.sin(2 * np.pi * np.cumsum(freqs) / SR) * env_exp(n, 0.002, 0.07)

def whoosh(dur_s=1.1, amp=0.25, seed=11):
    rng = np.random.default_rng(seed)
    n = int(dur_s * SR)
    x = rng.standard_normal(n).astype(np.float64)
    sos = butter(4, [400 / (SR / 2), 2600 / (SR / 2)], btype="bandpass", output="sos")
    y = np.nan_to_num(sosfilt(sos, x))
    w = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5
    return amp * y * w / (np.max(np.abs(y)) + 1e-6)

def build_sfx():
    buf = np.zeros((int(DUR * SR), 2), dtype=np.float64)
    # Scene 1: ink drop impact at 3.27s + 2001 reveal boom at 6.5s
    add_sig(buf, 3.27, ink_drop())
    add_sig(buf, 3.30, sub_boom(1.0, 95, 34, 0.42))
    add_sig(buf, 6.50, sub_boom(1.4, 110, 32, 0.50))
    # Scene 2 transition
    add_sig(buf, 11.7, whoosh(1.2, 0.24, 1))
    # Scene 3 evolution paper sweep
    add_sig(buf, 24.6, whoosh(1.3, 0.26, 2))
    # Scene 4 new identity monumental hit
    add_sig(buf, 38.6, whoosh(1.1, 0.28, 3))
    add_sig(buf, 42.7, sub_boom(1.5, 115, 30, 0.58))
    add_sig(buf, 46.5, sub_boom(1.6, 120, 30, 0.62))
    # Scene 5 stamp thud
    add_sig(buf, 52.7, whoosh(1.0, 0.22, 4))
    add_sig(buf, 61.5, sub_boom(0.55, 135, 38, 0.68))
    # Scene 6 signature warm resolution
    add_sig(buf, 67.0, sub_boom(1.8, 95, 32, 0.45))
    buf = np.nan_to_num(buf)
    peak = np.max(np.abs(buf))
    if peak > 0.9:
        buf *= 0.9 / peak
    wavfile.write("public/brand_film_sfx.wav", SR, (buf * 32767.0).astype(np.int16))
    print("Saved public/brand_film_sfx.wav")

async def build_vo():
    os.makedirs("public/bfvo", exist_ok=True)
    for name, text in SEGMENTS:
        out = f"public/bfvo/{name}.mp3"
        comm = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH)
        await comm.save(out)
        print(f"Saved {out}")

async def main():
    build_sfx()
    await build_vo()

if __name__ == "__main__":
    asyncio.run(main())
