#!/usr/bin/env python3
"""Build 36s broadcast VO (ar-SA-ZariyahNeural) with auto atempo fit + overlap assert + Freesound CC0 SFX."""
import asyncio
import os
import subprocess
import edge_tts

VOICE = "ar-SA-ZariyahNeural"
RATE = "+10%"
OUT_DIR = "public/gm_final_audio"
TOTAL_SEC = 36

LINES = [
    ("g1", 200, 7600, "كل علامة راسخة تبدأ بخطوة. في عام ألفين وواحد، انطلقت المسيرة في الخرطوم."),
    ("g2", 8150, 16800, "طارق لخدمات الطباعة… ثم توقف مؤقت في ألفين وثلاثة وعشرين، وانطلاقة متجددة في بحري بهوية مطبعة رقم."),
    ("g3", 17350, 26600, "طباعة تجارية ومؤسسية، تصميم، تشطيب وتغليف، أطقم رياضية وأختام… لأكثر من خمس وعشرين جهة ومؤسسة."),
    ("g4", 27150, 35300, "مطبعة رقم… نحوّل الأفكار إلى واقع. تواصل واتساب أو اتصال، وزُرنا في الخرطوم بحري."),
]

SFX_EVENTS = [
    ("impact_subtle.mp3", 180, 0.34),
    ("whoosh_soft.mp3", 7850, 0.28),
    ("paper_turn.mp3", 8400, 0.30),
    ("whoosh_soft.mp3", 17050, 0.28),
    ("click_clean.mp3", 18400, 0.24),
    ("click_clean.mp3", 20000, 0.24),
    ("click_clean.mp3", 21600, 0.24),
    ("click_clean.mp3", 23200, 0.24),
    ("whoosh_soft.mp3", 26850, 0.30),
    ("click_clean.mp3", 29400, 0.25),
]


def probe_dur(path: str) -> float:
    return float(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
            text=True,
        ).strip()
    )


async def synth_vo():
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
        print(f"[gm-vo] {key}: {start_ms}ms -> {end_ms}ms (limit {max_end_ms}ms)")
        assert end_ms <= max_end_ms + 50, f"Overlap on {key}"
        clips.append((wav, start_ms))

    inputs, filters, labels = [], [], []
    for i, (wav, delay_ms) in enumerate(clips):
        inputs.extend(["-i", wav])
        filters.append(f"[{i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,adelay={delay_ms}|{delay_ms},volume=1.18[v{i}]")
        labels.append(f"[v{i}]")
    fc = ";".join(filters) + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0,apad=pad_dur={TOTAL_SEC},atrim=0:{TOTAL_SEC}[vout]"
    subprocess.check_call(["ffmpeg", "-y", *inputs, "-filter_complex", fc, "-map", "[vout]", "-ar", "48000", "-ac", "2", "public/gm_final_vo.wav"])


def build_sfx():
    usable = [(os.path.join("public/sfx", fn), ms, vol) for fn, ms, vol in SFX_EVENTS if os.path.isfile(os.path.join("public/sfx", fn)) and os.path.getsize(os.path.join("public/sfx", fn)) > 1000]
    if not usable:
        subprocess.check_call(["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", str(TOTAL_SEC), "public/gm_final_sfx.wav"])
        return
    inputs, filters, labels = [], [], []
    for i, (p, delay_ms, vol) in enumerate(usable):
        inputs.extend(["-i", p])
        filters.append(f"[{i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,atrim=0:2.0,adelay={delay_ms}|{delay_ms},volume={vol}[s{i}]")
        labels.append(f"[s{i}]")
    fc = ";".join(filters) + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0,apad=pad_dur={TOTAL_SEC},atrim=0:{TOTAL_SEC}[sout]"
    subprocess.check_call(["ffmpeg", "-y", *inputs, "-filter_complex", fc, "-map", "[sout]", "-ar", "48000", "-ac", "2", "public/gm_final_sfx.wav"])


async def main():
    build_sfx()
    await synth_vo()


if __name__ == "__main__":
    asyncio.run(main())
