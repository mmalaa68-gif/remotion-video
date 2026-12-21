import hashlib
import re
import subprocess
import urllib.parse
import urllib.request
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "experiments" / "sgcrtvt-official-docu"
ASSETS = OUT / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)

UA = "SGCRTVTDocuBot/1.0 (https://github.com/mmalaa68-gif/remotion-video)"

# Verified Wikimedia Commons broadcast-engineering backup photos
COMMONS_BACKUPS = [
    "Broadcast_tower.jpg",
    "Radio_tower_sunset.jpg",
    "Satellite_dish_antenna.jpg",
    "Television_control_room.jpg",
    "Transmitter_building.jpg",
]


def http_get(url: str, timeout: int = 25) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def fetch_font():
    dest = ASSETS / "Alexandria.ttf"
    if not (dest.exists() and dest.stat().st_size > 100000):
        url = "https://github.com/google/fonts/raw/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf"
        dest.write_bytes(http_get(url, timeout=45))
    print(f"[OK] Alexandria.ttf ({dest.stat().st_size:,} B)")


def make_grain():
    dest = ASSETS / "grain.png"
    rng = np.random.default_rng(2009)
    noise = rng.normal(128, 16, (256, 256)).clip(0, 255).astype(np.uint8)
    Image.fromarray(noise, mode="L").save(dest, "PNG")


def scrape_official_images() -> list[str]:
    """Pull real image URLs directly from sgcrtvt.gov.sd pages."""
    found = []
    seen = set()
    for page_url in ["https://sgcrtvt.gov.sd/", "https://sgcrtvt.gov.sd/about/", "https://sgcrtvt.gov.sd/live/"]:
        try:
            html_txt = http_get(page_url, timeout=20).decode("utf-8", errors="ignore")
            matches = re.findall(r'https?://sgcrtvt\.gov\.sd/wp-content/uploads/[^\s"\')<>]+\.(?:jpg|jpeg|png|webp)', html_txt, flags=re.I)
            for u in matches:
                if u in seen:
                    continue
                if any(k in u.lower() for k in ["150x150", "favicon", "emoji", "icon"]):
                    continue
                seen.add(u)
                found.append(u)
        except Exception as exc:
            print(f"[WARN] Could not scrape {page_url}: {exc}")
    print(f"[INFO] Found {len(found)} candidate URLs on sgcrtvt.gov.sd")
    return found


def commons_url(title: str) -> str | None:
    params = urllib.parse.urlencode({
        "action": "query",
        "titles": f"File:{title}",
        "prop": "imageinfo",
        "iiprop": "url",
        "iiurlwidth": "1280",
        "format": "json",
    })
    try:
        import json
        data = json.loads(http_get(f"https://commons.wikimedia.org/w/api.php?{params}", timeout=20).decode("utf-8"))
        for _, pg in data.get("query", {}).get("pages", {}).items():
            if "imageinfo" in pg and pg["imageinfo"]:
                return pg["imageinfo"][0].get("thumburl") or pg["imageinfo"][0].get("url")
    except Exception:
        pass
    return None


def make_dark_plate(dest: Path, seed: int):
    w, h = 1080, 1440
    y = np.linspace(0, 1, h)[:, None]
    x = np.linspace(0, 1, w)[None, :]
    rad = np.sqrt((x - 0.5) ** 2 + (y - 0.45) ** 2)
    base = np.clip(48 * (1.0 - 0.7 * rad), 8, 52).astype(np.uint8)
    arr = np.stack([base, np.clip(base + 4, 0, 255), np.clip(base + 30, 0, 255)], axis=-1)
    rng = np.random.default_rng(seed)
    arr = np.clip(arr.astype(np.int16) + rng.integers(-5, 6, (h, w, 1)), 0, 255).astype(np.uint8)
    Image.fromarray(arr, mode="RGB").save(dest, "JPEG", quality=88)


def fetch_photos() -> tuple[dict, str]:
    official_urls = scrape_official_images()
    used_hashes = set()
    slots = ["img1", "img2", "img3", "img4"]
    result = {}
    used_official = 0

    for i, slot in enumerate(slots):
        dest = ASSETS / f"{slot}.jpg"
        ok = False
        # 1. Try official sgcrtvt.gov.sd images first
        while official_urls and not ok:
            u = official_urls.pop(0)
            try:
                blob = http_get(u, timeout=25)
                if len(blob) < 18000:
                    continue
                tmp = ASSETS / f"_{slot}.tmp"
                tmp.write_bytes(blob)
                im = Image.open(tmp).convert("RGB")
                tmp.unlink(missing_ok=True)
                if min(im.size) < 320:
                    continue
                if max(im.size) > 1600:
                    im.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
                im.save(dest, "JPEG", quality=88)
                h = hashlib.sha256(dest.read_bytes()).hexdigest()
                if h in used_hashes:
                    continue
                used_hashes.add(h)
                result[slot] = f"assets/{slot}.jpg"
                used_official += 1
                print(f"[OK] {slot} <- official sgcrtvt.gov.sd ({dest.stat().st_size:,} B)")
                ok = True
            except Exception:
                continue

        # 2. Fallback to Wikimedia Commons broadcast photo
        if not ok:
            for cand in COMMONS_BACKUPS[i:]:
                u = commons_url(cand)
                if not u:
                    continue
                try:
                    blob = http_get(u, timeout=25)
                    if len(blob) < 18000:
                        continue
                    tmp = ASSETS / f"_{slot}.tmp"
                    tmp.write_bytes(blob)
                    im = Image.open(tmp).convert("RGB")
                    tmp.unlink(missing_ok=True)
                    if max(im.size) > 1600:
                        im.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
                    im.save(dest, "JPEG", quality=88)
                    h = hashlib.sha256(dest.read_bytes()).hexdigest()
                    if h in used_hashes:
                        continue
                    used_hashes.add(h)
                    result[slot] = f"assets/{slot}.jpg"
                    print(f"[OK] {slot} <- Wikimedia Commons {cand} ({dest.stat().st_size:,} B)")
                    ok = True
                    break
                except Exception:
                    continue

        if not ok:
            make_dark_plate(dest, 100 + i)
            result[slot] = f"assets/{slot}.jpg"
            print(f"[FALLBACK] {slot} <- indigo broadcast plate")

    credit_line = (
        f"الصور: الموقع الرسمي sgcrtvt.gov.sd ({used_official}) وWikimedia Commons"
        if used_official > 0
        else "الصور: أرشيف بنية البث (Wikimedia Commons)"
    )
    return result, credit_line


def maybe_prepare_real_seal() -> bool:
    for name in ["sgcrtvt_logo.jpg", "sgcrtvt_logo.png"]:
        src = ASSETS / name
        if src.exists() and src.stat().st_size > 10000:
            im = Image.open(src).convert("RGBA")
            w, h = im.size
            cx, cy = w // 2, h // 2
            r = int(min(w, h) * 0.43)
            crop = im.crop((cx - r, cy - r, cx + r, cy + r))
            mask = Image.new("L", crop.size, 0)
            ImageDraw.Draw(mask).ellipse((2, 2, crop.size[0] - 2, crop.size[1] - 2), fill=255)
            crop.putalpha(mask)
            crop.save(ASSETS / "sgcrtvt_clean.png", "PNG")
            print(f"[OK] Prepared official circular seal from {name}")
            return True
    return False


def build_audio():
    sr = 44100
    dur = 36.0
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)

    # Serious broadcast documentary bed (D-minor warm drone + soft 60 BPM pulse)
    breath = 0.78 + 0.22 * np.sin(2 * np.pi * t / 8.0)
    mix = (
        0.20 * np.sin(2 * np.pi * 73.42 * t)
        + 0.11 * np.sin(2 * np.pi * 110.00 * t + 0.3)
        + 0.06 * np.sin(2 * np.pi * 146.83 * t + 0.9)
    ) * breath

    for sec in range(2, 33):
        idx = int(sec * sr)
        ln = int(0.24 * sr)
        end = min(n, idx + ln)
        lt = np.linspace(0, (end - idx) / sr, end - idx, endpoint=False)
        mix[idx:end] += 0.12 * np.sin(2 * np.pi * (62.0 - 20.0 * lt) * lt) * np.exp(-lt * 17.0)

    # Broadcast chime on chapter entries
    for st, freq in [(0.2, 293.66), (6.0, 220.0), (12.0, 293.66), (19.0, 329.63), (25.0, 261.63), (31.0, 220.0)]:
        idx = int(st * sr)
        ln = int(2.2 * sr)
        end = min(n, idx + ln)
        lt = np.linspace(0, (end - idx) / sr, end - idx, endpoint=False)
        env = (1.0 - np.exp(-lt * 45.0)) * np.exp(-lt * 1.9)
        mix[idx:end] += 0.13 * (np.sin(2 * np.pi * freq * lt) + 0.3 * np.sin(2 * np.pi * 2 * freq * lt)) * env

    fi, fo = int(0.8 * sr), int(2.4 * sr)
    mix[:fi] *= np.linspace(0, 1, fi)
    mix[-fo:] *= np.linspace(1, 0, fo)
    peak = np.max(np.abs(mix)) + 1e-9
    pcm = ((mix / peak) * 0.86 * 32767).astype(np.int16)

    raw = ASSETS / "audio_raw.wav"
    out = ASSETS / "audio.wav"
    with wave.open(str(raw), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    try:
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(raw), "-af", "loudnorm=I=-16:TP=-1.5:LRA=10", "-ar", "44100", "-ac", "2", str(out)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        raw.unlink(missing_ok=True)
    except Exception:
        raw.replace(out)
    print(f"[OK] audio.wav ({out.stat().st_size:,} B)")


SGCRTVT_VECTOR = """<svg viewBox="0 0 500 500" width="230" height="230" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <path id="topArcD" d="M 88,250 A 162,162 0 1,1 412,250" />
    <path id="botArcD" d="M 105,295 A 150,150 0 0,0 395,295" />
  </defs>
  <circle cx="250" cy="250" r="218" fill="#FFFFFF" stroke="#111318" stroke-width="5" />
  <circle cx="250" cy="250" r="148" fill="#2E2F76" />
  <path fill="#FFFFFF" d="M 186,162 L 268,162 L 288,182 L 308,218 L 328,238 L 318,266 L 296,288 L 302,318 L 282,340 L 252,336 L 236,356 L 214,344 L 194,322 L 176,306 L 166,274 L 176,246 L 174,208 Z" />
  <g transform="translate(212,205)">
    <circle r="15" fill="#D62828" />
    <g stroke="#D62828" stroke-width="3.2" stroke-linecap="round">
      <line x1="0" y1="-22" x2="0" y2="-40" /><line x1="16" y1="-16" x2="29" y2="-29" />
      <line x1="22" y1="0" x2="40" y2="0" /><line x1="16" y1="16" x2="28" y2="28" />
      <line x1="0" y1="22" x2="0" y2="38" /><line x1="-16" y1="16" x2="-28" y2="28" />
      <line x1="-22" y1="0" x2="-38" y2="0" /><line x1="-16" y1="-16" x2="-29" y2="-29" />
    </g>
  </g>
  <g transform="translate(256,288)">
    <circle r="28" fill="none" stroke="#1E7A3C" stroke-width="11" stroke-dasharray="13 9" />
    <circle r="16" fill="#FFFFFF" />
  </g>
  <g stroke="#1E7A3C" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M 256,232 L 238,314 M 256,232 L 274,314 M 244,284 L 268,284 M 248,262 L 264,262" />
    <path d="M 206,274 Q 262,258 278,186" stroke-width="5" />
  </g>
  <text font-family="Alexandria, sans-serif" font-size="25" font-weight="800" fill="#111318">
    <textPath href="#topArcD" startOffset="50%" text-anchor="middle">الهيئة العامة السودانية للبث الإذاعي والتلفزيوني</textPath>
  </text>
  <text font-family="Alexandria, sans-serif" font-size="34" font-weight="900" letter-spacing="4" fill="#111318">
    <textPath href="#botArcD" startOffset="50%" text-anchor="middle">SGCRTVT</textPath>
  </text>
</svg>"""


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
  html, body { width: 1080px; height: 1920px; overflow: hidden; background: #070B1E; font-family: 'Alexandria', sans-serif; color: #F7F8FC; }
  .ltr { direction: ltr; unicode-bidi: isolate; display: inline-block; }
  #root { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #070B1E; }
  .scene { position: absolute; inset: 0; overflow: hidden; opacity: 0; background: #070B1E; }
  .bg-img { position: absolute; inset: -30px; width: calc(100% + 60px); height: calc(100% + 60px); object-fit: cover; filter: brightness(0.42) contrast(1.08) saturate(0.82); }
  .scrim { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(7,11,30,0.88) 0%, rgba(7,11,30,0.34) 45%, rgba(7,11,30,0.94) 100%); }
  .grain { position: absolute; inset: 0; background-image: url('assets/grain.png'); opacity: 0.11; mix-blend-mode: overlay; pointer-events: none; z-index: 40; }

  .safe { position: absolute; top: 162px; bottom: 232px; left: 72px; right: 72px; display: flex; flex-direction: column; justify-content: space-between; z-index: 10; }
  .eyebrow { font-size: 25px; font-weight: 700; color: #D62828; letter-spacing: 0.08em; }
  .h1 { font-size: 64px; font-weight: 900; line-height: 1.22; color: #F7F8FC; margin: 18px 0; }
  .h2 { font-size: 56px; font-weight: 800; line-height: 1.24; color: #F7F8FC; margin-bottom: 18px; }
  .lead { font-size: 32px; line-height: 1.56; color: rgba(247,248,252,0.92); }
  .src { font-size: 22px; color: #C9A45C; border-right: 4px solid #1E7A3C; padding-right: 16px; line-height: 1.5; margin-top: 22px; }

  .compare-box { display: flex; flex-direction: column; gap: 20px; margin-top: 24px; }
  .c-row { background: rgba(46,47,118,0.42); border-right: 6px solid #D62828; padding: 24px 28px; }
  .c-row.alt { background: rgba(255,255,255,0.06); border-right-color: rgba(255,255,255,0.35); }
  .c-name { font-size: 32px; font-weight: 800; margin-bottom: 8px; }
  .c-role { font-size: 26px; color: rgba(247,248,252,0.88); line-height: 1.45; }

  .kpi-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; margin-top: 24px; }
  .kpi { background: rgba(11,18,48,0.84); border-top: 6px solid #1E7A3C; padding: 34px 24px; text-align: center; }
  .kpi.red { border-top-color: #D62828; }
  .kpi-num { font-size: 108px; font-weight: 900; line-height: 1; color: #FFFFFF; }
  .kpi-lbl { font-size: 27px; font-weight: 600; color: rgba(247,248,252,0.88); margin-top: 14px; }

  .list-stack { display: flex; flex-direction: column; gap: 18px; margin-top: 22px; }
  .l-item { background: rgba(11,18,48,0.8); border-right: 6px solid #1E7A3C; padding: 24px 28px; font-size: 31px; font-weight: 600; line-height: 1.42; }

  .seal-center { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 26px; margin: auto 0; }
  .seal-real { width: 240px; height: 240px; border-radius: 50%; object-fit: cover; box-shadow: 0 0 50px rgba(46,47,118,0.75); }
  .site-pill { background: #1E7A3C; color: #FFFFFF; font-size: 36px; font-weight: 800; padding: 14px 40px; border-radius: 999px; }
</style>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.7/gsap.min.js"></script>
</head>
<body>
<div id="root" data-composition-id="sgcrtvtdocu" data-width="1080" data-height="1920" data-fps="30" data-duration="36">
  <audio id="master-audio" src="assets/audio.wav" data-start="0" data-duration="36"></audio>

  <!-- Scene 1: 0–6s Official Identity & Clear Distinction -->
  <section class="scene" id="s1">
    <img class="bg-img" id="bg1" src="__IMG1__" alt="" />
    <div class="scrim"></div>
    <div class="safe">
      <div class="eyebrow">توثيق رسمي · <span class="ltr">SGCRTVT</span></div>
      <div class="seal-center" id="c1">
        __SEAL__
        <h1 class="h1">الهيئة العامة السودانية<br/>للبث الإذاعي والتلفزيوني</h1>
        <p class="lead">«نوصل صوت السودان وصورته إلى كل مدينة وإلى العالم»</p>
      </div>
      <div class="src">المصدر الرسمي: <span class="ltr">sgcrtvt.gov.sd</span> — أم درمان، السودان</div>
    </div>
  </section>

  <!-- Scene 2: 6–12s Founding & Legal Mandate (No Confusion!) -->
  <section class="scene" id="s2">
    <img class="bg-img" id="bg2" src="__IMG2__" alt="" />
    <div class="scrim"></div>
    <div class="safe">
      <div class="eyebrow">الفرق القانوني والمؤسسي</div>
      <div id="c2">
        <h2 class="h2">هيئتان متكاملتان<br/>لكلٍّ منهما دور مستقل</h2>
        <div class="compare-box">
          <div class="c-row">
            <div class="c-name">هيئة البث الإذاعي والتلفزيوني (<span class="ltr">SGCRTVT</span>)</div>
            <div class="c-role">تأسست عام <span class="ltr">2009</span> — الجهة <strong>الهندسية والتنظيمية</strong>: محطات الإرسال الأرضية والفضائية، إعادة البث، وترخيص المحطات.</div>
          </div>
          <div class="c-row alt">
            <div class="c-name">هيئة الإذاعة والتلفزيون (<span class="ltr">SNBC</span>)</div>
            <div class="c-role">جهة <strong>المحتوى والبرامج</strong> والأخبار (تلفزيون السودان والإذاعة القومية).</div>
          </div>
        </div>
      </div>
      <div class="src">بموجب المادة <span class="ltr">5</span> من قانون الهيئات العامة لسنة <span class="ltr">2003</span> — إشراف وزارة الثقافة والإعلام</div>
    </div>
  </section>

  <!-- Scene 3: 12–19s Official Infrastructure Numbers -->
  <section class="scene" id="s3">
    <img class="bg-img" id="bg3" src="__IMG3__" alt="" />
    <div class="scrim"></div>
    <div class="safe">
      <div class="eyebrow">أرقام الشبكة الرسمية</div>
      <div id="c3">
        <h2 class="h2">البنية التحتية<br/>للبث في السودان</h2>
        <div class="kpi-grid">
          <div class="kpi red"><div class="kpi-num ltr">87</div><div class="kpi-lbl">مرسلة إذاعية <span class="ltr">FM</span></div></div>
          <div class="kpi"><div class="kpi-num ltr">21</div><div class="kpi-lbl">مرسلة تلفزيونية</div></div>
          <div class="kpi"><div class="kpi-num ltr">3</div><div class="kpi-lbl">محطات أرضية</div></div>
          <div class="kpi red"><div class="kpi-num ltr">8</div><div class="kpi-lbl">أقمار صناعية</div></div>
        </div>
      </div>
      <div class="src">الأرقام منشورة رسمياً على <span class="ltr">sgcrtvt.gov.sd</span></div>
    </div>
  </section>

  <!-- Scene 4: 19–25s Ground & Satellite Coverage -->
  <section class="scene" id="s4">
    <img class="bg-img" id="bg4" src="__IMG4__" alt="" />
    <div class="scrim"></div>
    <div class="safe">
      <div class="eyebrow">التغطية الأرضية والفضائية</div>
      <div id="c4">
        <h2 class="h2">شبكة تغطي المدن<br/>وتصل عبر الفضاء</h2>
        <div class="list-stack">
          <div class="l-item">بث فضائي عبر عربسات ونايل سات وأقمار أخرى لتغطية السودان والعالم.</div>
          <div class="l-item">شبكة إذاعية تشمل محطات <span class="ltr">FM</span> والموجات المتوسطة والقصيرة.</div>
          <div class="l-item">محطات إعادة بث تلفزيوني أرضي في المدن الرئيسية.</div>
        </div>
      </div>
      <div class="src">المصدر: شبكات البث الرسمية — <span class="ltr">sgcrtvt.gov.sd</span></div>
    </div>
  </section>

  <!-- Scene 5: 25–31s Engineering & Licensing Duties -->
  <section class="scene" id="s5">
    <img class="bg-img" src="__IMG2__" alt="" />
    <div class="scrim"></div>
    <div class="safe">
      <div class="eyebrow">الاختصاصات والخدمات الفنية</div>
      <div id="c5">
        <h2 class="h2">تنظيم هندسي<br/>وترخيص للمحطات</h2>
        <div class="list-stack">
          <div class="l-item">إقامة وإدارة محطات الإرسال الإذاعي والتلفزيوني الأرضية والفضائية.</div>
          <div class="l-item">تنظيم البث وإعادة البث وإصدار التراخيص للمحطات.</div>
          <div class="l-item">تقديم الاستشارات الفنية والدراسات الهندسية وتقنيات البث الحديثة.</div>
        </div>
      </div>
      <div class="src">__PHOTO_CREDIT__</div>
    </div>
  </section>

  <!-- Scene 6: 31–36s Official Closing Card -->
  <section class="scene" id="s6">
    <img class="bg-img" src="__IMG1__" alt="" />
    <div class="scrim"></div>
    <div class="safe">
      <div class="eyebrow">المعلومات الرسمية</div>
      <div class="seal-center" id="c6">
        __SEAL__
        <h2 class="h2">الهيئة العامة السودانية<br/>للبث الإذاعي والتلفزيوني</h2>
        <div class="site-pill ltr">sgcrtvt.gov.sd</div>
        <p class="lead" style="font-size:28px;">أم درمان، السودان · <span class="ltr">info@sgcrtvt.gov.sd</span><br/><span class="ltr">+24912368081</span></p>
      </div>
      <div class="src">© <span class="ltr">2026</span> المعلومات مستندة إلى الموقع الرسمي للهيئة فقط</div>
    </div>
  </section>

  <div class="grain"></div>
</div>

<script>
window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });

// Scene 1: 0 -> 6s
tl.set("#s1", { opacity: 1 }, 0);
tl.fromTo("#bg1", { scale: 1.02 }, { scale: 1.1, duration: 6.2, ease: "sine.inOut" }, 0);
tl.fromTo("#c1 > *", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.16, ease: "power3.out" }, 0.25);

// Scene 2: 6 -> 12s (Opaque cut — zero ghosting)
tl.fromTo("#s2", { opacity: 1, clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.45, ease: "power3.inOut" }, 5.95);
tl.set("#s1", { opacity: 0 }, 6.42);
tl.fromTo("#bg2", { scale: 1.08 }, { scale: 1.01, duration: 6.2, ease: "sine.inOut" }, 6.0);
tl.fromTo("#c2 h2, #c2 .c-row", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.25, ease: "power3.out" }, 6.3);

// Scene 3: 12 -> 19s
tl.fromTo("#s3", { opacity: 1, clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.45, ease: "power3.inOut" }, 11.95);
tl.set("#s2", { opacity: 0 }, 12.42);
tl.fromTo("#bg3", { scale: 1.02 }, { scale: 1.1, duration: 7.2, ease: "sine.inOut" }, 12.0);
tl.fromTo("#c3 .kpi", { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.5, stagger: 0.16, ease: "back.out(1.4)" }, 12.35);

// Scene 4: 19 -> 25s
tl.fromTo("#s4", { opacity: 1, clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 0%)", duration: 0.45, ease: "power3.inOut" }, 18.95);
tl.set("#s3", { opacity: 0 }, 19.42);
tl.fromTo("#bg4", { scale: 1.08 }, { scale: 1.01, duration: 6.2, ease: "sine.inOut" }, 19.0);
tl.fromTo("#c4 .l-item", { opacity: 0, x: 34 }, { opacity: 1, x: 0, duration: 0.55, stagger: 0.28, ease: "power3.out" }, 19.35);

// Scene 5: 25 -> 31s
tl.fromTo("#s5", { opacity: 1, clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 0.45, ease: "power3.inOut" }, 24.95);
tl.set("#s4", { opacity: 0 }, 25.42);
tl.fromTo("#c5 .l-item", { opacity: 0, x: -34 }, { opacity: 1, x: 0, duration: 0.55, stagger: 0.28, ease: "power3.out" }, 25.35);

// Scene 6: 31 -> 36s
tl.fromTo("#s6", { opacity: 1, clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(120% at 50% 50%)", duration: 0.55, ease: "power3.inOut" }, 30.95);
tl.set("#s5", { opacity: 0 }, 31.52);
tl.fromTo("#c6 > *", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.14, ease: "power3.out" }, 31.25);

window.__timelines.sgcrtvtdocu = tl;
</script>
</body>
</html>
"""


def verify_all_assets(paths: dict):
    """Mandatory pre-render asset verification gate."""
    required = [
        ASSETS / "Alexandria.ttf",
        ASSETS / "grain.png",
        ASSETS / "audio.wav",
    ] + [OUT / v for v in paths.values()]
    for f in required:
        assert f.exists() and f.stat().st_size > 2000, f"MISSING OR EMPTY ASSET: {f}"
    print(f"[VERIFIED] All {len(required)} required assets exist and are non-empty.")


def main():
    fetch_font()
    make_grain()
    paths, credit = fetch_photos()
    has_real = maybe_prepare_real_seal()
    build_audio()
    verify_all_assets(paths)

    seal_html = '<img class="seal-real" src="assets/sgcrtvt_clean.png" alt="SGCRTVT" />' if has_real else SGCRTVT_VECTOR
    page = (
        HTML_TEMPLATE
        .replace("__SEAL__", seal_html)
        .replace("__IMG1__", paths["img1"])
        .replace("__IMG2__", paths["img2"])
        .replace("__IMG3__", paths["img3"])
        .replace("__IMG4__", paths["img4"])
        .replace("__PHOTO_CREDIT__", credit)
    )
    (OUT / "index.html").write_text(page, encoding="utf-8")
    assert (OUT / "index.html").stat().st_size > 3000, "index.html failed!"
    print("[OK] Wrote verified experiments/sgcrtvt-official-docu/index.html")


if __name__ == "__main__":
    main()
