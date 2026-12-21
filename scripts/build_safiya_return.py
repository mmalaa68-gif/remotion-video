import json
import subprocess
import urllib.request
import wave
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
INBOX = ROOT / "media_inbox"
OUT = ROOT / "experiments" / "safiya-return"
ASSETS = OUT / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)


def fetch_font():
    dest = ASSETS / "Alexandria.ttf"
    if not (dest.exists() and dest.stat().st_size > 100000):
        url = "https://github.com/google/fonts/raw/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf"
        req = urllib.request.Request(url, headers={"User-Agent": "SafiyaDocu/2.0"})
        dest.write_bytes(urllib.request.urlopen(req, timeout=45).read())
    assert dest.exists() and dest.stat().st_size > 100000
    print(f"[OK] Alexandria.ttf ({dest.stat().st_size:,} B)")


def make_grain():
    rng = np.random.default_rng(20260903)
    noise = rng.normal(128, 16, (256, 256)).clip(0, 255).astype(np.uint8)
    Image.fromarray(noise, mode="L").save(ASSETS / "grain.png", "PNG")


def prepare_map(dest: Path):
    map_src = INBOX / "00_map.jpg"
    if map_src.exists() and map_src.stat().st_size > 15000:
        im = Image.open(map_src).convert("RGB")
        mw, mh = im.size
        cropped = im.crop((0, int(mh * 0.19), mw, int(mh * 0.78)))
        cropped.save(dest, "JPEG", quality=92)
        print(f"[OK] Cropped 00_map.jpg -> {cropped.size}")
        return
    url = (
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export"
        "?bbox=32.518,15.618,32.548,15.646&bboxSR=4326&size=1080,1920&imageSR=4326&format=jpg&f=image"
    )
    req = urllib.request.Request(url, headers={"User-Agent": "SafiyaDocu/2.0"})
    dest.write_bytes(urllib.request.urlopen(req, timeout=30).read())
    print("[OK] Fetched ArcGIS World Imagery for Al-Safiya, Bahri")


def extract_clean_frames() -> list[str]:
    """Extract crisp normalized 1080x1920 JPGs from every real clip & photo in media_inbox/."""
    media = sorted(
        [p for p in INBOX.iterdir() if p.is_file() and p.name != "00_map.jpg" and p.suffix.lower() in {".mp4", ".mov", ".jpg", ".jpeg", ".png"}]
    )
    assert media, "media_inbox/ is empty!"
    print(f"[INFO] Processing {len(media)} files from media_inbox/")

    frames = []
    for idx, mf in enumerate(media[:12], start=1):
        out_jpg = ASSETS / f"shot_{idx:02d}.jpg"
        if mf.suffix.lower() in {".mp4", ".mov"}:
            # Extract middle clear frame scaled cleanly to 1080x1920 vertical
            subprocess.run(
                [
                    "ffmpeg", "-y", "-ss", "0.35", "-i", str(mf),
                    "-frames:v", "1",
                    "-vf", "scale=1280:2276:force_original_aspect_ratio=increase,crop=1280:2276",
                    "-q:v", "2", str(out_jpg),
                ],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            if not out_jpg.exists() or out_jpg.stat().st_size < 10000:
                subprocess.run(
                    [
                        "ffmpeg", "-y", "-i", str(mf),
                        "-frames:v", "1",
                        "-vf", "scale=1280:2276:force_original_aspect_ratio=increase,crop=1280:2276",
                        "-q:v", "2", str(out_jpg),
                    ],
                    check=True,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )
        else:
            im = Image.open(mf).convert("RGB")
            iw, ih = im.size
            target_r = 1080 / 1920
            cur_r = iw / ih
            if cur_r > target_r:
                nw = int(ih * target_r)
                left = (iw - nw) // 2
                im = im.crop((left, 0, left + nw, ih))
            else:
                nh = int(iw / target_r)
                top = (ih - nh) // 2
                im = im.crop((0, top, iw, top + nh))
            im = im.resize((1280, 2276), Image.Resampling.LANCZOS)
            im.save(out_jpg, "JPEG", quality=90)

        assert out_jpg.exists() and out_jpg.stat().st_size > 10000, f"Failed frame: {mf}"
        frames.append(f"assets/{out_jpg.name}")
        print(f"[OK] {out_jpg.name} <- {mf.name} ({out_jpg.stat().st_size:,} B)")

    # Guarantee 9 distinct-ordered slots by cycling only if user had fewer than 9 files
    while len(frames) < 9:
        frames.append(frames[len(frames) % len(media)])
    return frames[:9]


def build_audio():
    sr = 44100
    dur = 32.0
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(20260903)

    breath = 0.72 + 0.28 * np.sin(2 * np.pi * t / 9.0)
    mix = (
        0.18 * np.sin(2 * np.pi * 73.42 * t)
        + 0.10 * np.sin(2 * np.pi * 110.00 * t + 0.4)
        + 0.05 * np.sin(2 * np.pi * 146.83 * t + 0.9)
    ) * breath

    scale = [293.66, 329.63, 349.23, 220.00, 261.63, 293.66, 440.00, 349.23]
    ct, i = 0.5, 0
    while ct < dur - 2.5:
        freq = scale[i % len(scale)]
        idx = int(ct * sr)
        ln = int(3.0 * sr)
        end = min(n, idx + ln)
        lt = np.linspace(0, (end - idx) / sr, end - idx, endpoint=False)
        env = (1.0 - np.exp(-lt * 32.0)) * np.exp(-lt * 1.45)
        mix[idx:end] += 0.15 * (np.sin(2 * np.pi * freq * lt) + 0.35 * np.sin(2 * np.pi * 2 * freq * lt)) * env
        ct += 2.6 + (i % 3) * 0.5
        i += 1

    nz = rng.normal(0, 0.02, n)
    mix += np.convolve(nz, np.ones(200) / 200.0, mode="same")

    fi, fo = int(1.0 * sr), int(2.6 * sr)
    mix[:fi] *= np.linspace(0, 1, fi)
    mix[-fo:] *= np.linspace(1, 0, fo)
    pcm = ((mix / (np.max(np.abs(mix)) + 1e-9)) * 0.86 * 32767).astype(np.int16)

    raw = ASSETS / "audio_raw.wav"
    out = ASSETS / "audio.wav"
    with wave.open(str(raw), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    try:
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(raw), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-ac", "2", str(out)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        raw.unlink(missing_ok=True)
    except Exception:
        raw.replace(out)
    assert out.exists() and out.stat().st_size > 10000
    print(f"[OK] audio.wav ({out.stat().st_size:,} B)")


HTML_TEMPLATE = """<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=1080, height=1920, initial-scale=1.0" />
<style>
  @font-face {
    font-family: 'Alexandria';
    src: url('assets/Alexandria.ttf') format('truetype');
    font-weight: 100 900;
    font-display: block;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1080px; height: 1920px; overflow: hidden;
    background: #0B0D10; font-family: 'Alexandria', sans-serif; color: #F7F4EC;
  }
  .ltr { direction: ltr; unicode-bidi: isolate; display: inline-block; }
  #root { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #0B0D10; }

  .shot {
    position: absolute; inset: 0; overflow: hidden; opacity: 0; background: #0B0D10;
  }
  .shot img {
    width: 100%; height: 100%; object-fit: cover;
    filter: contrast(1.06) saturate(0.92) brightness(0.92);
    transform-origin: center center;
  }
  .scrim {
    position: absolute; inset: 0;
    background: linear-gradient(180deg, rgba(11,13,16,0.52) 0%, rgba(11,13,16,0.06) 36%, rgba(11,13,16,0.18) 62%, rgba(11,13,16,0.88) 100%);
    pointer-events: none; z-index: 12;
  }
  .grain {
    position: absolute; inset: 0; background-image: url('assets/grain.png');
    opacity: 0.12; mix-blend-mode: overlay; pointer-events: none; z-index: 40;
  }

  /* Opening & Closing Titles */
  .title-center {
    position: absolute; inset: 0; z-index: 25;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    text-align: center; padding: 0 76px; opacity: 0; pointer-events: none;
  }
  .t-kicker { font-size: 30px; font-weight: 700; color: #D6B476; letter-spacing: 0.08em; margin-bottom: 18px; }
  .t-main { font-size: 78px; font-weight: 900; line-height: 1.18; color: #F7F4EC; text-shadow: 0 10px 36px rgba(0,0,0,0.8); }
  .t-sub { font-size: 34px; font-weight: 600; color: rgba(247,244,236,0.9); margin-top: 20px; }

  /* Documentary Subtitles (bottom safe zone) */
  .caption {
    position: absolute; left: 72px; right: 72px; bottom: 268px; z-index: 24;
    text-align: center; opacity: 0; pointer-events: none;
  }
  .cap-txt {
    font-size: 42px; font-weight: 700; line-height: 1.48; color: #F7F4EC;
    text-shadow: 0 6px 26px rgba(0,0,0,0.92);
  }
  .cap-bar {
    width: 90px; height: 4px; background: #D6B476; margin: 18px auto 0;
  }
  .top-date {
    position: absolute; top: 162px; right: 72px; z-index: 26;
    font-size: 25px; font-weight: 700; color: rgba(247,244,236,0.86);
    text-shadow: 0 4px 16px rgba(0,0,0,0.8);
  }
  .end-backdrop {
    position: absolute; inset: 0; background: #0B0D10; opacity: 0; z-index: 22;
  }
</style>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.7/gsap.min.js"></script>
</head>
<body>
<div id="root" data-composition-id="safiyafilm" data-width="1080" data-height="1920" data-fps="30" data-duration="32">
  <audio id="master-audio" src="assets/audio.wav" data-start="0" data-duration="32"></audio>

  <!-- Shot 0: Map -->
  <div class="shot" id="sh0"><img id="im0" src="assets/map_clean.jpg" alt="" /></div>
  <!-- Shots 1..9: Real neighborhood footage frames -->
  __SHOT_DIVS__

  <div class="scrim"></div>
  <div class="top-date">حي الصافية · بحري · <span class="ltr">03.09.2026</span></div>

  <!-- Opening Title (0 -> 4.8s) -->
  <div class="title-center" id="openTitle">
    <div class="t-kicker">الخرطوم بحري · سبتمبر <span class="ltr">2026</span></div>
    <div class="t-main">العودة إلى<br/>حي الصافية</div>
  </div>

  <!-- Act Subtitles -->
  <div class="caption" id="cap1">
    <div class="cap-txt">بعد غياب طويل… عدنا لنرى الشارع الذي عرف خطواتنا.</div>
    <div class="cap-bar"></div>
  </div>
  <div class="caption" id="cap2">
    <div class="cap-txt">صمتٌ في الطرقات وغبارٌ يغطي التفاصيل…<br/>لكن الجدران ما زالت واقفة.</div>
    <div class="cap-bar"></div>
  </div>
  <div class="caption" id="cap3">
    <div class="cap-txt">الشجر ما زال أخضر…<br/>والظل ما زال ينتظر أصحابه.</div>
    <div class="cap-bar"></div>
  </div>

  <!-- Ending Card -->
  <div class="end-backdrop" id="endBg"></div>
  <div class="title-center" id="endTitle">
    <div class="t-main" style="font-size:66px;">الأمكنة تتذكّر أهلها…<br/><span style="color:#D6B476;">والحياة تعود.</span></div>
    <div class="t-sub">حي الصافية · بحري · <span class="ltr">03.09.2026</span></div>
  </div>

  <div class="grain"></div>
</div>

<script>
window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });

// 0. Map Opener (0 -> 5.0s) — dramatic slow dive into Al-Safiya
tl.set("#sh0", { opacity: 1 }, 0);
tl.fromTo("#im0", { scale: 1.0, filter: "brightness(0.62) blur(0px)" }, { scale: 1.24, filter: "brightness(0.50) blur(0px)", duration: 5.2, ease: "sine.inOut" }, 0);
tl.fromTo("#openTitle", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }, 0.45);
tl.to("#openTitle", { opacity: 0, y: -20, duration: 0.7, ease: "power2.inOut" }, 4.2);

// Shots 1..9: Varied camera choreography (zoom in / lateral pan / zoom out / gentle focus pull)
const moves = [
  { t: 4.8,  d: 2.8, from: { scale: 1.04, x: 0, y: 0, filter: "blur(5px) brightness(0.92)" }, to: { scale: 1.14, x: -18, y: -14, filter: "blur(0px) brightness(0.95)" } },
  { t: 7.2,  d: 2.7, from: { scale: 1.12, x: 24, y: 0 }, to: { scale: 1.04, x: -24, y: -10 } },
  { t: 9.5,  d: 2.8, from: { scale: 1.03, x: -14, y: 18 }, to: { scale: 1.12, x: 10, y: -18 } },
  { t: 11.9, d: 2.8, from: { scale: 1.14, x: 0, y: -16, filter: "blur(4px) brightness(0.9)" }, to: { scale: 1.04, x: 18, y: 12, filter: "blur(0px) brightness(0.95)" } },
  { t: 14.3, d: 2.7, from: { scale: 1.04, x: 22, y: 0 }, to: { scale: 1.13, x: -16, y: -12 } },
  { t: 16.6, d: 2.8, from: { scale: 1.10, x: -20, y: 14 }, to: { scale: 1.02, x: 16, y: -10 } },
  { t: 19.0, d: 2.8, from: { scale: 1.03, x: 0, y: 12, filter: "blur(4px) brightness(0.92)" }, to: { scale: 1.12, x: -14, y: -16, filter: "blur(0px) brightness(0.96)" } },
  { t: 21.4, d: 2.7, from: { scale: 1.13, x: -24, y: 0 }, to: { scale: 1.05, x: 20, y: -8 } },
  { t: 23.7, d: 3.4, from: { scale: 1.04, x: 0, y: 0 }, to: { scale: 1.14, x: 0, y: -20 } },
];

moves.forEach((m, idx) => {
  const sh = "#sh" + (idx + 1);
  const im = "#im" + (idx + 1);
  tl.fromTo(sh, { opacity: 0 }, { opacity: 1, duration: 0.55, ease: "power2.inOut" }, m.t);
  tl.fromTo(im, m.from, { ...m.to, duration: m.d + 0.4, ease: "sine.inOut" }, m.t);
  if (idx > 0) {
    tl.set("#sh" + idx, { opacity: 0 }, m.t + 0.6);
  } else {
    tl.set("#sh0", { opacity: 0 }, m.t + 0.6);
  }
});

// Emotional Subtitle Cues
tl.fromTo("#cap1", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, 5.4);
tl.to("#cap1", { opacity: 0, duration: 0.6, ease: "power2.inOut" }, 11.1);

tl.fromTo("#cap2", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, 12.2);
tl.to("#cap2", { opacity: 0, duration: 0.6, ease: "power2.inOut" }, 18.2);

tl.fromTo("#cap3", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, 19.3);
tl.to("#cap3", { opacity: 0, duration: 0.6, ease: "power2.inOut" }, 25.3);

// Ending Card (26.2 -> 32s)
tl.to("#endBg", { opacity: 0.94, duration: 1.1, ease: "power2.inOut" }, 26.2);
tl.fromTo("#endTitle", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.0, ease: "power3.out" }, 27.0);

window.__timelines.safiyafilm = tl;
</script>
</body>
</html>
"""


def verify_assets(frames: list[str]):
    req = [ASSETS / "Alexandria.ttf", ASSETS / "grain.png", ASSETS / "audio.wav", ASSETS / "map_clean.jpg"]
    req += [OUT / f for f in frames]
    for f in req:
        assert f.exists() and f.stat().st_size > 2000, f"MISSING OR EMPTY: {f}"
    print(f"[VERIFIED] All {len(req)} assets exist and are valid.")


def main():
    fetch_font()
    make_grain()
    prepare_map(ASSETS / "map_clean.jpg")
    frames = extract_clean_frames()
    build_audio()
    verify_assets(frames)

    shot_divs = "\n  ".join(
        f'<div class="shot" id="sh{i}"><img id="im{i}" src="{src}" alt="" /></div>'
        for i, src in enumerate(frames, start=1)
    )
    (OUT / "index.html").write_text(HTML_TEMPLATE.replace("__SHOT_DIVS__", shot_divs), encoding="utf-8")
    assert (OUT / "index.html").stat().st_size > 3000
    print("[OK] Wrote verified experiments/safiya-return/index.html")


if __name__ == "__main__":
    main()
