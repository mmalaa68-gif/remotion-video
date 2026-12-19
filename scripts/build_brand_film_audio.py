import asyncio
import json
import os
import subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
import edge_tts

# Clear warm Arabic female documentary voice
VOICE = "ar-SA-ZariyahNeural"
RATE = "-4%"
PITCH = "+0Hz"

SCENES = [
    ("bf1", 0.7,  11.8, "كل فكرة عظيمة تبدأ بخطوة... وفي عام ألفين وواحد، بدأت حكاية طارق لخدمات الطباعة."),
    ("bf2", 12.7, 24.5, "سنوات من العمل، والتطوير، وصناعة التفاصيل."),
    ("bf3", 25.6, 38.6, "من الطباعة إلى التصميم، ومن الفكرة إلى المنتج النهائي. تطورت الرحلة، وتجددت الهوية."),
    ("bf4", 39.6, 52.6, "وفي عام ألفين وستة وعشرين، وُلدت مطبعة رقم. هوية جديدة، وخبرة تمتد عبر الزمن."),
    ("bf5", 53.6, 66.6, "الطباعة التجارية والمؤسسية، التصميم، التشطيب والتجهيز، وصناعة الأختام والأدوات المرتبطة بها."),
    ("bf6", 67.4, 74.5, "نحوّل الأفكار إلى واقع... ونترك لكل عمل بصمته."),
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
    add_sig(buf, 0.25, whoosh(0.9, 0.24, 1))
    add_sig(buf, 6.20, sub_boom(1.3, 108, 32, 0.46))
    add_sig(buf, 11.7, whoosh(1.0, 0.22, 2))
    add_sig(buf, 24.7, whoosh(1.1, 0.24, 3))
    add_sig(buf, 38.7, whoosh(1.1, 0.26, 4))
    add_sig(buf, 42.6, sub_boom(1.4, 112, 30, 0.52))
    add_sig(buf, 46.2, sub_boom(1.5, 118, 30, 0.56))
    add_sig(buf, 52.7, whoosh(0.9, 0.20, 5))
    add_sig(buf, 67.0, sub_boom(1.6, 95, 32, 0.42))
    buf = np.nan_to_num(buf)
    peak = np.max(np.abs(buf))
    if peak > 0.9:
        buf *= 0.9 / peak
    wavfile.write("public/brand_film_sfx.wav", SR, (buf * 32767.0).astype(np.int16))
    print("Saved public/brand_film_sfx.wav")

def ffprobe_duration(path: str) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", path
        ],
        text=True,
    ).strip()
    return float(out)

def split_phrases(text: str):
    parts = []
    buf = ""
    for ch in text:
        buf += ch
        if ch in ["،", ".", "…"]:
            clean = buf.strip(" ،.…")
            if clean:
                parts.append(clean)
            buf = ""
    clean = buf.strip(" ،.…")
    if clean:
        parts.append(clean)
    return parts if parts else [text]

async def build_vo_and_captions():
    os.makedirs("public/bfvo", exist_ok=True)
    captions = []
    delays = []

    for name, start_s, max_end_s, text in SCENES:
        out = f"public/bfvo/{name}.mp3"
        comm = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH)
        await comm.save(out)
        if not os.path.exists(out) or os.path.getsize(out) < 500:
            raise RuntimeError(f"TTS failed or empty file: {out}")

        dur_s = ffprobe_duration(out)
        end_s = start_s + dur_s
        if end_s > max_end_s + 0.4:
            print(f"WARNING: {name} runs slightly long ({start_s:.2f}s -> {end_s:.2f}s > {max_end_s:.2f}s)")
        else:
            print(f"OK: {name} ({start_s:.2f}s -> {end_s:.2f}s, dur={dur_s:.2f}s)")

        delays.append((out, int(round(start_s * 1000))))

        # Proportional RTL phrase captions synced to exact measured ffprobe duration
        phrases = split_phrases(text)
        total_chars = sum(len(p) for p in phrases) or 1
        cur = start_s
        for p in phrases:
            pdur = dur_s * (len(p) / total_chars)
            captions.append({
                "scene": name,
                "text": p,
                "startMs": int(round(cur * 1000)),
                "endMs": int(round((cur + pdur) * 1000)),
            })
            cur += pdur

    # Write typed TypeScript captions module (no resolveJsonModule needed)
    os.makedirs("src/brand-film", exist_ok=True)
    with open("src/brand-film/captionsData.ts", "w", encoding="utf-8") as f:
        f.write("export type CaptionCue = { scene: string; text: string; startMs: number; endMs: number };\n")
        f.write("export const CAPTIONS_DATA: CaptionCue[] = ")
        f.write(json.dumps(captions, ensure_ascii=False, indent=2))
        f.write(";\n")
    print(f"Saved src/brand-film/captionsData.ts ({len(captions)} cues)")

    # Build clean 75s stereo 48kHz VO stem via ffmpeg for sidechaincompress
    inputs = []
    filters = []
    labels = []
    for i, (mp3_path, delay_ms) in enumerate(delays):
        inputs.extend(["-i", mp3_path])
        filters.append(
            f"[{i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
            f"adelay={delay_ms}|{delay_ms},volume=1.15[v{i}]"
        )
        labels.append(f"[v{i}]")

    fc = ";".join(filters) + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0,apad=pad_dur=75,atrim=0:75[vout]"
    cmd = ["ffmpeg", "-y", *inputs, "-filter_complex", fc, "-map", "[vout]", "-ar", "48000", "-ac", "2", "public/bfvo_track.wav"]
    subprocess.check_call(cmd)
    print("Saved public/bfvo_track.wav")

async def main():
    build_sfx()
    await build_vo_and_captions()

if __name__ == "__main__":
    asyncio.run(main())
