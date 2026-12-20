#!/usr/bin/env python3
"""Build WhatsApp QR + 28s male VO (ar-SA-HamedNeural) + real Freesound CC0 SFX for RGB vs CMYK reel."""
import asyncio
import os
import subprocess
import edge_tts
import qrcode

ASSETS = "experiments/givemotion-rgb-cmyk/assets"
OUT_DIR = "public/rgb_audio"
VOICE = "ar-SA-HamedNeural"
RATE = "+10%"
TOTAL_SEC = 28

LINES = [
    ("r1", 200, 4700, "ليه ألوان الطباعة بتختلف عن الشاشة؟ ثلاث حقائق سريعة."),
    ("r2", 5150, 10650, "أولاً: الشاشة تضيء بالضوء، بينما المطبعة تمزج الحبر على الورق."),
    ("r3", 11150, 16650, "ثانياً: صور الإنترنت دقتها منخفضة، بينما الطباعة الواضحة تحتاج ثلاثمئة دي بي آي."),
    ("r4", 17150, 22650, "ثالثاً: خامة الورق تغيّر درجة اللون، وهامش القص يحمي نصك."),
    ("r5", 23150, 27400, "قبل ما تطبع… راجع ملفك معنا على واتساب، في مطبعة رقم."),
]

SFX_EVENTS = [
    ("impact_subtle.mp3", 140, 0.36),
    ("whoosh_soft.mp3", 4800, 0.28),
    ("click_clean.mp3", 5350, 0.28),
    ("whoosh_soft.mp3", 10800, 0.28),
    ("click_clean.mp3", 11350, 0.28),
    ("whoosh_soft.mp3", 16800, 0.28),
    ("paper_turn.mp3", 17350, 0.34),
    ("whoosh_soft.mp3", 22800, 0.30),
    ("impact_subtle.mp3", 23100, 0.30),
    ("click_clean.mp3", 24200, 0.26),
]


def probe_dur(path: str) -> float:
    return float(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
            text=True,
        ).strip()
    )


def build_qr():
    os.makedirs(ASSETS, exist_ok=True)
    qr = qrcode.QRCode(version=2, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=12, border=2)
    qr.add_data("https://wa.me/249912431693")
    qr.make(fit=True)
    qr.make_image(fill_color="#0F172A", back_color="#FFFFFF").convert("RGB").save(os.path.join(ASSETS, "qr_wa.png"))


async def build_vo():
    os.makedirs(OUT_DIR, exist_ok=True)
    clips = []
    for key, start_ms, max_end_ms, text in LINES:
        raw = os.path.join(OUT_DIR, f"{key}_raw.mp3")
        wav = os.path.join(OUT_DIR, f"{key}.wav")
        await edge_tts.Communicate(text=text, voice=VOICE, rate=RATE).save(raw)
        dur = probe_dur(raw)
        budget = (max_end_ms - start_ms) / 1000.0
        if dur > budget:
            ratio = min(1.35, dur / max(0.5, budget - 0.1))
            subprocess.check_call(["ffmpeg", "-y", "-i", raw, "-filter:a", f"atempo={ratio:.3f}", "-ar", "48000", "-ac", "2", wav])
            dur = probe_dur(wav)
        else:
            subprocess.check_call(["ffmpeg", "-y", "-i", raw, "-ar", "48000", "-ac", "2", wav])
        end_ms = start_ms + int(dur * 1000)
        print(f"[rgb-vo] {key}: {start_ms}ms -> {end_ms}ms (limit {max_end_ms}ms)")
        assert end_ms <= max_end_ms + 50, f"Overlap on {key}"
        clips.append((wav, start_ms))

    inputs, filters, labels = [], [], []
    for i, (wav, delay_ms) in enumerate(clips):
        inputs.extend(["-i", wav])
        filters.append(f"[{i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,adelay={delay_ms}|{delay_ms},volume=1.18[v{i}]")
        labels.append(f"[v{i}]")
    fc = ";".join(filters) + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0,apad=pad_dur={TOTAL_SEC},atrim=0:{TOTAL_SEC}[vout]"
    subprocess.check_call(["ffmpeg", "-y", *inputs, "-filter_complex", fc, "-map", "[vout]", "-ar", "48000", "-ac", "2", "public/rgb_vo.wav"])


def build_sfx():
    usable = [(os.path.join("public/sfx", fn), ms, vol) for fn, ms, vol in SFX_EVENTS if os.path.isfile(os.path.join("public/sfx", fn)) and os.path.getsize(os.path.join("public/sfx", fn)) > 1000]
    if not usable:
        subprocess.check_call(["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", str(TOTAL_SEC), "public/rgb_sfx.wav"])
        return
    inputs, filters, labels = [], [], []
    for i, (p, ms, vol) in enumerate(usable):
        inputs.extend(["-i", p])
        filters.append(f"[{i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,atrim=0:1.8,adelay={ms}|{ms},volume={vol}[s{i}]")
        labels.append(f"[s{i}]")
    fc = ";".join(filters) + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0,apad=pad_dur={TOTAL_SEC},atrim=0:{TOTAL_SEC}[sout]"
    subprocess.check_call(["ffmpeg", "-y", *inputs, "-filter_complex", fc, "-map", "[sout]", "-ar", "48000", "-ac", "2", "public/rgb_sfx.wav"])


async def main():
    build_qr()
    build_sfx()
    await build_vo()


if __name__ == "__main__":
    asyncio.run(main())
