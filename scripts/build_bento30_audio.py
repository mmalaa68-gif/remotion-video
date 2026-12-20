#!/usr/bin/env python3
"""Build 30s punchy VO (ar-SA-ZariyahNeural) with ffprobe overlap guards + real Freesound CC0 SFX."""
import asyncio
import os
import subprocess
import edge_tts

VOICE = "ar-SA-ZariyahNeural"
RATE = "+10%"
OUT_DIR = "public/bento_audio"
TOTAL_SEC = 30

# (key, start_ms, max_end_ms, text)
LINES = [
    ("b1", 250, 6200, "مطبعة رقم. خبرة ممتدة منذ ألفين وواحد في عالم الطباعة."),
    ("b2", 6750, 14200, "طباعة تجارية ومؤسسية، تصميم جرافيكي، وقص وتجليد وتغليف بأعلى دقة."),
    ("b3", 14750, 21700, "أطقم رياضية وأختام، لأكثر من خمس وعشرين جهة ومؤسسة في مختلف القطاعات."),
    ("b4", 22250, 29400, "تواصل معنا عبر الواتساب أو الاتصال، وزُرنا في الخرطوم بحري."),
]

SFX_EVENTS = [
    ("impact_subtle.mp3", 180, 0.36),
    ("whoosh_soft.mp3", 6400, 0.28),
    ("click_clean.mp3", 7100, 0.25),
    ("click_clean.mp3", 8200, 0.25),
    ("click_clean.mp3", 9200, 0.25),
    ("whoosh_soft.mp3", 14400, 0.30),
    ("paper_turn.mp3", 15200, 0.28),
    ("click_clean.mp3", 16800, 0.24),
    ("whoosh_soft.mp3", 21900, 0.30),
    ("impact_subtle.mp3", 22400, 0.30),
    ("click_clean.mp3", 24200, 0.24),
]


async def synth_vo():
    os.makedirs(OUT_DIR, exist_ok=True)
    clips = []
    for key, start_ms, max_end_ms, text in LINES:
        out_mp3 = os.path.join(OUT_DIR, f"{key}.mp3")
        comm = edge_tts.Communicate(text=text, voice=VOICE, rate=RATE)
        await comm.save(out_mp3)
        dur_s = float(
            subprocess.check_output(
                ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out_mp3],
                text=True,
            ).strip()
        )
        end_ms = start_ms + int(dur_s * 1000)
        print(f"[bento30-vo] {key}: {start_ms}ms -> {end_ms}ms (limit {max_end_ms}ms, dur {dur_s:.2f}s)")
        assert end_ms <= max_end_ms, f"VO clip {key} overlaps next act ({end_ms}ms > {max_end_ms}ms)!"
        clips.append((out_mp3, start_ms))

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
        ["ffmpeg", "-y", *inputs, "-filter_complex", fc, "-map", "[vout]", "-ar", "48000", "-ac", "2", "public/bento30_vo.wav"]
    )
    print("[bento30-vo] Verified zero overlaps & saved public/bento30_vo.wav")


def build_sfx():
    usable = []
    for fname, delay_ms, vol in SFX_EVENTS:
        p = os.path.join("public/sfx", fname)
        if os.path.isfile(p) and os.path.getsize(p) > 1000:
            usable.append((p, delay_ms, vol))
    if not usable:
        subprocess.check_call(
            ["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", str(TOTAL_SEC), "public/bento30_sfx.wav"]
        )
        print("[bento30-sfx] No Freesound SFX found; generated silent stem.")
        return

    inputs, filters, labels = [], [], []
    for i, (p, delay_ms, vol) in enumerate(usable):
        inputs.extend(["-i", p])
        filters.append(
            f"[{i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
            f"atrim=0:2.0,adelay={delay_ms}|{delay_ms},volume={vol}[s{i}]"
        )
        labels.append(f"[s{i}]")
    fc = ";".join(filters) + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0,apad=pad_dur={TOTAL_SEC},atrim=0:{TOTAL_SEC}[sout]"
    subprocess.check_call(
        ["ffmpeg", "-y", *inputs, "-filter_complex", fc, "-map", "[sout]", "-ar", "48000", "-ac", "2", "public/bento30_sfx.wav"]
    )
    print(f"[bento30-sfx] Saved public/bento30_sfx.wav ({len(usable)} cues)")


async def main():
    build_sfx()
    await synth_vo()


if __name__ == "__main__":
    asyncio.run(main())
