import json
import re
import subprocess
import wave
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
TIMELINE_PATH = ROOT / "src" / "rve-redbullwing" / "timeline.json"
OUT_DIR = ROOT / "public" / "rve-redbullwing"


def validate_timeline(t: dict) -> None:
    beat = t["beatFrames"]
    total = t["totalFrames"]
    assert total == 900, f"Expected 900 frames, got {total}"
    assert t["fps"] == 30, "Expected 30 fps"
    assert total % beat == 0, "totalFrames must align to beatFrames"
    cursor = 0
    for sc in t["scenes"]:
        assert sc["start"] == cursor, f"Scene {sc['id']} start mismatch"
        assert sc["start"] % beat == 0, f"Scene {sc['id']} start not on beat"
        assert sc["duration"] % beat == 0, f"Scene {sc['id']} duration not on beat"
        cursor += sc["duration"]
    assert cursor == total, f"Scene sum {cursor} != {total}"
    assert t["scenes"][-1]["duration"] >= 60, "End card must stay >= 60 frames"


def generate_grain_png() -> None:
    rng = np.random.default_rng(12026)
    noise = np.clip(rng.normal(128.0, 26.0, size=(540, 960)), 0, 255).astype(np.uint8)
    Image.fromarray(noise, mode="L").save(OUT_DIR / "grain.png", optimize=True)


def generate_audio(t: dict) -> None:
    sr = t["audio"]["sampleRate"]
    fps = t["fps"]
    total_frames = t["totalFrames"]
    dur = total_frames / fps
    n = int(sr * dur)
    mix = np.zeros(n, dtype=np.float64)
    rng = np.random.default_rng(900)

    def add_seg(start_s: float, sig: np.ndarray, gain: float = 1.0) -> None:
        i0 = int(round(start_s * sr))
        if i0 >= n:
            return
        i1 = min(i0 + len(sig), n)
        mix[i0:i1] += sig[: i1 - i0] * gain

    t_all = np.arange(n) / sr
    # Tense dark synth pad (D2 + A2 + F3)
    pad = (
        0.45 * np.sin(2 * np.pi * 73.42 * t_all)
        + 0.32 * np.sin(2 * np.pi * 110.0 * t_all)
        + 0.23 * np.sin(2 * np.pi * 174.61 * t_all)
    )
    pad_env = np.minimum(t_all / 0.8, 1.0) * np.minimum((dur - t_all) / 1.0, 1.0)
    mix += pad * pad_env * 0.09

    beat_frames = t["beatFrames"]
    beat_sec = beat_frames / fps
    n_beats = total_frames // beat_frames
    bass_freqs = [73.42, 73.42, 65.41, 82.41]

    for b in range(n_beats):
        bs = b * beat_sec
        # Four-on-the-floor kick
        kt = np.arange(int(0.20 * sr)) / sr
        k_freq = 145.0 * np.exp(-kt * 26.0) + 48.0
        kick = np.sin(2 * np.pi * np.cumsum(k_freq) / sr) * np.exp(-kt * 15.0)
        add_seg(bs, kick, 0.46)

        # Snare on beats 2, 6, 10...
        if b % 4 == 2:
            st = np.arange(int(0.13 * sr)) / sr
            snare = (0.72 * rng.standard_normal(len(st)) + 0.28 * np.sin(2 * np.pi * 195 * st)) * np.exp(-st * 28.0)
            add_seg(bs, snare, 0.20)

        # Off-beat closed hat
        ht = np.arange(int(0.045 * sr)) / sr
        hat = rng.standard_normal(len(ht)) * np.exp(-ht * 85.0)
        add_seg(bs + beat_sec * 0.5, hat, 0.07)

        # Driving sub-bass
        freq = bass_freqs[(b // 8) % len(bass_freqs)]
        bt = np.arange(int(beat_sec * 0.82 * sr)) / sr
        bass = np.sin(2 * np.pi * freq * bt) * np.exp(-bt * 5.0)
        add_seg(bs, bass, 0.22)

    # J-cut whooshes before scene cuts
    for wf in t["audio"]["whooshStarts"]:
        ws = wf / fps
        wt = np.arange(int(0.36 * sr)) / sr
        env = np.sin(np.pi * np.clip(wt / 0.36, 0, 1)) ** 2
        smooth = np.convolve(rng.standard_normal(len(wt)), np.ones(16) / 16.0, mode="same")
        add_seg(ws, smooth * env, 0.38)

    # Impact transients on hits
    for hf in t["audio"]["hitFrames"]:
        hs = hf / fps
        it = np.arange(int(0.14 * sr)) / sr
        thump = np.sin(2 * np.pi * (110 * np.exp(-it * 30) + 45) * it) * np.exp(-it * 20)
        click = rng.standard_normal(len(it)) * np.exp(-it * 110)
        add_seg(hs, thump + 0.3 * click, 0.30)

    peak = np.max(np.abs(mix))
    if peak > 0:
        mix = mix / peak * 0.85

    raw_wav = OUT_DIR / "audio_raw.wav"
    final_wav = OUT_DIR / "soundtrack.wav"
    pcm = (np.clip(mix, -1.0, 1.0) * 32767.0).astype(np.int16)
    with wave.open(str(raw_wav), "wb") as wf_out:
        wf_out.setnchannels(1)
        wf_out.setsampwidth(2)
        wf_out.setframerate(sr)
        wf_out.writeframes(pcm.tobytes())

    target_i = t["audio"]["targetLufs"]
    p1 = subprocess.run(
        [
            "ffmpeg", "-y", "-hide_banner", "-i", str(raw_wav),
            "-af", f"loudnorm=I={target_i}:TP=-1.5:LRA=11:print_format=json",
            "-f", "null", "-",
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.DOTALL)
    if not m:
        raise RuntimeError("Could not parse ffmpeg loudnorm JSON")
    stats = json.loads(m.group(0))

    af = (
        f"loudnorm=I={target_i}:TP=-1.5:LRA=11:"
        f"measured_I={stats['input_i']}:"
        f"measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:"
        f"measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true:print_format=summary"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-i", str(raw_wav), "-af", af, "-ar", str(sr), "-ac", "2", str(final_wav),
        ],
        check=True,
    )
    raw_wav.unlink(missing_ok=True)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    t = json.loads(TIMELINE_PATH.read_text(encoding="utf-8"))
    validate_timeline(t)
    generate_grain_png()
    generate_audio(t)
    print("[done] Built redbullwing assets.")


if __name__ == "__main__":
    main()
