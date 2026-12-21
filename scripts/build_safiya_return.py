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


def http_get(url: str, timeout: int = 45) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "SafiyaJournal/3.0"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def fetch_fonts():
    amiri = ASSETS / "Amiri-Bold.ttf"
    if not (amiri.exists() and amiri.stat().st_size > 100000):
        amiri.write_bytes(http_get("https://github.com/google/fonts/raw/main/ofl/amiri/Amiri-Bold.ttf"))
    plex = ASSETS / "IBMPlexSansArabic-Medium.ttf"
    if not (plex.exists() and plex.stat().st_size > 80000):
        plex.write_bytes(http_get("https://github.com/google/fonts/raw/main/ofl/ibmplexsansarabic/IBMPlexSansArabic-Medium.ttf"))
    print(f"[OK] Fonts: Amiri ({amiri.stat().st_size:,} B), IBM Plex ({plex.stat().st_size:,} B)")


def make_grain():
    rng = np.random.default_rng(1968)
    noise = rng.normal(128, 13, (256, 256)).clip(0, 255).astype(np.uint8)
    Image.fromarray(noise, mode="L").save(ASSETS / "grain.png", "PNG")


def prepare_map(dest: Path):
    map_src = INBOX / "00_map.jpg"
    if map_src.exists() and map_src.stat().st_size > 15000:
        im = Image.open(map_src).convert("RGB")
        mw, mh = im.size
        im.crop((0, int(mh * 0.19), mw, int(mh * 0.78))).save(dest, "JPEG", quality=92)
        print(f"[OK] Cropped 00_map.jpg")
        return
    url = (
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export"
        "?bbox=32.518,15.618,32.548,15.646&bboxSR=4326&size=1080,1080&imageSR=4326&format=jpg&f=image"
    )
    dest.write_bytes(http_get(url, timeout=30))
    print("[OK] Fetched ArcGIS World Imagery")


def extract_clean_frames() -> list[str]:
    media = sorted(
        [p for p in INBOX.iterdir() if p.is_file() and p.name != "00_map.jpg" and p.suffix.lower() in {".mp4", ".mov", ".jpg", ".jpeg", ".png"}]
    )
    assert media, "media_inbox/ is empty!"
    frames = []
    for idx, mf in enumerate(media[:8], start=1):
        out_jpg = ASSETS / f"plate_{idx:02d}.jpg"
        if mf.suffix.lower() in {".mp4", ".mov"}:
            subprocess.run(
                [
                    "ffmpeg", "-y", "-ss", "0.3", "-i", str(mf),
                    "-frames:v", "1",
                    "-vf", "scale=1080:1350:force_original_aspect_ratio=increase,crop=1080:1350",
                    "-q:v", "2", str(out_jpg),
                ],
                check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )
            if not out_jpg.exists() or out_jpg.stat().st_size < 10000:
                subprocess.run(
                    [
                        "ffmpeg", "-y", "-i", str(mf),
                        "-frames:v", "1",
                        "-vf", "scale=1080:1350:force_original_aspect_ratio=increase,crop=1080:1350",
                        "-q:v", "2", str(out_jpg),
                    ],
                    check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                )
        else:
            im = Image.open(mf).convert("RGB")
            iw, ih = im.size
            tr = 1080 / 1350
            if iw / ih > tr:
                nw = int(ih * tr)
                im = im.crop(((iw - nw) // 2, 0, (iw + nw) // 2, ih))
            else:
                nh = int(iw / tr)
                im = im.crop((0, (ih - nh) // 2, iw, (ih + nh) // 2))
            im.resize((1080, 1350), Image.Resampling.LANCZOS).save(out_jpg, "JPEG", quality=92)
        assert out_jpg.exists() and out_jpg.stat().st_size > 10000
        frames.append(f"assets/{out_jpg.name}")
    while len(frames) < 4:
        frames.append(frames[len(frames) % len(media)])
    return frames[:4]


def build_audio():
    """Acoustic, warm, tape-like documentary ambience (soft nylon/wood pluck + gentle wind)."""
    sr = 44100
    dur = 30.0
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(903)

    # Subtle warm room tone
    mix = 0.06 * np.sin(2 * np.pi * 82.41 * t) * (0.8 + 0.2 * np.sin(2 * np.pi * t / 7.5))
    # Gentle sunlit breeze
    mix += np.convolve(rng.normal(0, 0.016, n), np.ones(260) / 260.0, mode="same")

    # Warm sparse acoustic plucks (Emaj/G natural reflective mood)
    notes = [164.81, 196.00, 246.94, 293.66, 220.00, 196.00, 164.81, 246.94]
    ct, k = 0.6, 0
    while ct < dur - 2.2:
        f0 = notes[k % len(notes)]
        idx = int(ct * sr)
        ln = int(2.6 * sr)
        end = min(n, idx + ln)
        lt = np.linspace(0, (end - idx) / sr, end - idx, endpoint=False)
        env = (1.0 - np.exp(-lt * 48.0)) * np.exp(-lt * 1.9)
        mix[idx:end] += 0.14 * (np.sin(2 * np.pi * f0 * lt) + 0.45 * np.sin(2 * np.pi * 2 * f0 * lt) + 0.15 * np.sin(2 * np.pi * 3 * f0 * lt)) * env
        ct += 3.1 + (k % 2) * 0.6
        k += 1

    fi, fo = int(0.9 * sr), int(2.4 * sr)
    mix[:fi] *= np.linspace(0, 1, fi)
    mix[-fo:] *= np.linspace(1, 0, fo)
    pcm = ((mix / (np.max(np.abs(mix)) + 1e-9)) * 0.84 * 32767).astype(np.int16)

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
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        raw.unlink(missing_ok=True)
    except Exception:
        raw.replace(out)
    assert out.exists() and out.stat().st_size > 10000


HTML_TEMPLATE = """<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=1080, height=1920, initial-scale=1.0" />
<style>
  @font-face {
    font-family: 'Amiri';
    src: url('assets/Amiri-Bold.ttf') format('truetype');
    font-weight: 700;
    font-display: block;
  }
  @font-face {
    font-family: 'IBMPlex';
    src: url('assets/IBMPlexSansArabic-Medium.ttf') format('truetype');
    font-weight: 500;
    font-display: block;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1080px; height: 1920px; overflow: hidden;
    background: #ECE7DC; color: #191815;
    font-family: 'IBMPlex', sans-serif;
  }
  .ltr { direction: ltr; unicode-bidi: isolate; display: inline-block; }
  #root { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #ECE7DC; }

  .grain {
    position: absolute; inset: 0; background-image: url('assets/grain.png');
    opacity: 0.14; mix-blend-mode: multiply; pointer-events: none; z-index: 60;
  }

  .plate {
    position: absolute; inset: 0; opacity: 0; background: #ECE7DC;
    padding: 162px 72px 232px 72px;
    display: flex; flex-direction: column; justify-content: space-between;
  }

  .meta-top {
    display: flex; justify-content: space-between; align-items: center;
    font-size: 22px; color: #5C564C; letter-spacing: 0.06em;
    border-bottom: 1.5px solid #191815; padding-bottom: 14px;
  }

  .photo-mat {
    width: 100%; height: 1020px;
    background: #FFFFFF; padding: 18px;
    border: 1px solid rgba(25,24,21,0.18);
    box-shadow: 0 22px 48px rgba(25,24,21,0.12);
    overflow: hidden; margin: 22px 0;
  }
  .photo-inner { width: 100%; height: 100%; overflow: hidden; }
  .photo-inner img {
    width: 100%; height: 100%; object-fit: cover;
    filter: contrast(1.04) saturate(0.86) sepia(0.08);
    transform-origin: center center;
  }

  .caption-block { text-align: right; }
  .cap-idx {
    font-size: 21px; color: #8B3A2B; font-weight: 500;
    letter-spacing: 0.12em; margin-bottom: 12px;
  }
  .cap-lit {
    font-family: 'Amiri', serif;
    font-size: 48px; line-height: 1.48; color: #191815;
  }

  /* Cover & Closing typography */
  .cover-title {
    font-family: 'Amiri', serif;
    font-size: 86px; line-height: 1.24; color: #191815;
    margin-bottom: 14px;
  }
  .cover-sub {
    font-size: 28px; color: #5C564C; line-height: 1.5;
  }
  .end-plate {
    position: absolute; inset: 0; opacity: 0; background: #191815; color: #ECE7DC;
    padding: 162px 84px 232px 84px;
    display: flex; flex-direction: column; justify-content: space-between;
    text-align: center;
  }
  .end-quote {
    font-family: 'Amiri', serif;
    font-size: 62px; line-height: 1.55; color: #ECE7DC;
  }
  .end-rule { width: 110px; height: 2px; background: #C29B61; margin: 34px auto; }
  .end-loc { font-size: 28px; color: #C29B61; letter-spacing: 0.08em; }
</style>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.7/gsap.min.js"></script>
</head>
<body>
<div id="root" data-composition-id="safiyajournal" data-width="1080" data-height="1920" data-fps="30" data-duration="30">
  <audio id="master-audio" src="assets/audio.wav" data-start="0" data-duration="30"></audio>

  <!-- Plate 0: Cover & Satellite Map (0 -> 5s) -->
  <section class="plate" id="p0">
    <div class="meta-top">
      <span>مذكرة ميدانية · الخرطوم بحري</span>
      <span class="ltr">03 SEP 2026</span>
    </div>
    <div style="text-align:right;margin-top:16px;">
      <div class="cover-title">الصافية:<br/>ما تبقّى من الصباح</div>
      <div class="cover-sub">صور ومقاطع حقيقية من شوارع الحي بعد العودة.</div>
    </div>
    <div class="photo-mat" style="height:780px;">
      <div class="photo-inner"><img id="im0" src="assets/map_clean.jpg" alt="" /></div>
    </div>
    <div class="meta-top" style="border-bottom:none;border-top:1.5px solid #191815;padding-top:14px;padding-bottom:0;">
      <span>الموقع: حي الصافية</span>
      <span class="ltr">BAHRI, SUDAN</span>
    </div>
  </section>

  <!-- Plate 1 (5 -> 10s) -->
  <section class="plate" id="p1">
    <div class="meta-top"><span>أرشيف العودة</span><span class="ltr">PLATE I · 03.09.2026</span></div>
    <div class="photo-mat"><div class="photo-inner"><img id="im1" src="__F1__" alt="" /></div></div>
    <div class="caption-block">
      <div class="cap-idx ltr">SAFIYA · 01</div>
      <div class="cap-lit">الشارع نفسه لم يتغيّر اتجاهه… تغيّر فقط صوت الخطوات فوقه.</div>
    </div>
  </section>

  <!-- Plate 2 (10 -> 15s) -->
  <section class="plate" id="p2">
    <div class="meta-top"><span>أرشيف العودة</span><span class="ltr">PLATE II · 03.09.2026</span></div>
    <div class="photo-mat"><div class="photo-inner"><img id="im2" src="__F2__" alt="" /></div></div>
    <div class="caption-block">
      <div class="cap-idx ltr">SAFIYA · 02</div>
      <div class="cap-lit">كل جدار يحفظ ارتفاع الشمس في العصر، وأثر الجيران الذين مرّوا من هنا.</div>
    </div>
  </section>

  <!-- Plate 3 (15 -> 20s) -->
  <section class="plate" id="p3">
    <div class="meta-top"><span>أرشيف العودة</span><span class="ltr">PLATE III · 03.09.2026</span></div>
    <div class="photo-mat"><div class="photo-inner"><img id="im3" src="__F3__" alt="" /></div></div>
    <div class="caption-block">
      <div class="cap-idx ltr">SAFIYA · 03</div>
      <div class="cap-lit">ليس في المشهد زينة… فقط حقيقة المكان كما وجدناه يوم الثالث من سبتمبر.</div>
    </div>
  </section>

  <!-- Plate 4 (20 -> 25s) -->
  <section class="plate" id="p4">
    <div class="meta-top"><span>أرشيف العودة</span><span class="ltr">PLATE IV · 03.09.2026</span></div>
    <div class="photo-mat"><div class="photo-inner"><img id="im4" src="__F4__" alt="" /></div></div>
    <div class="caption-block">
      <div class="cap-idx ltr">SAFIYA · 04</div>
      <div class="cap-lit">وحدها الأشجار لم تغادر الحي؛ بقيت تحفظ الظلّ حتى نعود.</div>
    </div>
  </section>

  <!-- Closing Exhibition Card (25 -> 30s) -->
  <section class="end-plate" id="p5">
    <div class="meta-top" style="border-color:rgba(236,231,220,0.3);color:#C29B61;">
      <span>توثيق شخصي</span><span class="ltr">2026</span>
    </div>
    <div>
      <div class="end-quote">نوثّق اليوم،<br/>لأن الذاكرة تحتاج<br/>إلى صورة صادقة.</div>
      <div class="end-rule"></div>
      <div class="end-loc">حي الصافية · الخرطوم بحري</div>
    </div>
    <div class="meta-top" style="border-bottom:none;border-top:1px solid rgba(236,231,220,0.3);padding-top:14px;padding-bottom:0;color:rgba(236,231,220,0.7);">
      <span>الأرشيف الميداني</span><span class="ltr">03 SEP 2026</span>
    </div>
  </section>

  <div class="grain"></div>
</div>

<script>
window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });

// Plate 0: 0 -> 5s
tl.set("#p0", { opacity: 1 }, 0);
tl.fromTo("#im0", { scale: 1.0 }, { scale: 1.16, duration: 5.2, ease: "sine.inOut" }, 0);
tl.fromTo("#p0 .cover-title, #p0 .cover-sub", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.75, stagger: 0.14, ease: "power3.out" }, 0.25);

// Plates 1..4: Smooth opaque horizontal album slide wipes + subtle zoom inside matte frame
const seq = [
  { id: "#p1", prev: "#p0", img: "#im1", t: 4.95, from: { scale: 1.02, x: -10 }, to: { scale: 1.10, x: 10 } },
  { id: "#p2", prev: "#p1", img: "#im2", t: 9.95, from: { scale: 1.10, y: 12 },  to: { scale: 1.02, y: -12 } },
  { id: "#p3", prev: "#p2", img: "#im3", t: 14.95, from: { scale: 1.02, x: 12 }, to: { scale: 1.09, x: -10 } },
  { id: "#p4", prev: "#p3", img: "#im4", t: 19.95, from: { scale: 1.09, y: -10 }, to: { scale: 1.01, y: 10 } },
];

seq.forEach((s) => {
  tl.set(s.id, { opacity: 1 }, s.t);
  tl.fromTo(s.id, { x: 1080 }, { x: 0, duration: 0.55, ease: "expo.inOut" }, s.t);
  tl.set(s.prev, { opacity: 0 }, s.t + 0.58);
  tl.fromTo(s.img, s.from, { ...s.to, duration: 5.2, ease: "sine.inOut" }, s.t);
  tl.fromTo(s.id + " .cap-lit", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, s.t + 0.48);
});

// Closing plate (25 -> 30s)
tl.set("#p5", { opacity: 1 }, 24.95);
tl.fromTo("#p5", { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 0.6, ease: "expo.inOut" }, 24.95);
tl.set("#p4", { opacity: 0 }, 25.58);
tl.fromTo("#p5 .end-quote", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.85, ease: "power3.out" }, 25.45);
tl.fromTo("#p5 .end-rule, #p5 .end-loc", { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: 0.15, ease: "power2.out" }, 26.1);

window.__timelines.safiyajournal = tl;
</script>
</body>
</html>
"""


def verify(frames: list[str]):
    req = [ASSETS / "Amiri-Bold.ttf", ASSETS / "IBMPlexSansArabic-Medium.ttf", ASSETS / "grain.png", ASSETS / "audio.wav", ASSETS / "map_clean.jpg"]
    req += [OUT / f for f in frames]
    for f in req:
        assert f.exists() and f.stat().st_size > 2000, f"MISSING: {f}"
    print(f"[VERIFIED] All {len(req)} assets ready.")


def main():
    fetch_fonts()
    make_grain()
    prepare_map(ASSETS / "map_clean.jpg")
    frames = extract_clean_frames()
    build_audio()
    verify(frames)
    page = (
        HTML_TEMPLATE
        .replace("__F1__", frames[0])
        .replace("__F2__", frames[1])
        .replace("__F3__", frames[2])
        .replace("__F4__", frames[3])
    )
    (OUT / "index.html").write_text(page, encoding="utf-8")
    assert (OUT / "index.html").stat().st_size > 3000
    print("[OK] Wrote Magnum-style journal HTML with Amiri + IBM Plex Sans Arabic")


if __name__ == "__main__":
    main()
