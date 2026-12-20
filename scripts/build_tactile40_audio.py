#!/usr/bin/env python3
"""Build 40s Tactile Craft VO (ar-SA-ZariyahNeural) with auto atempo fit + Freesound CC0 paper_turn SFX."""
import asyncio
import os
import subprocess
import edge_tts

VOICE = "ar-SA-ZariyahNeural"
RATE = "+8%"
OUT_DIR = "public/tactile_audio"
TOTAL_SEC = 40

LINES = [
    ("t1", 250, 8600, "للورق ملمس، وللحبر بصمة. مطبعة رقم… خبرة ممتدة منذ عام ألفين وواحد."),
    ("t2", 9300, 19600, "بدأت باسم طارق لخدمات الطباعة، وتوقفت مؤقتاً في ألفين وثلاثة وعشرين، ثم انطلقت في بحري بهوية مطبعة رقم."),
    ("t3", 20300, 29600, "من الطباعة التجارية والتصميم، إلى التغليف والأطقم الرياضية والأختام… لأكثر من خمس وعشرين جهة ومؤسسة."),
    ("t4", 30300, 39400, "نحوّل الأفكار إلى واقع. تواصل واتساب أو اتصال، وزُرنا في الخرطوم بحري."),
]

SFX_EVENTS = [
    ("paper_turn.mp3", 150, 0.34),
    ("impact_subtle.mp3", 900, 0.30),
    ("paper_turn.mp3", 8950, 0.36),
    ("whoosh_soft.mp3", 14200, 0.25),
    ("paper_turn.mp3", 19950, 0.36),
    ("click_clean.mp3", 21600, 0.22),
    ("click_clean.mp3", 23400, 0.22),
    ("click_clean.mp3", 25200, 0.22),
    ("paper_turn.mp3", 29950, 0.34),
    ("click_clean.mp3", 32600, 0.24),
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
        raw_mp3 = os.path.join(OUT_DIR, f"{key}_raw.mp3")
        out_wav = os.path.join(OUT_DIR, f"{key}.wav")
        await edge_tts.Communicate(text=text, voice=VOICE, rate=RATE).save(raw_mp3)
        dur_s = probe_dur(raw_mp3)
        budget_s = (max_end_ms - start_ms) / 1000.0
        if dur_s > budget_s:
            ratio = min(1.35, dur_s / max(0.5, budget_s - 0.1))
            subprocess.check_call(
                ["ffmpeg", "-y", "-i", raw_mp3, "-filter:a", f"atempo={ratio:.3f}", "-ar", "48000", "-ac", "2", out_wav]
            )
            dur_s = probe_dur(out_wav)
        else:
            subprocess.check_call(["ffmpeg", "-y", "-i", raw_mp3, "-ar", "48000", "-ac", "2", out_wav])
        end_ms = start_ms + int(dur_s * 1000)
        print(f"[tactile40-vo] {key}: {start_ms}ms -> {end_ms}ms (limit {max_end_ms}ms)")
        assert end_ms <= max_end_ms + 50, f"Overlap on {key}"
        clips.append((out_wav, start_ms))

    inputs, filters, labels = [], [], []
    for i, (wav, delay_ms) in enumerate(clips):
        inputs.extend(["-i", wav])
        filters.append(
            f"[{i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
            f"adelay={delay_ms}|{delay_ms},volume=1.18[v{i}]"
        )
        labels.append(f"[v{i}]")
    fc = ";".join(filters) + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0,apad=pad_dur={TOTAL_SEC},atrim=0:{TOTAL_SEC}[vout]"
    subprocess.check_call(
        ["ffmpeg", "-y", *inputs, "-filter_complex", fc, "-map", "[vout]", "-ar", "48000", "-ac", "2", "public/tactile40_vo.wav"]
    )


def build_sfx():
    usable = [(os.path.join("public/sfx", fn), ms, vol) for fn, ms, vol in SFX_EVENTS if os.path.isfile(os.path.join("public/sfx", fn)) and os.path.getsize(os.path.join("public/sfx", fn)) > 1000]
    if not usable:
        subprocess.check_call(["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", str(TOTAL_SEC), "public/tactile40_sfx.wav"])
        return
    inputs, filters, labels = [], [], []
    for i, (p, delay_ms, vol) in enumerate(usable):
        inputs.extend(["-i", p])
        filters.append(f"[{i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,atrim=0:2.0,adelay={delay_ms}|{delay_ms},volume={vol}[s{i}]")
        labels.append(f"[s{i}]")
    fc = ";".join(filters) + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0,apad=pad_dur={TOTAL_SEC},atrim=0:{TOTAL_SEC}[sout]"
    subprocess.check_call(["ffmpeg", "-y", *inputs, "-filter_complex", fc, "-map", "[sout]", "-ar", "48000", "-ac", "2", "public/tactile40_sfx.wav"])


async def main():
    build_sfx()
    await synth_vo()


if __name__ == "__main__":
    asyncio.run(main())
