import hashlib
import json
import math
import shutil
import subprocess
import urllib.request
import wave
from pathlib import Path

import numpy as np
import qrcode
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "experiments" / "raqam-official-film"
ASSETS_DIR = OUT_DIR / "assets"
AUDIO_DIR = OUT_DIR / "audio"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)
AUDIO_DIR.mkdir(parents=True, exist_ok=True)

SR = 48000
SCENES = [
    {"id": "s1", "dur": 5.0, "sfx": "paper"},
    {"id": "s2", "dur": 5.5, "sfx": "whoosh"},
    {"id": "s3", "dur": 6.5, "sfx": "click"},
    {"id": "s4", "dur": 6.0, "sfx": "whoosh"},
    {"id": "s5", "dur": 6.0, "sfx": "click"},
    {"id": "s6", "dur": 7.0, "sfx": "impact"},
]


def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def generate_grain_png(path: Path, size: int = 512):
    rng = np.random.default_rng(42)
    noise = rng.normal(128, 22, (size, size)).clip(0, 255).astype(np.uint8)
    alpha = np.full((size, size), 20, dtype=np.uint8)
    Image.fromarray(np.dstack([noise, noise, noise, alpha]), mode="RGBA").save(path)


def generate_qr(url: str, path: Path):
    qr = qrcode.QRCode(version=None, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=12, border=2)
    qr.add_data(url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#0B1220", back_color="#FFFFFF").convert("RGB")
    img.save(path)
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    print(f"[QR] {path.name} sha256={digest[:16]}...")


def latlon_to_tile(lat: float, lon: float, zoom: int):
    lat_r = math.radians(lat)
    n = 2.0 ** zoom
    return int((lon + 180.0) / 360.0 * n), int((1.0 - math.asinh(math.tan(lat_r)) / math.pi) / 2.0 * n)


def fetch_bahri_map(path: Path):
    lat, lon, zoom = 15.627336, 32.532690, 15
    cx, cy = latlon_to_tile(lat, lon, zoom)
    canvas = Image.new("RGB", (768, 768), (18, 29, 48))
    ok = 0
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            tx, ty = cx + dx, cy + dy
            url = f"https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{zoom}/{ty}/{tx}"
            try:
                req = urllib.request.Request(url, headers={"User-Agent": "RaqamOfficialFilm/2.0"})
                with urllib.request.urlopen(req, timeout=12) as resp:
                    tp = ASSETS_DIR / f"_t_{tx}_{ty}.jpg"
                    tp.write_bytes(resp.read())
                    canvas.paste(Image.open(tp).convert("RGB"), ((dx + 1) * 256, (dy + 1) * 256))
                    tp.unlink(missing_ok=True)
                    ok += 1
            except Exception as e:
                print(f"[WARN] Tile {tx},{ty}: {e}")
    if ok >= 5:
        canvas.save(path, quality=92)
        print(f"[MAP] ArcGIS Bahri map ready ({ok}/9 tiles).")
        return
    for cand in sorted((ROOT / "public").glob("*map*.*")):
        if "qr" not in cand.name.lower() and cand.suffix.lower() in {".jpg", ".jpeg", ".png"}:
            shutil.copy2(cand, path)
            print(f"[MAP] Fallback <- {cand.name}")
            return
    canvas.save(path, quality=90)


def pick_press_photos():
    public_dir = ROOT / "public"
    candidates = []
    if public_dir.exists():
        for p in sorted(public_dir.glob("*")):
            low = p.name.lower()
            if p.suffix.lower() not in {".jpg", ".jpeg", ".png"}:
                continue
            if any(b in low for b in ("qr", "map", "grain", "qa_", "thumb", "snapshot")):
                continue
            if any(g in low for g in ("press", "print", "bg_", "book", "paper", "hero", "craft")):
                candidates.append(p)
    for idx, name in enumerate(["photo_press_1.jpg", "photo_press_2.jpg"]):
        dst = ASSETS_DIR / name
        if candidates:
            src = candidates[idx % len(candidates)]
            Image.open(src).convert("RGB").save(dst, quality=92)
            print(f"[PHOTO] {name} <- {src.name}")
        else:
            arr = np.zeros((1280, 960, 3), dtype=np.uint8)
            g = np.linspace(14, 38, 1280)[:, None]
            arr[:, :, 0] = (g * 0.8).astype(np.uint8)
            arr[:, :, 1] = (g * 1.15).astype(np.uint8)
            arr[:, :, 2] = (g * 2.0).astype(np.uint8)
            Image.fromarray(arr).save(dst, quality=92)


def find_sfx(kind: str):
    sfx_dir = ROOT / "public" / "sfx"
    if not sfx_dir.exists():
        return None
    mapping = {
        "paper": ["paper_turn", "paper"],
        "whoosh": ["whoosh_soft", "whoosh"],
        "click": ["click_clean", "click"],
        "impact": ["impact_subtle", "impact"],
    }
    for prefix in mapping.get(kind, []):
        for ext in (".wav", ".mp3", ".ogg"):
            p = sfx_dir / f"{prefix}{ext}"
            if p.exists():
                return p
    return None


def make_warm_ambient_bed(total_s: float, out_wav: Path):
    t = np.linspace(0, total_s, int(SR * total_s), endpoint=False, dtype=np.float32)
    # Warm minimal Fmaj9 pad with gentle harmonic movement
    notes = [87.31, 130.81, 174.61, 220.00, 261.63]
    sig = np.zeros_like(t)
    for i, f in enumerate(notes):
        lfo = 0.68 + 0.32 * np.sin(2 * np.pi * (0.07 + i * 0.025) * t)
        sig += (0.28 / (i + 1)) * lfo * np.sin(2 * np.pi * f * t + i * 0.6)
    fade_in = np.minimum(1.0, t / 1.8)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_s - t) / 3.0))
    sig = sig * fade_in * fade_out * 0.24
    pcm = np.clip(np.stack([sig, sig * 0.96], axis=1) * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def build_audio():
    total_s = sum(s["dur"] for s in SCENES)
    bed_wav = AUDIO_DIR / "music_bed.wav"
    sfx_bus = AUDIO_DIR / "sfx_bus.wav"
    master_wav = AUDIO_DIR / "master_mix.wav"

    existing_bed = ROOT / "public" / "soundtrack.wav"
    if existing_bed.exists():
        run([
            "ffmpeg", "-y", "-stream_loop", "-1", "-i", str(existing_bed),
            "-t", f"{total_s:.3f}",
            "-af", f"volume=0.34,afade=t=in:st=0:d=1.6,afade=t=out:st={total_s-3.0:.2f}:d=3.0",
            "-ar", str(SR), "-ac", "2", str(bed_wav),
        ])
        print("[AUDIO] Music <- public/soundtrack.wav")
    else:
        make_warm_ambient_bed(total_s, bed_wav)
        print("[AUDIO] Music <- generated warm pad")

    # Place real CC0 SFX on scene cuts
    sfx_inputs = ["-f", "lavfi", "-t", f"{total_s:.3f}", "-i", f"anullsrc=r={SR}:cl=stereo"]
    parts = []
    labels = ["[0:a]"]
    cursor = 0.0
    idx = 1
    for sc in SCENES:
        sf = find_sfx(sc["sfx"])
        if sf:
            sfx_inputs += ["-i", str(sf)]
            delay_ms = int(round((cursor + 0.05) * 1000))
            lbl = f"[sx{idx}]"
            parts.append(f"[{idx}:a]aresample={SR},aformat=channel_layouts=stereo,adelay={delay_ms}|{delay_ms},volume=0.40{lbl}")
            labels.append(lbl)
            idx += 1
        cursor += sc["dur"]
    parts.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0[out]")
    run([
        "ffmpeg", "-y", *sfx_inputs,
        "-filter_complex", ";".join(parts),
        "-map", "[out]", "-t", f"{total_s:.3f}",
        "-ar", str(SR), "-ac", "2", str(sfx_bus),
    ])

    run([
        "ffmpeg", "-y", "-i", str(bed_wav), "-i", str(sfx_bus),
        "-filter_complex", "[0:a][1:a]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[out]",
        "-map", "[out]", "-t", f"{total_s:.3f}",
        "-ar", str(SR), "-ac", "2", str(master_wav),
    ])
    print(f"[MASTER] Silent-VO Music+SFX track ready ({total_s:.1f}s)")


def main():
    generate_grain_png(ASSETS_DIR / "grain.png")
    generate_qr("https://wa.me/249912431693", ASSETS_DIR / "qr_whatsapp.png")
    fetch_bahri_map(ASSETS_DIR / "bahri_map.jpg")
    pick_press_photos()
    build_audio()
    (OUT_DIR / "timeline.json").write_text(
        json.dumps({"total": sum(s["dur"] for s in SCENES), "scenes": SCENES}, indent=2),
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
