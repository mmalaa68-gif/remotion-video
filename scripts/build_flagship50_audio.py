#!/usr/bin/env python3
"""Build 50s VO (ar-SA-ZariyahNeural) + frame-locked Freesound CC0 SFX stems for RaqamFlagship50."""
import asyncio
import os
import subprocess
import edge_tts

VOICE = "ar-SA-ZariyahNeural"
RATE = "+6%"
OUT_DIR = "public/flagship50_audio"
TOTAL_SEC = 50

LINES = [
    ("a1", 300, "كل علامة راسخة تبدأ بخطوة. في عام ألفين وواحد، انطلقت المسيرة في قلب الخرطوم."),
    ("a2", 8300, "طارق لخدمات الطباعة… سنوات من العمل والتطوير، توقفت مؤقتاً في ألفين وثلاثة وعشرين بسبب ظروف استثنائية."),
    ("a3", 18300, "وفي ألفين وستة وعشرين، وُلدت الهوية الجديدة في الخرطوم بحري: مطبعة رقم. من الفكرة إلى المنتج النهائي، بخطوات متقنة."),
    ("a4", 29300, "نخدم أكثر من خمس وعشرين جهة ومؤسسة، عبر الطباعة التجارية والتصميم والتشطيب والتغليف، والأطقم الرياضية والأختام."),
    ("a5", 40300, "مطبعة رقم… نحوّل الأفكار إلى واقع. تواصل معنا عبر الواتساب أو الاتصال، وزُرنا في الخرطوم بحري."),
]

SFX_EVENTS = [
    ("impact_subtle.mp3", 180, 0.34),
    ("whoosh_soft.mp3", 7850, 0.28),
    ("paper_turn.mp3", 8600, 0.28),
    ("whoosh_soft.mp3", 17850, 0.32),
    ("impact_subtle.mp3", 18350, 0.34),
    ("click_clean.mp3", 20400, 0.24),
    ("click_clean.mp3", 22200, 0.24),
    ("click_clean.mp3", 24000, 0.24),
    ("click_clean.mp3", 25800, 0.24),
    ("whoosh_soft.mp3", 28850, 0.30),
    ("paper_turn.mp3", 32200, 0.26),
    ("whoosh_soft.mp3", 39850, 0.32),
    ("click_clean.mp3", 42400, 0.25),
]


async def synth_vo():
    os.makedirs(OUT_DIR, exist_ok=True)
    clips = []
    for key, delay_ms, text in LINES:
        out_mp3 = os.path.join(OUT_DIR, f"{key}.mp3")
        comm = edge_tts.Communicate(text=text, voice=VOICE, rate=RATE)
        await comm.save(out_mp3)
        dur = subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out_mp3],
            text=True,
        ).strip()
        print(f"[flagship50-vo] {key} ({delay_ms}ms): {dur}s")
        clips.append((out_mp3, delay_ms))

    inputs, filters, labels = [], [], []
    for i, (mp3, delay_ms) in enumerate(clips):
        inputs.extend(["-i", mp3])
        filters.append(
            f"[{i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
            f"adelay={delay_ms}|{delay_ms},volume=1.18[v{i}]"
        )
        labels.append(f"[v{i}]")
    fc = ";".join(filters) + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0,apad=pad_dur={TOTAL_SEC},atrim=0:{TOTAL_SEC}[vout]"
    subprocess.check_call(
        ["ffmpeg", "-y", *inputs, "-filter_complex", fc, "-map", "[vout]", "-ar", "48000", "-ac", "2", "public/flagship50_vo.wav"]
    )
    print("[flagship50-vo] Saved public/flagship50_vo.wav")


def build_sfx():
    usable = []
    for fname, delay_ms, vol in SFX_EVENTS:
        p = os.path.join("public/sfx", fname)
        if os.path.isfile(p) and os.path.getsize(p) > 1000:
            usable.append((p, delay_ms, vol))

    if not usable:
        subprocess.check_call(
            ["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", str(TOTAL_SEC), "public/flagship50_sfx.wav"]
        )
        print("[flagship50-sfx] No Freesound SFX found; generated silent stem.")
        return

    inputs, filters, labels = [], [], []
    for i, (p, delay_ms, vol) in enumerate(usable):
        inputs.extend(["-i", p])
        filters.append(
            f"[{i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
            f"atrim=0:2.2,adelay={delay_ms}|{delay_ms},volume={vol}[s{i}]"
        )
        labels.append(f"[s{i}]")
    fc = ";".join(filters) + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0,apad=pad_dur={TOTAL_SEC},atrim=0:{TOTAL_SEC}[sout]"
    subprocess.check_call(
        ["ffmpeg", "-y", *inputs, "-filter_complex", fc, "-map", "[sout]", "-ar", "48000", "-ac", "2", "public/flagship50_sfx.wav"]
    )
    print(f"[flagship50-sfx] Saved public/flagship50_sfx.wav ({len(usable)} cues)")


async def main():
    build_sfx()
    await synth_vo()


if __name__ == "__main__":
    asyncio.run(main())
