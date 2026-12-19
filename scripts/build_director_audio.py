import asyncio
import os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
import edge_tts

VOICE = "ar-SA-HamedNeural"
RATE = "+4%"
PITCH = "-2Hz"

SEGMENTS = [
    ("d1", "قبل ما العميل يسمع اسمك… بيشوف ورقتك."),
    ("d2", "منذ ألفين وواحد في الخرطوم… واليوم في بحري بروح جديدة: مطبعة رقم."),
    ("d3", "أوفست وديجيتال… كتب ومجلات ودفاتر… فواتير مرقمة وأوراق رسمية."),
    ("d4", "بروشورات، كتالوجات، بوسترات وبنرات… كروت عمل، شهادات، وستيكرات."),
    ("d5", "فنايل رياضية، أختام، ملفات… وتجليد وتغليف متقن."),
    ("d6", "خمسة وعشرون عميلاً مؤسسياً… من المصارف والصحة، للتعليم والصناعة والرياضة."),
    ("d7", "موقعنا في الخرطوم بحري… جاهزون لطلبك."),
    ("d8", "مطبعة رقم… اطلب الآن عبر واتساب أو اتصال."),
]

SR = 48000
DUR = 34.0

def env_exp(n, attack=0.004, decay=0.18):
    t = np.arange(n, dtype=np.float64) / SR
    a = np.clip(t / max(attack, 1e-5), 0.0, 1.0)
    return a * np.exp(-t / max(decay, 1e-5))

def add_sig(buf, start_s, sig, pan=0.0):
    i0 = int(start_s * SR)
    if i0 >= len(buf):
        return
    n = min(len(sig), len(buf) - i0)
    l_gain = np.sqrt(0.5 * (1.0 - pan))
    r_gain = np.sqrt(0.5 * (1.0 + pan))
    buf[i0:i0+n, 0] += sig[:n] * l_gain
    buf[i0:i0+n, 1] += sig[:n] * r_gain

def bandpass_noise(dur_s, f_low, f_high, seed=42):
    rng = np.random.default_rng(seed)
    n = int(dur_s * SR)
    x = rng.standard_normal(n).astype(np.float64)
    sos = butter(4, [f_low / (SR / 2), f_high / (SR / 2)], btype="bandpass", output="sos")
    return np.nan_to_num(sosfilt(sos, x))

def sub_hit(dur_s=0.65, f0=110.0, f1=38.0, amp=0.65):
    n = int(dur_s * SR)
    t = np.arange(n, dtype=np.float64) / SR
    freqs = f0 * ((f1 / f0) ** (t / dur_s))
    phase = 2.0 * np.pi * np.cumsum(freqs) / SR
    return amp * np.sin(phase) * env_exp(n, 0.003, dur_s * 0.35)

def paper_whoosh(dur_s=0.45, amp=0.32, seed=7):
    x = bandpass_noise(dur_s, 600, 3600, seed=seed)
    n = len(x)
    t = np.linspace(0, 1, n, dtype=np.float64)
    win = np.sin(np.pi * t) ** 1.6
    return amp * x * win / (np.max(np.abs(x)) + 1e-6)

def crisp_tick(amp=0.22):
    n = int(0.05 * SR)
    t = np.arange(n, dtype=np.float64) / SR
    tone = np.sin(2 * np.pi * 1650 * t) + 0.5 * np.sin(2 * np.pi * 2400 * t)
    return amp * tone * env_exp(n, 0.001, 0.012)

def stamp_thud(amp=0.72):
    body = sub_hit(0.32, 130.0, 42.0, amp=amp)
    snap = 0.25 * bandpass_noise(0.08, 250, 1800, seed=19) * env_exp(int(0.08 * SR), 0.001, 0.025)
    body[:len(snap)] += snap
    return body

def chord_swell(dur_s=2.4, amp=0.18):
    n = int(dur_s * SR)
    t = np.arange(n, dtype=np.float64) / SR
    sig = (
        np.sin(2 * np.pi * 146.83 * t)
        + 0.7 * np.sin(2 * np.pi * 220.00 * t)
        + 0.5 * np.sin(2 * np.pi * 293.66 * t)
        + 0.35 * np.sin(2 * np.pi * 369.99 * t)
    ) / 2.55
    env = np.sin(np.pi * np.clip(t / dur_s, 0, 1)) ** 1.2
    return amp * sig * env

def build_sfx():
    buf = np.zeros((int(DUR * SR), 2), dtype=np.float64)

    # S1: Guillotine slice + sub hit
    add_sig(buf, 0.08, paper_whoosh(0.28, amp=0.42, seed=1), pan=0.0)
    add_sig(buf, 0.12, sub_hit(0.65, 115, 36, amp=0.68), pan=0.0)

    # S2: Ink wipe + 2001->2026 tick
    add_sig(buf, 3.00, paper_whoosh(0.50, amp=0.35, seed=2), pan=-0.2)
    add_sig(buf, 4.40, crisp_tick(0.25), pan=0.15)
    add_sig(buf, 4.55, sub_hit(0.35, 95, 42, amp=0.38), pan=0.0)

    # S3: Rhythmic printing highlights
    for k, ts in enumerate([7.55, 8.60, 9.65, 10.70, 11.70]):
        add_sig(buf, ts, crisp_tick(0.18), pan=(-0.3 + 0.15 * k))

    # S4: 3D paper stack fan whooshes
    add_sig(buf, 12.50, paper_whoosh(0.42, amp=0.34, seed=3), pan=0.25)
    add_sig(buf, 13.70, paper_whoosh(0.30, amp=0.20, seed=4), pan=-0.2)
    add_sig(buf, 15.00, paper_whoosh(0.30, amp=0.20, seed=5), pan=0.2)

    # S5: Rapid Match-Cut Trio (10 / Stamp / Finishing)
    add_sig(buf, 17.50, sub_hit(0.42, 120, 40, amp=0.58), pan=0.0)
    add_sig(buf, 19.00, stamp_thud(amp=0.75), pan=0.0)
    add_sig(buf, 20.50, paper_whoosh(0.26, amp=0.36, seed=6), pan=0.15)
    add_sig(buf, 20.52, crisp_tick(0.22), pan=-0.1)

    # S6: Calm proof chord swell
    add_sig(buf, 22.05, chord_swell(2.8, amp=0.22), pan=0.0)

    # S7: Satellite dive + radar ping
    add_sig(buf, 26.50, paper_whoosh(0.65, amp=0.30, seed=8), pan=0.0)
    n_p = int(0.45 * SR)
    t_p = np.arange(n_p, dtype=np.float64) / SR
    ping = 0.24 * np.sin(2 * np.pi * 880 * t_p) * env_exp(n_p, 0.004, 0.14)
    add_sig(buf, 27.60, ping, pan=0.0)

    # S8: Final studio clean hit
    add_sig(buf, 29.50, sub_hit(0.85, 110, 34, amp=0.62), pan=0.0)
    add_sig(buf, 29.50, chord_swell(3.6, amp=0.16), pan=0.0)

    buf = np.nan_to_num(buf)
    peak = np.max(np.abs(buf))
    if peak > 0.92:
        buf = buf * (0.92 / peak)
    wavfile.write("public/director_sfx.wav", SR, (buf * 32767.0).astype(np.int16))
    print("Saved public/director_sfx.wav")

async def build_vo():
    os.makedirs("public/dvo", exist_ok=True)
    for name, text in SEGMENTS:
        out = f"public/dvo/{name}.mp3"
        comm = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH)
        await comm.save(out)
        print(f"Saved {out}")

async def main():
    build_sfx()
    await build_vo()

if __name__ == "__main__":
    asyncio.run(main())
