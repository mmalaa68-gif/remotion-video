#!/usr/bin/env python3
"""Build 35s Proof Sheet VO (ar-SA-ZariyahNeural) with auto atempo fit + overlap guards + Freesound CC0 SFX."""
import asyncio
import os
import subprocess
import edge_tts

VOICE = "ar-SA-ZariyahNeural"
RATE = "+10%"
OUT_DIR = "public/proof_audio"
TOTAL_SEC = 35

LINES = [
    ("p1", 250, 7400, "مطبعة رقم… دقة فرخ الفحص في كل تفصيلة، منذ عام ألفين وواحد."),
    ("p2", 7900, 16600, "من طارق لخدمات الطباعة، إلى انطلاقة ألفين وستة وعشرين في الخرطوم بحري بهوية مطبعة رقم."),
    ("p3", 17100, 26100, "أوفست ورقمي، تصميم، تشطيب وتغليف، أطقم رياضية وأختام… لأكثر من خمس وعشرين جهة ومؤسسة."),
    ("p4", 26600, 34400, "اطلب عرضك عبر الواتساب أو الاتصال، وزُرنا في الخرطوم بحري."),
]

SFX_EVENTS = [
    ("click_clean.mp3", 180, 0.30),
    ("impact_subtle.mp3", 400, 0.28),
    ("whoosh_soft.mp3", 7550, 0.26),
    ("paper_turn.mp3", 8150, 0.32),
    ("click_clean.mp3", 11200, 0.22),
    ("whoosh_soft.mp3", 16750, 0.28),
    ("click_clean.mp3", 18000, 0.24),
    ("click_clean.mp3", 19600, 0.24),
    ("click_clean.mp3", 21200, 0.24),
    ("paper_turn.mp3", 26250, 0.32),
    ("click_clean.mp3", 29000, 0.26),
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
        print(f"[proof35-vo] {key}: {start_ms}ms -> {end_ms}ms (limit {max_end_ms}ms)")
        assert end_ms <= max_end_ms + 50, f"Overlap on {key}"
        clips.append((out_wav, start_ms))

    inputs, filters, labels = [], [], []
    for i, (wav, delay_ms) in enumerate(clips):
        inputs.extend(["-i", wav])
        filters.append(f"[{i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,adelay={delay_ms}|{delay_ms},volume=1.18[v{i}]")
        labels.append(f"[v{i}]")
    fc = ";".join(filters) + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0,apad=pad_dur={TOTAL_SEC},atrim=0:{TOTAL_SEC}[vout]"
    subprocess.check_call(["ffmpeg", "-y", *inputs, "-filter_complex", fc, "-map", "[vout]", "-ar", "48000", "-ac", "2", "public/proof35_vo.wav"])


def build_sfx():
    usable = [(os.path.join("public/sfx", fn), ms, vol) for fn, ms, vol in SFX_EVENTS if os.path.isfile(os.path.join("public/sfx", fn)) and os.path.getsize(os.path.join("public/sfx", fn)) > 1000]
    if not usable:
        subprocess.check_call(["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", str(TOTAL_SEC), "public/proof35_sfx.wav"])
        return
    inputs, filters, labels = [], [], []
    for i, (p, delay_ms, vol) in enumerate(usable):
        inputs.extend(["-i", p])
        filters.append(f"[{i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,atrim=0:2.0,adelay={delay_ms}|{delay_ms},volume={vol}[s{i}]")
        labels.append(f"[s{i}]")
    fc = ";".join(filters) + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0,apad=pad_dur={TOTAL_SEC},atrim=0:{TOTAL_SEC}[sout]"
    subprocess.check_call(["ffmpeg", "-y", *inputs, "-filter_complex", fc, "-map", "[sout]", "-ar", "48000", "-ac", "2", "public/proof35_sfx.wav"])


async def main():
    build_sfx()
    await synth_vo()


if __name__ == "__main__":
    asyncio.run(main())
