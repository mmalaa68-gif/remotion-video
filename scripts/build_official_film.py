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
    (4.50, "whoosh"),
    (9.50, "impact"),
    (15.00, "whoosh"),
    (20.50, "click"),
    (26.00, "impact"),
]


def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def generate_grain_png(path: Path, size: int = 512):
    rng = np.random.default_rng(42)
    noise = rng.normal(128, 22, (size, size)).clip(0, 255).astype(np.uint8)
    alpha = np.full((size, size), 18, dtype=np.uint8)
    Image.fromarray(np.dstack([noise, noise, noise, alpha]), mode="RGBA").save(path)


def generate_qr(url: str, path: Path, fill_color: str = "#0F0F0F") -> str:
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=12,
        border=2,
    )
    qr.add_data(url)
    qr.make(fit=True)
    img = qr.make_image(fill_color=fill_color, back_color="#FFFFFF").convert("RGB")
    img.save(str(path), format="PNG")
    size = path.stat().st_size
    assert size > 1500, f"QR file too small: {path} ({size} bytes)"
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    print(f"[QR OK] {path.name} ({size} bytes) -> {url} | sha256={digest[:16]}...")
    return digest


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


def fetch_wikimedia_press_photo(dst: Path) -> bool:
    """Fetch a real, high-res printing press / offset paper photo from Wikimedia Commons."""
    import json as _json, time as _time
    queries = [
        "offset printing press machine",
        "printing press paper",
        "letterpress printing blocks",
    ]
    headers = {"User-Agent": "MatbaatRaqamFilm/1.0 (https://github.com/mmalaa68-gif/remotion-video)"}
    for q in queries:
        try:
            api = (
                "https://commons.wikimedia.org/w/api.php?action=query&format=json"
                "&generator=search&gsrnamespace=6&gsrlimit=8"
                f"&gsrsearch={urllib.request.quote(q)}"
                "&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=1280"
            )
            req = urllib.request.Request(api, headers=headers)
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = _json.loads(resp.read().decode("utf-8"))
            pages = list(data.get("query", {}).get("pages", {}).values())
            for pg in pages:
                info = (pg.get("imageinfo") or [{}])[0]
                mime = info.get("mime", "")
                w = info.get("width", 0)
                if mime not in ("image/jpeg", "image/png") or w < 700:
                    continue
                img_url = info.get("thumburl") or info.get("url")
                if not img_url:
                    continue
                img_req = urllib.request.Request(img_url, headers=headers)
                with urllib.request.urlopen(img_req, timeout=20) as ir:
                    raw = ir.read()
                if len(raw) < 25_000:
                    continue
                tmp = dst.with_suffix(".tmp")
                tmp.write_bytes(raw)
                img = Image.open(tmp).convert("RGB")
                # Subtle warm editorial contrast to match Swiss Ink ivory/black
                img = ImageEnhance.Contrast(img).enhance(1.12)
                img = ImageEnhance.Color(img).enhance(0.88)
                img.save(str(dst), format="JPEG", quality=92)
                tmp.unlink(missing_ok=True)
                print(f"[PHOTO OK] Fetched real press photo: {pg.get('title')} ({img.size[0]}x{img.size[1]})")
                return True
        except Exception as e:
            print(f"[WARN] Wikimedia query '{q}' failed: {e}")
            _time.sleep(0.8)
    return False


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

    preferred = [
        p for p in all_imgs
        if any(g in p.name.lower() for g in ("press", "print", "bg_", "book", "paper", "hero", "craft"))
    ]
    pool = preferred if preferred else all_imgs

    dst1 = ASSETS_DIR / "photo_press_1.jpg"
    if pool:
        img = Image.open(pool[0]).convert("RGB")
        img = ImageEnhance.Contrast(img).enhance(1.10)
        img.save(str(dst1), format="JPEG", quality=92)
        print(f"[PHOTO OK] photo_press_1.jpg <- {pool[0].relative_to(ROOT)}")
    elif not fetch_wikimedia_press_photo(dst1):
        # Clean monochrome editorial print pattern (NO flat blue rectangle!)
        arr = np.full((1200, 1080, 3), 26, dtype=np.uint8)
        for y in range(0, 1200, 24):
            arr[y:y+2, :, :] = 46
        Image.fromarray(arr).save(str(dst1), format="JPEG", quality=92)
        print("[PHOTO WARN] Used carbon halftone fallback.")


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
    """Studio-style 120 BPM corporate/editorial groove: soft kick + warm sub-bass + shaker + chords."""
    n = int(SR * total_s)
    t = np.linspace(0, total_s, n, endpoint=False, dtype=np.float32)
    bpm = 120.0
    beat_s = 60.0 / bpm   # 0.50s
    bar_s = beat_s * 4    # 2.00s

    rng = np.random.default_rng(7)
    beat_phase = np.mod(t, beat_s)
    bar_idx = np.floor(t / bar_s).astype(np.int32)

    # 1) Punchy soft kick (115Hz -> 44Hz pitch sweep)
    kick_env = np.exp(-beat_phase * 22.0) * (beat_phase < 0.28)
    kick_freq = 44.0 + 72.0 * np.exp(-beat_phase * 34.0)
    kick_phase = 2.0 * np.pi * (44.0 * beat_phase + (72.0 / 34.0) * (1.0 - np.exp(-beat_phase * 34.0)))
    kick = np.sin(kick_phase) * kick_env * 0.56

    # Gentle intro/outro filter on kick
    kick_gate = np.clip((t - 0.8) / 1.5, 0.0, 1.0) * np.clip((total_s - 2.4 - t) / 1.8, 0.0, 1.0)
    kick *= kick_gate

    # 2) Sidechain duck envelope synced to kick
    sc_duck = 1.0 - 0.42 * np.exp(-beat_phase * 11.0) * kick_gate

    # 3) Deep warm sub-bass (Am -> F -> C -> G progression)
    bass_roots = np.array([55.00, 43.65, 65.41, 49.00], dtype=np.float32)
    f_bass = bass_roots[bar_idx % 4]
    # Rhythmic eighth-note groove on bass
    sub_phase = np.mod(t, beat_s * 0.5)
    bass_env = np.exp(-sub_phase * 5.2) * (0.65 + 0.35 * (np.mod(np.floor(t / (beat_s * 0.5)), 2) == 0))
    bass_sig = (
        np.sin(2.0 * np.pi * f_bass * t) * 0.82
        + np.sin(2.0 * np.pi * (f_bass * 2.0) * t) * 0.22
    )
    bass = bass_sig * bass_env * sc_duck * 0.34 * np.clip((t - 0.4) / 1.2, 0.0, 1.0)

    # 4) Crisp minimal off-beat shaker / hi-hat
    hat_phase = np.mod(t + beat_s * 0.5, beat_s)
    hat_env = np.exp(-hat_phase * 58.0) * (hat_phase < 0.09)
    noise = rng.normal(0.0, 1.0, n).astype(np.float32)
    # Simple high-pass difference filter
    hp = np.diff(noise, prepend=noise[0])
    hat = hp * hat_env * 0.11 * np.clip((t - 2.0) / 2.0, 0.0, 1.0) * np.clip((total_s - 2.8 - t) / 1.6, 0.0, 1.0)

    # 5) Soft warm chord stabs on each bar start
    chords = [
        [220.00, 261.63, 329.63, 392.00],  # Am7
        [174.61, 220.00, 261.63, 329.63],  # Fmaj7
        [196.00, 261.63, 329.63, 392.00],  # C
        [196.00, 246.94, 293.66, 392.00],  # G
    ]
    bar_phase = np.mod(t, bar_s)
    chord_env = np.exp(-bar_phase * 1.45) * np.minimum(1.0, bar_phase / 0.03)
    chord_L = np.zeros(n, dtype=np.float32)
    chord_R = np.zeros(n, dtype=np.float32)
    for c_idx in range(4):
        mask = (bar_idx % 4) == c_idx
        for j, freq in enumerate(chords[c_idx]):
            w_sig = np.sin(2.0 * np.pi * freq * t + j * 0.5) * (0.26 / (j + 1.0))
            if j % 2 == 0:
                chord_L += w_sig * mask
                chord_R += w_sig * 0.72 * mask
            else:
                chord_L += w_sig * 0.72 * mask
                chord_R += w_sig * mask
    chord_L *= chord_env * sc_duck * 0.42
    chord_R *= chord_env * sc_duck * 0.42

    # Subtle clap/snap on beats 2 & 4 (quiet, crisp)
    beat_num = np.floor(t / beat_s).astype(np.int32)
    clap_mask = (np.mod(beat_num, 2) == 1)
    clap_env = np.exp(-beat_phase * 42.0) * clap_mask * (beat_phase < 0.12)
    clap = hp * clap_env * 0.08 * np.clip((t - 4.0) / 1.5, 0.0, 1.0) * np.clip((total_s - 3.0 - t) / 1.5, 0.0, 1.0)

    # Master fade in/out + soft limiter
    master_fade = np.minimum(1.0, t / 0.9) * np.minimum(1.0, np.maximum(0.0, (total_s - t) / 2.2))
    L = np.tanh((kick + bass + hat + clap + chord_L) * 0.95) * master_fade * 0.85
    R = np.tanh((kick + bass + hat * 0.92 + clap + chord_R) * 0.95) * master_fade * 0.85

    pcm = np.clip(np.stack([L, R], axis=1) * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def build_audio()
    print("=== ASSETS SUMMARY ===")
    for f in sorted(ASSETS_DIR.iterdir()):
        print(f"  {f.name}: {f.stat().st_size} bytes"):
    bed_wav = AUDIO_DIR / "music_bed.wav"
    sfx_bus = AUDIO_DIR / "sfx_bus.wav"
    master_wav = AUDIO_DIR / "master_mix.wav"

    existing_bed = ROOT / "public" / "soundtrack.wav"
    if False:  # Use custom 120 BPM bass+groove track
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
        "-filter_complex", "[0:a][1:a]amix=inputs=2:normalize=0,loudnorm=I=-15:TP=-1.2:LRA=9[out]",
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
    print("=== ASSETS SUMMARY ===")
    for f in sorted(ASSETS_DIR.iterdir()):
        print(f"  {f.name}: {f.stat().st_size} bytes")


if __name__ == "__main__":
    main()
