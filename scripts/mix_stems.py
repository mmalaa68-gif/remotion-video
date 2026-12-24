#!/usr/bin/env python3
"""
Reusable 3-stem FFmpeg audio mastering engine (zero paid API keys).
Separates music, sfx, and vo stems, applies sidechain ducking (when vo exists),
high-pass cleanup, true-peak limiting, and EBU R128 loudness normalization.

Usage:
  python3 scripts/mix_stems.py \
    --music public/bin-habouba/soundtrack_master.mp3 \
    --sfx public/bin-habouba/sfx_stem.wav \
    --vo public/bin-habouba/vo_stem.wav \
    --duration 25.0 \
    --out public/bin-habouba/master_mixed.mp3
"""
import argparse
import os
import subprocess
import sys


def ffprobe_summary(path: str) -> None:
    cmd = [
        "ffprobe", "-v", "error",
        "-select_streams", "a:0",
        "-show_entries", "stream=sample_rate,channels,codec_name:format=duration",
        "-of", "default=noprint_wrappers=1",
        path,
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode == 0:
        print(f"--- QA: {path} ---\n{res.stdout.strip()}")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--music", required=True)
    ap.add_argument("--sfx", default="")
    ap.add_argument("--vo", default="")
    ap.add_argument("--duration", type=float, default=25.0)
    ap.add_argument("--lufs", type=float, default=-14.0)
    ap.add_argument("--tp", type=float, default=-1.2)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    if not os.path.exists(args.music):
        print(f"Missing music stem: {args.music}", file=sys.stderr)
        return 1

    inputs = ["-i", args.music]
    has_sfx = bool(args.sfx and os.path.exists(args.sfx))
    has_vo = bool(args.vo and os.path.exists(args.vo))
    if has_sfx:
        inputs += ["-i", args.sfx]
    if has_vo:
        inputs += ["-i", args.vo]

    filters = [f"[0:a]atrim=0:{args.duration},highpass=f=35,volume=0.92[m]"]
    idx = 1

    if has_sfx:
        filters.append(f"[{idx}:a]atrim=0:{args.duration},highpass=f=45,volume=0.88[s]")
        idx += 1

    if has_vo:
        vo_i = idx
        filters.append(f"[{vo_i}:a]atrim=0:{args.duration},highpass=f=80,volume=1.05,asplit=2[vo_sc][vo_mix]")
        filters.append("[m][vo_sc]sidechaincompress=threshold=0.04:ratio=6:attack=35:release=280[m_duck]")
        mix_inputs = ["[m_duck]", "[vo_mix]"]
    else:
        mix_inputs = ["[m]"]

    if has_sfx:
        mix_inputs.append("[s]")

    filters.append(
        f"{''.join(mix_inputs)}amix=inputs={len(mix_inputs)}:duration=first:normalize=0,"
        f"alimiter=limit={args.tp}dB,"
        f"loudnorm=I={args.lufs}:TP={args.tp}:LRA=10[out]"
    )

    os.makedirs(os.path.dirname(args.out) or ".", exist_ok=True)
    cmd = [
        "ffmpeg", "-y", *inputs,
        "-filter_complex", ";".join(filters),
        "-map", "[out]",
        "-ar", "44100", "-ac", "2",
        "-c:a", "libmp3lame", "-b:a", "192k",
        args.out,
    ]
    subprocess.run(cmd, check=True)
    ffprobe_summary(args.out)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
