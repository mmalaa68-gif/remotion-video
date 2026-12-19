#!/usr/bin/env python3
"""Layer verified Freesound CC0 SFX onto a 75s 48kHz stereo track."""
import os
import subprocess
import sys

SFX_DIR = "public/sfx"
OUT_WAV = "public/brand_film_sfx.wav"

# (filename, delay_ms, volume)
EVENTS = [
    ("impact_subtle.mp3", 200, 0.32),
    ("whoosh_soft.mp3", 13200, 0.28),
    ("paper_turn.mp3", 14200, 0.30),
    ("whoosh_soft.mp3", 26000, 0.28),
    ("click_clean.mp3", 28500, 0.25),
    ("click_clean.mp3", 31500, 0.22),
    ("whoosh_soft.mp3", 40000, 0.30),
    ("paper_turn.mp3", 41200, 0.28),
    ("impact_subtle.mp3", 54500, 0.32),
    ("whoosh_soft.mp3", 65200, 0.30),
    ("click_clean.mp3", 67500, 0.24),
]


def main():
    usable = []
    for fname, delay_ms, vol in EVENTS:
        path = os.path.join(SFX_DIR, fname)
        if os.path.isfile(path) and os.path.getsize(path) > 1000:
            usable.append((path, delay_ms, vol))

    if not usable:
        print("[real-sfx] No Freesound SFX found; keeping existing synthetic brand_film_sfx.wav")
        return

    inputs = []
    filters = []
    labels = []
    for idx, (path, delay_ms, vol) in enumerate(usable):
        inputs.extend(["-i", path])
        filters.append(
            f"[{idx}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
            f"atrim=0:2.5,adelay={delay_ms}|{delay_ms},volume={vol}[s{idx}]"
        )
        labels.append(f"[s{idx}]")

    fc = (
        ";".join(filters)
        + f";{''.join(labels)}amix=inputs={len(labels)}:normalize=0,"
        + "apad=pad_dur=75,atrim=0:75[sout]"
    )
    cmd = [
        "ffmpeg", "-y", *inputs,
        "-filter_complex", fc,
        "-map", "[sout]",
        "-ar", "48000", "-ac", "2",
        OUT_WAV,
    ]
    subprocess.check_call(cmd)
    print(f"[real-sfx] Built {OUT_WAV} from {len(usable)} Freesound CC0 cues.")


if __name__ == "__main__":
    sys.exit(main() or 0)
