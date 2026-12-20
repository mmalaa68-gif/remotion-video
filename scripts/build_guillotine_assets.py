import hashlib
import json
import re
import shutil
import subprocess
import sys
import wave
from pathlib import Path
from urllib.request import Request, urlopen

import numpy as np
import qrcode
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
TIMELINE_PATH = ROOT / "src" / "rve-guillotine" / "timeline.json"
OUT_DIR = ROOT / "public" / "rve-guillotine"


def validate_timeline(t: dict) -> None:
    beat = t["beatFrames"]
    total = t["totalFrames"]
    assert total == 900, f"Expected 900 frames, got {total}"
    assert t["fps"] == 30, "FPS must be 30"
    assert total % beat == 0, "totalFrames must align with beatFrames"
    cursor = 0
    for sc in t["scenes"]:
        assert sc["start"] == cursor, f"Scene {sc['id']} start mismatch"
        assert sc["start"] % beat == 0, f"Scene {sc['id']} start not on beat"
        assert sc["duration"] % beat == 0, f"Scene {sc['id']} duration not on beat"
        cursor += sc["duration"]
    assert cursor == total, f"Scene sum {cursor} != {total}"
    assert t["scenes"][-1]["duration"] >= 60, "End card must stay >= 60 frames"


def ensure_alexandria_font() -> None:
    dest = OUT_DIR / "Alexandria.ttf"
    for p in ROOT.rglob("Alexandria*.ttf"):
        if "node_modules" in p.parts or p.resolve() == dest.resolve():
            continue
        shutil.copy2(p, dest)
        print(f"[font] Copied {p} -> {dest}")
        return

    urls = [
        "https://raw.githubusercontent.com/google/fonts/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf",
        "https://raw.githubusercontent.com/google/fonts/main/ofl/alexandria/static/Alexandria-Regular.ttf",
    ]
    headers = {"User-Agent": "Mozilla/5.0 (compatible; RemotionGuillotine/1.0)"}
    for url in urls:
        try:
            req = Request(url, headers=headers)
            with urlopen(req, timeout=25) as resp:
                data = resp.read()
                if len(data) > 20000:
                    dest.write_bytes(data)
                    print(f"[font] Downloaded {url}")
                    return
        except Exception as e:
            print(f"[font] Failed {url}: {e}", file=sys.stderr)
    print("[font] ERROR: Alexandria.ttf unavailable", file=sys.stderr)
    sys.exit(1)


def generate_grain_png() -> None:
    rng = np.random.default_rng(9001)
    noise = np.clip(rng.normal(128.0, 24.0, size=(540, 960)), 0, 255).astype(np.uint8)
    Image.fromarray(noise, mode="L").save(OUT_DIR / "grain.png", optimize=True)


def make_qr(url: str, out_path: Path, dark: str, light: str) -> str:
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=48,
        border=3,
    )
    qr.add_data(url)
    qr.make(fit=True)
    img = qr.make_image(fill_color=dark, back_color=light).convert("RGB")
    if img.width < 1536:
        img = img.resize((1600, 1600), Image.NEAREST)
    img.save(out_path)
    digest = hashlib.sha256(out_path.read_bytes()).hexdigest()
    print(f"[qr] {out_path.name}: {img.width}x{img.height} sha256={digest[:16]}")
    return digest


def generate_audio(t: dict) -> None:
    sr = t["audio"]["sampleRate"]
    fps = t["fps"]
    total_frames = t["totalFrames"]
    dur = total_frames / fps
    n = int(sr * dur)
    mix = np.zeros(n, dtype=np.float64)
    rng = np.random.default_rng(2026)

    def add_seg(start_s: float, sig: np.ndarray, gain: float = 1.0) -> None:
        i0 = int(round(start_s * sr))
        if i0 >= n:
            return
        i1 = min(i0 + len(sig), n)
        mix[i0:i1] += sig[: i1 - i0] * gain

    t_all = np.arange(n) / sr
    pad = (
        0.5 * np.sin(2 * np.pi * 82.41 * t_all)
        + 0.3 * np.sin(2 * np.pi * 123.47 * t_all)
        + 0.2 * np.sin(2 * np.pi * 164.81 * t_all)
    )
    pad_env = np.minimum(t_all / 1.2, 1.0) * np.minimum((dur - t_all) / 1.2, 1.0)
    mix += pad * pad_env * 0.08

    beat_frames = t["beatFrames"]
    beat_sec = beat_frames / fps
    n_beats = total_frames // beat_frames
    bass_notes = [82.41, 82.41, 73.42, 65.41]

    for b in range(n_beats):
        bs = b * beat_sec
        if b % 2 == 0:
            kt = np.arange(int(0.22 * sr)) / sr
            freq = 130.0 * np.exp(-kt * 24.0) + 48.0
            kick = np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-kt * 14.0)
            add_seg(bs, kick, 0.42)
        if b % 4 == 2:
            st = np.arange(int(0.14 * sr)) / sr
            snare = (0.7 * rng.standard_normal(len(st)) + 0.3 * np.sin(2 * np.pi * 190 * st)) * np.exp(-st * 26.0)
            add_seg(bs, snare, 0.17)
        ht = np.arange(int(0.05 * sr)) / sr
        hat = rng.standard_normal(len(ht)) * np.exp(-ht * 72.0)
        add_seg(bs, hat, 0.055)

        note = bass_notes[(b // 4) % len(bass_notes)]
        bt = np.arange(int(beat_sec * 0.85 * sr)) / sr
        bass = np.sin(2 * np.pi * note * bt) * np.exp(-bt * 4.5)
        add_seg(bs, bass, 0.18)

    for wf in t["audio"]["whooshStarts"]:
        ws = wf / fps
        wt = np.arange(int(0.40 * sr)) / sr
        env = np.sin(np.pi * np.clip(wt / 0.40, 0, 1)) ** 2
        smooth = np.convolve(rng.standard_normal(len(wt)), np.ones(18) / 18.0, mode="same")
        add_seg(ws, smooth * env, 0.35)

    for cf in t["audio"]["cutHits"]:
        cs = cf / fps
        it = np.arange(int(0.15 * sr)) / sr
        metal = np.sin(2 * np.pi * (420 * np.exp(-it * 35) + 90) * it) * np.exp(-it * 24)
        thump = np.sin(2 * np.pi * 52 * it) * np.exp(-it * 16)
        add_seg(cs, 0.45 * metal + 0.85 * thump, 0.28)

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
        raise RuntimeError("Could not parse ffmpeg loudnorm pass 1 JSON")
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
    ensure_alexandria_font()
    generate_grain_png()

    cta = t["scenes"][-1]
    c_dark = t["colors"]["qrDark"]
    c_light = t["colors"]["qrLight"]
    wa_hash = make_qr(cta["whatsappUrl"], OUT_DIR / "qr_whatsapp.png", c_dark, c_light)
    loc_hash = make_qr(cta["mapUrl"], OUT_DIR / "qr_location.png", c_dark, c_light)
    assert wa_hash != loc_hash, "QR codes must have distinct SHA-256 digests"
    generate_audio(t)
    print("[done] Built guillotine assets.")


if __name__ == "__main__":
    main()
