import subprocess
import urllib.request
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
INBOX = ROOT / "media_inbox"
OUT = ROOT / "experiments" / "safiya-return"
WORK = OUT / "clips"
ASSETS = OUT / "assets"
WORK.mkdir(parents=True, exist_ok=True)
ASSETS.mkdir(parents=True, exist_ok=True)

W, H, FPS = 1080, 1920, 30


def fetch_font() -> Path:
    dest = ASSETS / "Alexandria.ttf"
    if not (dest.exists() and dest.stat().st_size > 100000):
        url = "https://github.com/google/fonts/raw/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf"
        req = urllib.request.Request(url, headers={"User-Agent": "SafiyaDocu/1.0"})
        dest.write_bytes(urllib.request.urlopen(req, timeout=45).read())
    assert dest.exists() and dest.stat().st_size > 100000
    return dest


def run(cmd: list[str]):
    subprocess.run(cmd, check=True)


def make_text_overlay(out_png: Path, font_path: Path, lines: list[tuple[str, int, tuple[int, int, int, int], int]], dim_bg: int = 120):
    """Render crisp shaped Arabic text via Pillow+libraqm onto a 1080x1920 RGBA overlay."""
    im = Image.new("RGBA", (W, H), (8, 10, 14, dim_bg))
    draw = ImageDraw.Draw(im)
    for text, size, color, y_pos in lines:
        font = ImageFont.truetype(str(font_path), size)
        try:
            bbox = draw.textbbox((0, 0), text, font=font, direction="rtl", language="ar")
        except Exception:
            bbox = draw.textbbox((0, 0), text, font=font)
        tw = bbox[2] - bbox[0]
        x_pos = (W - tw) // 2
        try:
            draw.text((x_pos, y_pos), text, font=font, fill=color, direction="rtl", language="ar")
        except Exception:
            draw.text((x_pos, y_pos), text, font=font, fill=color)
    im.save(out_png, "PNG")


def prepare_map_image(dest: Path):
    map_src = INBOX / "00_map.jpg"
    if map_src.exists() and map_src.stat().st_size > 15000:
        im = Image.open(map_src).convert("RGB")
        mw, mh = im.size
        # Trim Google Maps top search bar & bottom "Local vibe" UI sheet cleanly
        top_crop = int(mh * 0.19)
        bot_crop = int(mh * 0.78)
        cropped = im.crop((0, top_crop, mw, bot_crop))
        cropped.save(dest, "JPEG", quality=92)
        print(f"[OK] Cropped 00_map.jpg UI chrome -> {cropped.size}")
        return
    # Fallback: real ArcGIS satellite view centered on Al-Safiya / Bahri
    url = (
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export"
        "?bbox=32.518,15.618,32.548,15.646&bboxSR=4326&size=1080,1920&imageSR=4326&format=jpg&f=image"
    )
    req = urllib.request.Request(url, headers={"User-Agent": "SafiyaDocu/1.0"})
    dest.write_bytes(urllib.request.urlopen(req, timeout=30).read())
    print("[OK] Fetched ArcGIS World Imagery for Al-Safiya, Bahri")


def build_music(out_wav: Path, duration_s: float):
    """Gentle minimalist D-minor documentary piano/drone + distant wind."""
    sr = 44100
    n = int(sr * (duration_s + 0.5))
    t = np.linspace(0, duration_s + 0.5, n, endpoint=False)
    rng = np.random.default_rng(20260903)

    # Warm breathing drone
    breath = 0.72 + 0.28 * np.sin(2 * np.pi * t / 9.0)
    mix = (
        0.16 * np.sin(2 * np.pi * 73.42 * t)
        + 0.09 * np.sin(2 * np.pi * 110.00 * t + 0.4)
        + 0.05 * np.sin(2 * np.pi * 146.83 * t + 0.9)
    ) * breath

    # Sparse resonant piano-like notes
    scale = [293.66, 329.63, 349.23, 220.00, 261.63, 293.66, 440.00, 349.23]
    ct = 0.6
    i = 0
    while ct < duration_s - 2.0:
        freq = scale[i % len(scale)]
        idx = int(ct * sr)
        ln = int(3.2 * sr)
        end = min(n, idx + ln)
        lt = np.linspace(0, (end - idx) / sr, end - idx, endpoint=False)
        env = (1.0 - np.exp(-lt * 32.0)) * np.exp(-lt * 1.45)
        mix[idx:end] += 0.14 * (np.sin(2 * np.pi * freq * lt) + 0.35 * np.sin(2 * np.pi * 2 * freq * lt)) * env
        ct += 2.6 + (i % 3) * 0.55
        i += 1

    # Soft distant wind
    raw_nz = rng.normal(0, 0.02, n)
    mix += np.convolve(raw_nz, np.ones(220) / 220.0, mode="same")

    fi, fo = int(1.2 * sr), int(2.8 * sr)
    mix[:fi] *= np.linspace(0, 1, fi)
    mix[-fo:] *= np.linspace(1, 0, fo)
    pcm = ((mix / (np.max(np.abs(mix)) + 1e-9)) * 0.84 * 32767).astype(np.int16)

    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    print(f"[OK] Built soundtrack ({duration_s:.1f}s)")


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)],
        text=True,
    ).strip()
    return float(out)


def main():
    font_path = fetch_font()
    segments: list[Path] = []
    grade = "eq=contrast=1.06:brightness=0.01:saturation=0.90,colorbalance=rs=0.04:gs=0.01:bs=-0.04"

    # 1. Opening Map Card (4.2s)
    map_img = ASSETS / "map_clean.jpg"
    prepare_map_image(map_img)
    ov_open = ASSETS / "ov_open.png"
    make_text_overlay(
        ov_open,
        font_path,
        [
            ("العودة إلى حي الصافية", 74, (247, 244, 236, 255), 820),
            ("الخرطوم بحري · سبتمبر 2026", 38, (214, 180, 118, 255), 935),
        ],
        dim_bg=118,
    )
    seg_map = WORK / "000_map.mp4"
    run([
        "ffmpeg", "-y",
        "-loop", "1", "-t", "4.2", "-i", str(map_img),
        "-loop", "1", "-t", "4.2", "-i", str(ov_open),
        "-filter_complex",
        f"[0:v]scale={W*2}:{H*2}:force_original_aspect_ratio=increase,crop={W*2}:{H*2},"
        f"zoompan=z='min(zoom+0.0012,1.18)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=126:s={W}x{H}:fps={FPS},"
        f"{grade}[bg];[bg][1:v]overlay=0:0,fade=t=in:st=0:d=0.6,fade=t=out:st=3.6:d=0.6[v]",
        "-map", "[v]", "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", str(FPS), str(seg_map),
    ])
    segments.append(seg_map)

    # 2. All real clips & photos from media_inbox (excluding 00_map.jpg)
    media_files = sorted(
        [p for p in INBOX.iterdir() if p.is_file() and p.name != "00_map.jpg" and p.suffix.lower() in {".mp4", ".mov", ".jpg", ".jpeg", ".png"}]
    )
    assert media_files, "media_inbox/ is empty! Please push your clips first."
    print(f"[INFO] Found {len(media_files)} real neighborhood media files.")

    for i, mf in enumerate(media_files, start=1):
        seg = WORK / f"{i:03d}_{mf.stem[:18]}.mp4"
        if mf.suffix.lower() in {".mp4", ".mov"}:
            # Gentle slow-motion so 1s clips breathe warmly
            d_raw = probe_duration(mf)
            slow = 1.65 if d_raw <= 1.8 else 1.25
            run([
                "ffmpeg", "-y", "-i", str(mf),
                "-vf",
                f"setpts={slow}*PTS,scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},{grade},fps={FPS},"
                f"fade=t=in:st=0:d=0.18",
                "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", str(FPS), str(seg),
            ])
        else:
            run([
                "ffmpeg", "-y", "-loop", "1", "-t", "2.8", "-i", str(mf),
                "-vf",
                f"scale={W*2}:{H*2}:force_original_aspect_ratio=increase,crop={W*2}:{H*2},"
                f"zoompan=z='min(zoom+0.0010,1.09)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=84:s={W}x{H}:fps={FPS},"
                f"{grade},fade=t=in:st=0:d=0.25",
                "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", str(FPS), str(seg),
            ])
        segments.append(seg)
        print(f"[OK] Prepared {seg.name}")

    # 3. Poetic Closing Card (4.2s)
    ov_end = ASSETS / "ov_end.png"
    make_text_overlay(
        ov_end,
        font_path,
        [
            ("الأمكنة تتذكّر أهلها...", 64, (247, 244, 236, 255), 820),
            ("والحياة تعود.", 72, (214, 180, 118, 255), 935),
            ("حي الصافية · بحري · 03.09.2026", 32, (180, 186, 196, 255), 1070),
        ],
        dim_bg=255,
    )
    seg_end = WORK / "999_end.mp4"
    run([
        "ffmpeg", "-y", "-loop", "1", "-t", "4.2", "-i", str(ov_end),
        "-vf", f"scale={W}:{H},fade=t=in:st=0:d=0.8,fade=t=out:st=3.4:d=0.8",
        "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", str(FPS), str(seg_end),
    ])
    segments.append(seg_end)

    # 4. Concatenate all segments cleanly
    concat_txt = WORK / "concat.txt"
    concat_txt.write_text("\n".join(f"file '{s.resolve()}'" for s in segments), encoding="utf-8")
    merged = OUT / "video_only.mp4"
    run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt), "-c", "copy", str(merged)])
    total_dur = probe_duration(merged)
    print(f"[OK] Merged video duration: {total_dur:.2f}s")

    # 5. Build exact-length ambient piano score & mux
    audio_wav = ASSETS / "audio.wav"
    build_music(audio_wav, total_dur)
    final_mp4 = ROOT / "out" / "safiya-return.mp4"
    final_mp4.parent.mkdir(parents=True, exist_ok=True)
    run([
        "ffmpeg", "-y", "-i", str(merged), "-i", str(audio_wav),
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", str(final_mp4),
    ])
    assert final_mp4.exists() and final_mp4.stat().st_size > 100000
    print(f"[DONE] Final film: {final_mp4} ({final_mp4.stat().st_size:,} B)")


if __name__ == "__main__":
    main()
