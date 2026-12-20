import asyncio
import hashlib
import json
import math
import os
import shutil
import subprocess
import urllib.request
from pathlib import Path

import edge_tts
import numpy as np
import qrcode
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "experiments" / "raqam-official-film"
ASSETS_DIR = OUT_DIR / "assets"
AUDIO_DIR = OUT_DIR / "audio"
HTML_PATH = OUT_DIR / "video.html"
TIMELINE_PATH = OUT_DIR / "timeline.json"

ASSETS_DIR.mkdir(parents=True, exist_ok=True)
AUDIO_DIR.mkdir(parents=True, exist_ok=True)

VOICE = "ar-SA-HamedNeural"
RATE = "-5%"
PITCH = "-2Hz"
SR = 48000

SCENES = [
    {
        "id": "s1",
        "lead_in": 0.90,
        "hold_after": 1.15,
        "text": "الشاشة تُمرَّر… وتُنسى.",
        "sfx": "paper",
    },
    {
        "id": "s2",
        "lead_in": 0.55,
        "hold_after": 1.15,
        "text": "لكن ما يُطبع بإتقان… يبقى شاهداً على قيمتك.",
        "sfx": "whoosh",
    },
    {
        "id": "s3",
        "lead_in": 0.55,
        "hold_after": 1.25,
        "text": "منذ ألفين وواحد… بدأت الحكاية في الخرطوم باسم طارق لخدمات الطباعة.",
        "sfx": "click",
    },
    {
        "id": "s4",
        "lead_in": 0.55,
        "hold_after": 1.25,
        "text": "واليوم… نعود بهوية جديدة في الخرطوم بحري: مطبعة رقم.",
        "sfx": "whoosh",
    },
    {
        "id": "s5",
        "lead_in": 0.55,
        "hold_after": 1.25,
        "text": "أكثر من خمسٍ وعشرين جهة ومؤسسة… وثقت بعملنا في الطباعة والتصميم والتغليف.",
        "sfx": "click",
    },
    {
        "id": "s6",
        "lead_in": 0.55,
        "hold_after": 4.80,
        "text": "مطبعة رقم… نحوّل الأفكار إلى واقع. تواصل معنا اليوم.",
        "sfx": "impact",
    },
]


def run(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def probe_duration_s(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "json",
            str(path),
        ],
        text=True,
    )
    return float(json.loads(out)["format"]["duration"])


def generate_grain_png(path: Path, size: int = 512):
    rng = np.random.default_rng(42)
    noise = rng.normal(128, 22, (size, size)).clip(0, 255).astype(np.uint8)
    alpha = np.full((size, size), 22, dtype=np.uint8)
    rgba = np.dstack([noise, noise, noise, alpha])
    Image.fromarray(rgba, mode="RGBA").save(path)


def generate_qr(url: str, path: Path) -> str:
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
    print(f"[QR] {path.name} -> sha256={digest[:16]}...")
    return digest


def latlon_to_tile(lat: float, lon: float, zoom: int):
    lat_r = math.radians(lat)
    n = 2.0 ** zoom
    x = int((lon + 180.0) / 360.0 * n)
    y = int((1.0 - math.asinh(math.tan(lat_r)) / math.pi) / 2.0 * n)
    return x, y


def fetch_bahri_map(path: Path):
    lat, lon, zoom = 15.627336, 32.532690, 15
    cx, cy = latlon_to_tile(lat, lon, zoom)
    canvas = Image.new("RGB", (256 * 3, 256 * 3), (18, 29, 48))
    ok = 0
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            tx, ty = cx + dx, cy + dy
            url = (
                f"https://server.arcgisonline.com/ArcGIS/rest/services/"
                f"World_Imagery/MapServer/tile/{zoom}/{ty}/{tx}"
            )
            try:
                req = urllib.request.Request(url, headers={"User-Agent": "RaqamOfficialFilm/1.0"})
                with urllib.request.urlopen(req, timeout=12) as resp:
                    tile_path = ASSETS_DIR / f"_t_{tx}_{ty}.jpg"
                    tile_path.write_bytes(resp.read())
                    tile = Image.open(tile_path).convert("RGB")
                    canvas.paste(tile, ((dx + 1) * 256, (dy + 1) * 256))
                    tile_path.unlink(missing_ok=True)
                    ok += 1
            except Exception as e:
                print(f"[WARN] Tile {tx},{ty} failed: {e}")

    if ok >= 5:
        canvas.save(path, quality=92)
        print(f"[MAP] ArcGIS Khartoum Bahri map built ({ok}/9 tiles).")
        return

    # Fallback: pick any existing non-QR map in repo
    for cand in sorted((ROOT / "public").glob("*map*.*")):
        if "qr" not in cand.name.lower() and cand.suffix.lower() in {".jpg", ".jpeg", ".png"}:
            shutil.copy2(cand, path)
            print(f"[MAP] Fallback map copied from {cand.name}")
            return
    # Last resort: subtle gradient map background
    canvas.save(path, quality=90)
    print("[MAP] Using clean dark base canvas (no tiles reachable).")


def pick_press_photos():
    public_dir = ROOT / "public"
    candidates = []
    if public_dir.exists():
        for p in sorted(public_dir.glob("*")):
            low = p.name.lower()
            if p.suffix.lower() not in {".jpg", ".jpeg", ".png"}:
                continue
            if any(bad in low for bad in ("qr", "map", "grain", "qa_", "thumb", "snapshot")):
                continue
            if any(good in low for good in ("press", "print", "bg_", "book", "paper", "hero", "craft")):
                candidates.append(p)
    # Copy up to 2 real photos
    targets = [ASSETS_DIR / "photo_press_1.jpg", ASSETS_DIR / "photo_press_2.jpg"]
    for idx, target in enumerate(targets):
        if candidates:
            src = candidates[idx % len(candidates)]
            img = Image.open(src).convert("RGB")
            img.save(target, quality=92)
            print(f"[PHOTO] {target.name} <- {src.name}")
        else:
            # Clean tactile fallback texture (deep ink navy)
            arr = np.zeros((1280, 960, 3), dtype=np.uint8)
            y_grad = np.linspace(14, 34, 1280)[:, None]
            arr[:, :, 0] = (y_grad * 0.85).astype(np.uint8)
            arr[:, :, 1] = (y_grad * 1.15).astype(np.uint8)
            arr[:, :, 2] = (y_grad * 1.95).astype(np.uint8)
            Image.fromarray(arr).save(target, quality=92)
            print(f"[PHOTO] {target.name} <- procedural ink fallback")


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


def make_soft_bed(duration_s: float, out_wav: Path):
    # Subtle warm ambient drone (F major ninth low pad)
    t = np.linspace(0, duration_s, int(SR * duration_s), endpoint=False, dtype=np.float32)
    freqs = [87.31, 130.81, 174.61, 220.00]
    sig = np.zeros_like(t)
    for i, f in enumerate(freqs):
        lfo = 0.72 + 0.28 * np.sin(2 * np.pi * (0.08 + i * 0.03) * t)
        sig += (0.28 / (i + 1)) * lfo * np.sin(2 * np.pi * f * t + i * 0.7)
    # Gentle low-pass feel via soft fade
    fade_in = np.minimum(1.0, t / 2.2)
    fade_out = np.minimum(1.0, np.maximum(0.0, (duration_s - t) / 3.2))
    sig = sig * fade_in * fade_out * 0.16
    stereo = np.stack([sig, sig * 0.96], axis=1)
    pcm = np.clip(stereo * 32767.0, -32767, 32767).astype(np.int16)

    import wave
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


async def build_vo_clips():
    clips = []
    cursor = 0.0
    for sc in SCENES:
        raw_mp3 = AUDIO_DIR / f"{sc['id']}_raw.mp3"
        clean_wav = AUDIO_DIR / f"{sc['id']}.wav"
        comm = edge_tts.Communicate(sc["text"], voice=VOICE, rate=RATE, pitch=PITCH)
        await comm.save(str(raw_mp3))

        # Trim ONLY leading/trailing dead air — ZERO atempo speedup!
        trim = (
            "silenceremove=start_periods=1:start_silence=0.06:start_threshold=-44dB,"
            "areverse,silenceremove=start_periods=1:start_silence=0.10:start_threshold=-44dB,areverse"
        )
        run([
            "ffmpeg", "-y", "-i", str(raw_mp3),
            "-af", trim,
            "-ar", str(SR), "-ac", "2",
            str(clean_wav),
        ])
        vo_dur = probe_duration_s(clean_wav)
        scene_dur = round(sc["lead_in"] + vo_dur + sc["hold_after"], 3)
        vo_start = round(cursor + sc["lead_in"], 3)

        item = {
            "id": sc["id"],
            "start": round(cursor, 3),
            "duration": scene_dur,
            "end": round(cursor + scene_dur, 3),
            "vo_start": vo_start,
            "vo_duration": round(vo_dur, 3),
            "sfx": sc["sfx"],
            "wav": str(clean_wav),
        }
        print(
            f"[VO] {sc['id']}: vo={vo_dur:.2f}s (natural {RATE}) | "
            f"scene={item['start']:.2f}s -> {item['end']:.2f}s ({scene_dur:.2f}s)"
        )
        clips.append(item)
        cursor += scene_dur

    total_s = round(cursor, 3)
    print(f"[TIMELINE] Total film duration: {total_s:.2f}s (Audio-Driven, ZERO speedup)")
    return clips, total_s


def build_master_audio(clips, total_s: float):
    vo_bus = AUDIO_DIR / "vo_bus.wav"
    bed_wav = AUDIO_DIR / "music_bed.wav"
    sfx_bus = AUDIO_DIR / "sfx_bus.wav"
    master_wav = AUDIO_DIR / "master_mix.wav"

    # 1) Place each VO clip at exact vo_start on a stereo track
    inputs = ["-f", "lavfi", "-t", f"{total_s:.3f}", "-i", f"anullsrc=r={SR}:cl=stereo"]
    filter_parts = []
    mix_labels = ["[0:a]"]
    for idx, c in enumerate(clips, start=1):
        inputs += ["-i", c["wav"]]
        delay_ms = int(round(c["vo_start"] * 1000))
        lbl = f"[v{idx}]"
        filter_parts.append(f"[{idx}:a]adelay={delay_ms}|{delay_ms},volume=1.0{lbl}")
        mix_labels.append(lbl)
    filter_parts.append(f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:normalize=0[vo_out]")
    run([
        "ffmpeg", "-y", *inputs,
        "-filter_complex", ";".join(filter_parts),
        "-map", "[vo_out]", "-t", f"{total_s:.3f}",
        "-ar", str(SR), "-ac", "2", str(vo_bus),
    ])

    # 2) Music bed (use repo soundtrack if present, else gentle ambient drone)
    existing_bed = ROOT / "public" / "soundtrack.wav"
    if existing_bed.exists():
        run([
            "ffmpeg", "-y", "-stream_loop", "-1", "-i", str(existing_bed),
            "-t", f"{total_s:.3f}",
            "-af", f"volume=0.22,afade=t=in:st=0:d=1.8,afade=t=out:st={max(0.5, total_s-3.0):.2f}:d=3.0",
            "-ar", str(SR), "-ac", "2", str(bed_wav),
        ])
        print("[AUDIO] Music bed <- public/soundtrack.wav")
    else:
        make_soft_bed(total_s, bed_wav)
        print("[AUDIO] Music bed <- generated warm ambient pad")

    # 3) SFX bus (real Freesound CC0 clips when present)
    sfx_inputs = ["-f", "lavfi", "-t", f"{total_s:.3f}", "-i", f"anullsrc=r={SR}:cl=stereo"]
    sfx_parts = []
    sfx_labels = ["[0:a]"]
    s_idx = 1
    for c in clips:
        sfx_file = find_sfx(c["sfx"])
        if sfx_file:
            sfx_inputs += ["-i", str(sfx_file)]
            delay_ms = int(round(max(0.0, c["start"] + 0.08) * 1000))
            lbl = f"[sx{s_idx}]"
            sfx_parts.append(f"[{s_idx}:a]aresample={SR},aformat=channel_layouts=stereo,adelay={delay_ms}|{delay_ms},volume=0.26{lbl}")
            sfx_labels.append(lbl)
            s_idx += 1
    sfx_parts.append(f"{''.join(sfx_labels)}amix=inputs={len(sfx_labels)}:normalize=0[sfx_out]")
    run([
        "ffmpeg", "-y", *sfx_inputs,
        "-filter_complex", ";".join(sfx_parts),
        "-map", "[sfx_out]", "-t", f"{total_s:.3f}",
        "-ar", str(SR), "-ac", "2", str(sfx_bus),
    ])

    # 4) Broadcast mix: sidechaincompress ducking music under VO + loudnorm (-16 LUFS)
    mix_filter = (
        "[1:a]asplit=2[vo_sc][vo_main];"
        "[0:a][vo_sc]sidechaincompress=threshold=0.03:ratio=4:attack=25:release=320[bed_duck];"
        "[bed_duck][vo_main][2:a]amix=inputs=3:normalize=0,"
        "loudnorm=I=-16:TP=-1.5:LRA=11[out]"
    )
    run([
        "ffmpeg", "-y",
        "-i", str(bed_wav),
        "-i", str(vo_bus),
        "-i", str(sfx_bus),
        "-filter_complex", mix_filter,
        "-map", "[out]", "-t", f"{total_s:.3f}",
        "-ar", str(SR), "-ac", "2", str(master_wav),
    ])
    print(f"[MASTER] Audio ready: {master_wav} ({probe_duration_s(master_wav):.2f}s)")


def inject_timeline_into_html(clips, total_s: float):
    html = HTML_PATH.read_text(encoding="utf-8")
    payload = {
        "total": total_s,
        "scenes": [{k: v for k, v in c.items() if k != "wav"} for c in clips],
    }
    TIMELINE_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    marker = "/*__TIMELINE_JSON__*/"
    if marker in html:
        html = html.replace(marker, json.dumps(payload, ensure_ascii=False))
    html = html.replace("__TOTAL_DURATION__", f"{total_s:.3f}")
    for c in clips:
        html = html.replace(f"__DUR_{c['id'].upper()}__", f"{c['duration']:.3f}")
        html = html.replace(f"__START_{c['id'].upper()}__", f"{c['start']:.3f}")
    HTML_PATH.write_text(html, encoding="utf-8")
    print("[HTML] Timeline injected into experiments/raqam-official-film/video.html")


async def main():
    generate_grain_png(ASSETS_DIR / "grain.png")
    generate_qr("https://wa.me/249912431693", ASSETS_DIR / "qr_whatsapp.png")
    fetch_bahri_map(ASSETS_DIR / "bahri_map.jpg")
    pick_press_photos()
    clips, total_s = await build_vo_clips()
    build_master_audio(clips, total_s)
    inject_timeline_into_html(clips, total_s)


if __name__ == "__main__":
    asyncio.run(main())
