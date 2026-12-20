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
from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "experiments" / "raqam-official-film"
ASSETS_DIR = OUT_DIR / "assets"
AUDIO_DIR = OUT_DIR / "audio"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)
AUDIO_DIR.mkdir(parents=True, exist_ok=True)

SR = 48000
TOTAL_S = 36.0  # Exact: (5.5+6+6.5+6.5+6.5+7.5) - (5 * 0.5 transition overlap)

# Exact start times of each scene transition in the 36.0s sequence
SFX_EVENTS = [
    (0.05, "paper"),
    (5.00, "whoosh"),
    (10.50, "click"),
    (16.50, "whoosh"),
    (22.50, "click"),
    (28.50, "impact"),
]


def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def generate_grain_png(path: Path, size: int = 512):
    rng = np.random.default_rng(42)
    noise = rng.normal(128, 22, (size, size)).clip(0, 255).astype(np.uint8)
    alpha = np.full((size, size), 18, dtype=np.uint8)
    Image.fromarray(np.dstack([noise, noise, noise, alpha]), mode="RGBA").save(path)


def generate_qr(url: str, path: Path):
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=12,
        border=2,
    )
    qr.add_data(url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#0B1220", back_color="#FFFFFF").convert("RGB")
    img.save(path)
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    print(f"[QR] {path.name} sha256={digest[:16]}...")


def latlon_to_tile(lat: float, lon: float, zoom: int):
    lat_r = math.radians(lat)
    n = 2.0 ** zoom
    return (
        int((lon + 180.0) / 360.0 * n),
        int((1.0 - math.asinh(math.tan(lat_r)) / math.pi) / 2.0 * n),
    )


def fetch_bahri_map(path: Path):
    lat, lon, zoom = 15.627336, 32.532690, 15
    cx, cy = latlon_to_tile(lat, lon, zoom)
    canvas = Image.new("RGB", (768, 768), (18, 29, 48))
    ok = 0
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            tx, ty = cx + dx, cy + dy
            url = (
                f"https://server.arcgisonline.com/ArcGIS/rest/services/"
                f"World_Imagery/MapServer/tile/{zoom}/{ty}/{tx}"
            )
            try:
                req = urllib.request.Request(url, headers={"User-Agent": "RaqamOfficialFilm/3.0"})
                with urllib.request.urlopen(req, timeout=12) as resp:
                    tp = ASSETS_DIR / f"_t_{tx}_{ty}.jpg"
                    tp.write_bytes(resp.read())
                    canvas.paste(Image.open(tp).convert("RGB"), ((dx + 1) * 256, (dy + 1) * 256))
                    tp.unlink(missing_ok=True)
                    ok += 1
            except Exception as e:
                print(f"[WARN] Tile {tx},{ty}: {e}")
    if ok >= 5:
        canvas = ImageEnhance.Contrast(canvas).enhance(1.08)
        canvas.save(path, quality=92)
        print(f"[MAP] ArcGIS Bahri map ready ({ok}/9 tiles).")
        return
    for cand in sorted((ROOT / "public").glob("*map*.*")):
        if "qr" not in cand.name.lower() and cand.suffix.lower() in {".jpg", ".jpeg", ".png"}:
            shutil.copy2(cand, path)
            print(f"[MAP] Fallback <- {cand.name}")
            return
    canvas.save(path, quality=90)
    print("[MAP] WARNING: using dark fallback canvas.")


def pick_press_photos():
    public_dir = ROOT / "public"
    all_imgs = []
    if public_dir.exists():
        for p in sorted(public_dir.rglob("*")):
            if not p.is_file():
                continue
            low = p.name.lower()
            if p.suffix.lower() not in {".jpg", ".jpeg", ".png"}:
                continue
            if any(b in low for b in ("qr", "map", "grain", "qa_", "thumb", "snapshot", "logo")):
                continue
            if p.stat().st_size < 15_000:
                continue
            all_imgs.append(p)

    print(f"[PHOTO] Found {len(all_imgs)} candidate image(s) in public/: {[p.name for p in all_imgs]}")

    # Prefer bright press/print/bg photos
    preferred = [
        p for p in all_imgs
        if any(g in p.name.lower() for g in ("press", "print", "bg_", "book", "paper", "hero", "craft"))
    ]
    pool = preferred if preferred else all_imgs

    for idx, name in enumerate(["photo_press_1.jpg", "photo_press_2.jpg"]):
        dst = ASSETS_DIR / name
        if pool:
            src = pool[idx % len(pool)]
            img = Image.open(src).convert("RGB")
            img = ImageEnhance.Brightness(img).enhance(1.18)
            img = ImageEnhance.Contrast(img).enhance(1.06)
            img.save(dst, quality=92)
            print(f"[PHOTO] {name} <- {src.relative_to(ROOT)} ({img.size[0]}x{img.size[1]})")
        else:
            # Clean visible architectural cobalt-lit fallback
            arr = np.zeros((1920, 1080, 3), dtype=np.uint8)
            y = np.linspace(0, 1, 1920)[:, None]
            arr[:, :, 0] = (18 + 38 * (1 - y)).astype(np.uint8)
            arr[:, :, 1] = (32 + 65 * (1 - y)).astype(np.uint8)
            arr[:, :, 2] = (64 + 120 * (1 - y)).astype(np.uint8)
            Image.fromarray(arr).save(dst, quality=92)
            print(f"[PHOTO] {name} <- WARNING: no real photo found, used lit cobalt fallback")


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
    notes = [87.31, 130.81, 174.61, 220.00, 261.63]
    sig = np.zeros_like(t)
    for i, f in enumerate(notes):
        lfo = 0.68 + 0.32 * np.sin(2 * np.pi * (0.07 + i * 0.025) * t)
        sig += (0.28 / (i + 1)) * lfo * np.sin(2 * np.pi * f * t + i * 0.6)
    fade_in = np.minimum(1.0, t / 1.6)
    fade_out = np.minimum(1.0, np.maximum(0.0, (total_s - t) / 3.0))
    sig = sig * fade_in * fade_out * 0.25
    pcm = np.clip(np.stack([sig, sig * 0.96], axis=1) * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def build_audio():
    bed_wav = AUDIO_DIR / "music_bed.wav"
    sfx_bus = AUDIO_DIR / "sfx_bus.wav"
    master_wav = AUDIO_DIR / "master_mix.wav"

    existing_bed = ROOT / "public" / "soundtrack.wav"
    if existing_bed.exists():
        run([
            "ffmpeg", "-y", "-stream_loop", "-1", "-i", str(existing_bed),
            "-t", f"{TOTAL_S:.3f}",
            "-af", f"volume=0.36,afade=t=in:st=0:d=1.6,afade=t=out:st={TOTAL_S-3.0:.2f}:d=3.0",
            "-ar", str(SR), "-ac", "2", str(bed_wav),
        ])
        print("[AUDIO] Music <- public/soundtrack.wav")
    else:
        make_warm_ambient_bed(TOTAL_S, bed_wav)
        print("[AUDIO] Music <- generated warm pad")

    sfx_inputs = ["-f", "lavfi", "-t", f"{TOTAL_S:.3f}", "-i", f"anullsrc=r={SR}:cl=stereo"]
    parts = []
    labels = ["[0:a]"]
    idx = 1
    for ts, kind in SFX_EVENTS:
        sf = find_sfx(kind)
        if sf:
            sfx_inputs += ["-i", str(sf)]
            delay_ms = int(round(ts * 1000))
            lbl = f"[sx{idx}]"
            parts.append(
                f"[{idx}:a]aresample={SR},aformat=channel_layouts=stereo,"
                f"adelay={delay_ms}|{delay_ms},volume=0.42{lbl}"
            )
            labels.append(lbl)
            idx += 1
    parts.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0[out]")
    run([
        "ffmpeg", "-y", *sfx_inputs,
        "-filter_complex", ";".join(parts),
        "-map", "[out]", "-t", f"{TOTAL_S:.3f}",
        "-ar", str(SR), "-ac", "2", str(sfx_bus),
    ])

    run([
        "ffmpeg", "-y", "-i", str(bed_wav), "-i", str(sfx_bus),
        "-filter_complex", "[0:a][1:a]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[out]",
        "-map", "[out]", "-t", f"{TOTAL_S:.3f}",
        "-ar", str(SR), "-ac", "2", str(master_wav),
    ])
    print(f"[MASTER] Audio ready: {master_wav.name} ({TOTAL_S:.1f}s)")


def main():
    generate_grain_png(ASSETS_DIR / "grain.png")
    generate_qr("https://wa.me/249912431693", ASSETS_DIR / "qr_whatsapp.png")
    fetch_bahri_map(ASSETS_DIR / "bahri_map.jpg")
    pick_press_photos()
    build_audio()


if __name__ == "__main__":
    main()
