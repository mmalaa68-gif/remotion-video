import hashlib
import html
import json
import os
import re
import subprocess
import urllib.parse
import urllib.request
import wave
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "experiments" / "sudan-docu"
ASSETS = OUT / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)

UA = "SudanDocumentaryBot/1.0 (https://github.com/mmalaa68-gif/remotion-video; educational)"

PRIMARY_FILES = [
    ("p1_refinery", "صباح احتراق مصفاة الجيلي.jpg"),
    ("p2_evac", "230424-M-DP650-0007 - MSGs evacuate, return from Khartoum.jpg"),
    ("p3_food", "Waiting for food.13.8.2023.jpg"),
    ("p4_rubble", "أنقاض الحياة.jpg"),
    ("p5_khartoum", "تحرير الخرطوم.jpg"),
    ("p6_door", "The only standing door.jpg"),
]

BACKUP_FILES = [
    "مدرسة الامل.jpg",
    "Form of resilience.jpg",
    "بالعلم نحيا.jpg",
    "230424-M-DP650-0008 - MSGs evacuate, return from Khartoum.jpg",
    "230424-M-DP650-003 - MSGs evacuate, return from Khartoum.jpg",
]


def http_get(url: str, timeout: int = 35) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def strip_tags(raw: str) -> str:
    txt = re.sub(r"<[^>]+>", "", raw or "")
    return re.sub(r"\s+", " ", html.unescape(txt)).strip()


def commons_info(title: str) -> dict | None:
    params = urllib.parse.urlencode({
        "action": "query",
        "titles": f"File:{title}",
        "prop": "imageinfo",
        "iiprop": "url|size|extmetadata",
        "iiurlwidth": "1280",
        "format": "json",
    })
    url = f"https://commons.wikimedia.org/w/api.php?{params}"
    try:
        data = json.loads(http_get(url).decode("utf-8"))
        pages = data.get("query", {}).get("pages", {})
        for _, page in pages.items():
            if "imageinfo" in page and page["imageinfo"]:
                info = page["imageinfo"][0]
                dl = info.get("thumburl") or info.get("url")
                meta = info.get("extmetadata", {})
                artist = strip_tags(meta.get("Artist", {}).get("value", "Wikimedia Commons"))
                lic = strip_tags(meta.get("LicenseShortName", {}).get("value", "CC/PD"))
                if dl:
                    return {
                        "title": title,
                        "url": dl,
                        "artist": artist[:42] or "Wikimedia Commons",
                        "license": lic[:24] or "CC/PD",
                    }
    except Exception as exc:
        print(f"[WARN] commons_info failed for {title}: {exc}")
    return None


def make_fallback_card(path: Path, label: str):
    w, h = 1080, 1440
    y = np.linspace(0, 1, h)[:, None]
    x = np.linspace(0, 1, w)[None, :]
    vignette = 1.0 - 0.55 * ((x - 0.5) ** 2 + (y - 0.45) ** 2)
    base = np.clip(28 * vignette, 8, 40).astype(np.uint8)
    arr = np.stack([base, base, np.clip(base + 4, 0, 255)], axis=-1)
    rng = np.random.default_rng(abs(hash(label)) % (2**32))
    noise = rng.integers(-6, 7, size=(h, w, 1), dtype=np.int16)
    arr = np.clip(arr.astype(np.int16) + noise, 0, 255).astype(np.uint8)
    Image.fromarray(arr, mode="RGB").save(path, "JPEG", quality=88)


def fetch_photos() -> tuple[dict, list[str]]:
    used_hashes = set()
    credits = []
    paths = {}
    backup_idx = 0

    for slot, title in PRIMARY_FILES:
        dest = ASSETS / f"{slot}.jpg"
        ok = False
        candidates = [title] + BACKUP_FILES[backup_idx:]
        for cand in candidates:
            info = commons_info(cand)
            if not info:
                continue
            try:
                blob = http_get(info["url"], timeout=45)
                if len(blob) < 15000:
                    continue
                digest = hashlib.sha256(blob).hexdigest()
                if digest in used_hashes:
                    continue
                dest.write_bytes(blob)
                # Normalize to JPEG for consistent Chromium decode
                im = Image.open(dest).convert("RGB")
                if max(im.size) > 1600:
                    im.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
                im.save(dest, "JPEG", quality=88)
                final_hash = hashlib.sha256(dest.read_bytes()).hexdigest()
                if final_hash in used_hashes:
                    continue
                used_hashes.add(final_hash)
                paths[slot] = f"assets/{slot}.jpg"
                credits.append(f"{info['artist']} ({info['license']})")
                print(f"[OK] {slot} <- {cand} ({dest.stat().st_size:,} B)")
                if cand != title:
                    backup_idx += 1
                ok = True
                break
            except Exception as exc:
                print(f"[WARN] download failed for {cand}: {exc}")
        if not ok:
            print(f"[FALLBACK] {slot} using dark archival plate")
            make_fallback_card(dest, slot)
            paths[slot] = f"assets/{slot}.jpg"
            credits.append("Archival plate")

    return paths, credits


def fetch_font():
    dest = ASSETS / "Alexandria.ttf"
    if dest.exists() and dest.stat().st_size > 100000:
        print(f"[OK] Font cached ({dest.stat().st_size:,} B)")
        return
    url = "https://github.com/google/fonts/raw/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf"
    data = http_get(url, timeout=45)
    dest.write_bytes(data)
    print(f"[OK] Downloaded Alexandria.ttf ({len(data):,} B)")


def make_grain():
    dest = ASSETS / "grain.png"
    rng = np.random.default_rng(20230415)
    noise = rng.normal(128, 22, (256, 256)).clip(0, 255).astype(np.uint8)
    Image.fromarray(noise, mode="L").save(dest, "PNG")
    print(f"[OK] Generated grain.png ({dest.stat().st_size:,} B)")


def build_audio():
    sr = 44100
    dur = 42.0
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)

    # D-minor documentary cello/sub drone
    d2, f2, a2, d3 = 73.42, 87.31, 110.00, 146.83
    breath = 0.72 + 0.28 * np.sin(2 * np.pi * t / 9.5)
    drone = (
        0.24 * np.sin(2 * np.pi * d2 * t)
        + 0.12 * np.sin(2 * np.pi * a2 * t + 0.4)
        + 0.08 * np.sin(2 * np.pi * f2 * t + 1.1) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 14.0))
        + 0.06 * np.sin(2 * np.pi * d3 * t + 0.2)
    ) * breath

    # Subtle 60 BPM documentary pulse (soft muffled heartbeat)
    pulse = np.zeros(n)
    for sec in range(2, 38):
        idx = int(sec * sr)
        length = int(0.32 * sr)
        if idx + length > n:
            break
        lt = np.linspace(0, 0.32, length, endpoint=False)
        env = np.exp(-lt * 16.0)
        freq = 58.0 - 18.0 * lt
        amp = 0.18 if sec >= 13 and sec < 30 else 0.11
        pulse[idx:idx + length] += amp * np.sin(2 * np.pi * freq * lt) * env

    # Gentle piano-like harmonic chimes at chapter boundaries
    chimes = np.zeros(n)
    cuts = [(0.15, 293.66), (6.0, 220.00), (13.0, 174.61), (21.0, 261.63), (29.0, 293.66), (36.0, 220.00)]
    for start_t, f0 in cuts:
        idx = int(start_t * sr)
        length = int(2.6 * sr)
        end = min(n, idx + length)
        lt = np.linspace(0, (end - idx) / sr, end - idx, endpoint=False)
        env = (1.0 - np.exp(-lt * 38.0)) * np.exp(-lt * 1.8)
        chimes[idx:end] += 0.13 * (np.sin(2 * np.pi * f0 * lt) + 0.35 * np.sin(2 * np.pi * 2 * f0 * lt)) * env

    # Soft atmospheric texture (low-passed noise)
    rng = np.random.default_rng(2026)
    raw_noise = rng.normal(0, 0.025, n)
    kernel = np.ones(180) / 180.0
    wind = np.convolve(raw_noise, kernel, mode="same")

    mix = drone + pulse + chimes + wind

    # Fade in (1.2s) and fade out (2.8s)
    fi = int(1.2 * sr)
    fo = int(2.8 * sr)
    mix[:fi] *= np.linspace(0, 1, fi)
    mix[-fo:] *= np.linspace(1, 0, fo)

    # Normalize cleanly
    peak = np.max(np.abs(mix)) + 1e-9
    mix = (mix / peak) * 0.84
    pcm = (mix * 32767).astype(np.int16)

    raw_wav = ASSETS / "audio_raw.wav"
    out_wav = ASSETS / "audio.wav"
    with wave.open(str(raw_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())

    try:
        subprocess.run(
            [
                "ffmpeg", "-y", "-i", str(raw_wav),
                "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
                "-ar", "44100", "-ac", "2", str(out_wav),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        raw_wav.unlink(missing_ok=True)
    except Exception:
        raw_wav.replace(out_wav)
    print(f"[OK] Built audio.wav ({out_wav.stat().st_size:,} B)")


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
    width: 1080px;
    height: 1920px;
    overflow: hidden;
    background: #0B0D10;
    font-family: 'Alexandria', sans-serif;
    color: #F2EDE3;
  }

  .ltr {
    direction: ltr;
    unicode-bidi: isolate;
    display: inline-block;
  }

  #root {
    position: relative;
    width: 1080px;
    height: 1920px;
    overflow: hidden;
    background: #0B0D10;
  }

  .scene {
    position: absolute;
    inset: 0;
    overflow: hidden;
    opacity: 0;
    background: #0B0D10;
  }

  .photo-wrap {
    position: absolute;
    inset: -40px;
    overflow: hidden;
  }

  .photo-wrap img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: contrast(1.08) saturate(0.76) brightness(0.72);
    transform-origin: center center;
  }

  .scrim-top {
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(11,13,16,0.88) 0%, rgba(11,13,16,0.18) 38%, rgba(11,13,16,0.45) 64%, rgba(11,13,16,0.94) 100%);
    pointer-events: none;
  }

  .scrim-dark {
    position: absolute;
    inset: 0;
    background: rgba(11,13,16,0.58);
    pointer-events: none;
  }

  .grain {
    position: absolute;
    inset: 0;
    background-image: url('assets/grain.png');
    background-repeat: repeat;
    opacity: 0.14;
    mix-blend-mode: overlay;
    pointer-events: none;
    z-index: 40;
  }

  .safe {
    position: absolute;
    top: 158px;
    bottom: 228px;
    left: 72px;
    right: 72px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    z-index: 10;
  }

  .topbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid rgba(242,237,227,0.28);
    padding-bottom: 18px;
  }

  .kicker {
    font-size: 24px;
    font-weight: 600;
    letter-spacing: 0.04em;
    color: #C9A45C;
  }

  .counter {
    font-size: 24px;
    font-weight: 500;
    color: rgba(242,237,227,0.78);
  }

  .date-pill {
    display: inline-block;
    background: #B83227;
    color: #F2EDE3;
    font-size: 30px;
    font-weight: 700;
    padding: 10px 24px;
    margin-bottom: 24px;
  }

  .headline-xl {
    font-size: 76px;
    line-height: 1.16;
    font-weight: 800;
    color: #F2EDE3;
    margin-bottom: 22px;
  }

  .headline-lg {
    font-size: 62px;
    line-height: 1.22;
    font-weight: 800;
    color: #F2EDE3;
    margin-bottom: 20px;
  }

  .sub {
    font-size: 32px;
    line-height: 1.55;
    font-weight: 400;
    color: rgba(242,237,227,0.92);
  }

  .source-tag {
    margin-top: 26px;
    font-size: 22px;
    color: #C9A45C;
    border-right: 3px solid #B83227;
    padding-right: 16px;
    line-height: 1.5;
  }

  .stat-hero {
    font-size: 132px;
    line-height: 1.02;
    font-weight: 900;
    color: #F2EDE3;
    margin-bottom: 12px;
  }

  .stat-accent {
    color: #B83227;
  }

  .split-stats {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-top: 28px;
  }

  .stat-box {
    border-top: 2px solid #C9A45C;
    padding-top: 16px;
  }

  .stat-num {
    font-size: 56px;
    font-weight: 800;
    color: #F2EDE3;
  }

  .stat-lbl {
    font-size: 25px;
    color: rgba(242,237,227,0.82);
    margin-top: 6px;
  }

  .timeline {
    display: flex;
    flex-direction: column;
    gap: 26px;
    margin-top: 16px;
  }

  .t-row {
    display: grid;
    grid-template-columns: 170px 1fr;
    gap: 22px;
    align-items: start;
    border-bottom: 1px solid rgba(242,237,227,0.18);
    padding-bottom: 20px;
  }

  .t-year {
    font-size: 40px;
    font-weight: 800;
    color: #B83227;
  }

  .t-txt {
    font-size: 29px;
    line-height: 1.48;
    color: #F2EDE3;
  }

  .bars {
    display: flex;
    flex-direction: column;
    gap: 20px;
    margin-top: 20px;
  }

  .bar-row {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .bar-meta {
    display: flex;
    justify-content: space-between;
    font-size: 26px;
    color: #F2EDE3;
  }

  .bar-track {
    width: 100%;
    height: 14px;
    background: rgba(242,237,227,0.16);
    overflow: hidden;
  }

  .bar-fill {
    height: 100%;
    background: #C9A45C;
    transform-origin: right center;
  }

  .credits-list {
    margin-top: 28px;
    padding-top: 20px;
    border-top: 1px solid rgba(242,237,227,0.22);
    font-size: 20px;
    line-height: 1.65;
    color: rgba(242,237,227,0.78);
  }
</style>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.7/gsap.min.js"></script>
</head>
<body>
<div id="root" data-composition-id="sudandoc" data-width="1080" data-height="1920" data-fps="30" data-duration="42">
  <audio id="master-audio" src="assets/audio.wav" data-start="0" data-duration="42"></audio>

  <!-- Scene 1: 0–6s -->
  <section class="scene" id="s1">
    <div class="photo-wrap"><img id="img1" src="__P1__" alt="" /></div>
    <div class="scrim-top"></div>
    <div class="safe">
      <div class="topbar">
        <span class="kicker">تقرير وثائقي مصوّر</span>
        <span class="counter ltr">01 / 06</span>
      </div>
      <div id="c1">
        <div class="date-pill ltr">2023.04.15</div>
        <h1 class="headline-xl">السودان:<br/>بين الرماد والأمل</h1>
        <p class="sub">في صباح الخامس عشر من أبريل 2023، اندلع القتال بين القوات المسلحة السودانية وقوات الدعم السريع في الخرطوم ودارفور.</p>
        <div class="source-tag">المصدر: تقارير الأمم المتحدة وأرشيف الخط الزمني للنزاع</div>
      </div>
    </div>
  </section>

  <!-- Scene 2: 6–13s -->
  <section class="scene" id="s2">
    <div class="photo-wrap"><img id="img2" src="__P2__" alt="" /></div>
    <div class="scrim-top"></div>
    <div class="safe">
      <div class="topbar">
        <span class="kicker">الأيام الأولى</span>
        <span class="counter ltr">02 / 06</span>
      </div>
      <div id="c2">
        <div class="date-pill ltr">2023.04</div>
        <h2 class="headline-lg">تمدّد سريع<br/>وموجات إخلاء</h2>
        <p class="sub">تحوّلت الأحياء السكنية والمرافق الحيوية إلى ساحات مواجهة، وبدأت عمليات الإجلاء والنزوح الواسع نحو الولايات الآمنة ودول الجوار.</p>
        <div class="source-tag">صورة أرشيفية: إجلاء من الخرطوم — أبريل 2023 (Wikimedia Commons)</div>
      </div>
    </div>
  </section>

  <!-- Scene 3: 13–21s -->
  <section class="scene" id="s3">
    <div class="photo-wrap"><img id="img3" src="__P3__" alt="" /></div>
    <div class="scrim-top"></div>
    <div class="safe">
      <div class="topbar">
        <span class="kicker">الأزمة الإنسانية</span>
        <span class="counter ltr">03 / 06</span>
      </div>
      <div id="c3">
        <div class="stat-hero"><span class="ltr">11.4</span> <span class="stat-accent">مليون</span></div>
        <p class="sub">إنسان أُجبروا على مغادرة ديارهم منذ أبريل 2023 — أكبر أزمة نزوح مسجّلة في العالم.</p>
        <div class="split-stats">
          <div class="stat-box">
            <div class="stat-num ltr">6.4M</div>
            <div class="stat-lbl">نازح داخل السودان</div>
          </div>
          <div class="stat-box">
            <div class="stat-num ltr">4.7M</div>
            <div class="stat-lbl">في دول الجوار</div>
          </div>
        </div>
        <div class="source-tag">المصدر: ReliefWeb / UNHCR — <span class="ltr">14 Dec 2026</span></div>
      </div>
    </div>
  </section>

  <!-- Scene 4: 21–29s -->
  <section class="scene" id="s4">
    <div class="photo-wrap"><img id="img4" src="__P4__" alt="" /></div>
    <div class="scrim-dark"></div>
    <div class="scrim-top"></div>
    <div class="safe">
      <div class="topbar">
        <span class="kicker">مسار ثلاث سنوات</span>
        <span class="counter ltr">04 / 06</span>
      </div>
      <div id="c4">
        <h2 class="headline-lg">خريطة الحرب<br/>تتحوّل عاماً بعد عام</h2>
        <div class="timeline">
          <div class="t-row" id="tr1">
            <div class="t-year ltr">2023</div>
            <div class="t-txt">تمدّد القتال من الخرطوم إلى دارفور والجزيرة مع تعثّر محاولات الهدنة.</div>
          </div>
          <div class="t-row" id="tr2">
            <div class="t-year ltr">2025</div>
            <div class="t-txt">استعادة الجيش لمناطق واسعة في الخرطوم والجزيرة، وسقوط الفاشر أواخر أكتوبر بعد حصار دام 500 يوم.</div>
          </div>
          <div class="t-row" id="tr3">
            <div class="t-year ltr">2026</div>
            <div class="t-txt">عودة تدريجية للحكومة إلى الخرطوم مع استمرار المواجهات في كردفان ودارفور.</div>
          </div>
        </div>
        <div class="source-tag">المصدر: تقارير الأمم المتحدة وUNHCR لعام 2026</div>
      </div>
    </div>
  </section>

  <!-- Scene 5: 29–36s -->
  <section class="scene" id="s5">
    <div class="photo-wrap"><img id="img5" src="__P5__" alt="" /></div>
    <div class="scrim-dark"></div>
    <div class="scrim-top"></div>
    <div class="safe">
      <div class="topbar">
        <span class="kicker">الاستجابة واللجوء الإقليمي</span>
        <span class="counter ltr">05 / 06</span>
      </div>
      <div id="c5">
        <h2 class="headline-lg">أبرز وجهات اللجوء<br/>والاحتياج الإنساني</h2>
        <div class="bars">
          <div class="bar-row">
            <div class="bar-meta"><span>مصر (يناير 2025)</span><span class="ltr">1.50M</span></div>
            <div class="bar-track"><div class="bar-fill" id="b1" style="width:100%;"></div></div>
          </div>
          <div class="bar-row">
            <div class="bar-meta"><span>جنوب السودان (ديسمبر 2026)</span><span class="ltr">1.40M</span></div>
            <div class="bar-track"><div class="bar-fill" id="b2" style="width:93%;"></div></div>
          </div>
          <div class="bar-row">
            <div class="bar-meta"><span>تشاد (ديسمبر 2026)</span><span class="ltr">996K</span></div>
            <div class="bar-track"><div class="bar-fill" id="b3" style="width:66%;"></div></div>
          </div>
          <div class="bar-row">
            <div class="bar-meta"><span>ليبيا (ديسمبر 2026)</span><span class="ltr">570K</span></div>
            <div class="bar-track"><div class="bar-fill" id="b4" style="width:38%;"></div></div>
          </div>
        </div>
        <div class="source-tag">خطة الاستجابة 2026 (UN OCHA): تستهدف <span class="ltr">20.4M</span> شخص بقيمة <span class="ltr">$2.9B</span><br/>المصدر: بوابة بيانات المفوضية السامية لشؤون اللاجئين (UNHCR)</div>
      </div>
    </div>
  </section>

  <!-- Scene 6: 36–42s -->
  <section class="scene" id="s6">
    <div class="photo-wrap"><img id="img6" src="__P6__" alt="" /></div>
    <div class="scrim-dark"></div>
    <div class="scrim-top"></div>
    <div class="safe">
      <div class="topbar">
        <span class="kicker">توثيق للأمل</span>
        <span class="counter ltr">06 / 06</span>
      </div>
      <div id="c6">
        <h2 class="headline-xl">المباني تُهدم...<br/>لكن إرادة الحياة تبقى</h2>
        <p class="sub">هذا التوثيق اعتمد على بيانات إنسانية موثّقة حتى ديسمبر 2026 وصور أرشيفية حقيقية برخصة مفتوحة.</p>
        <div class="credits-list">
          <strong>المصادر:</strong> UN OCHA HNRP 2026 · UNHCR Operational Data Portal · ReliefWeb (<span class="ltr">14 Dec 2026</span>)<br/>
          <strong>صور أرشيفية (Wikimedia Commons):</strong> __CREDITS__
        </div>
      </div>
    </div>
  </section>

  <div class="grain"></div>
</div>

<script>
window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });

// Scene 1 (0 -> 6s)
tl.fromTo("#s1", { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power2.out" }, 0);
tl.fromTo("#img1", { scale: 1.02, y: 0 }, { scale: 1.11, y: -28, duration: 6.4, ease: "sine.inOut" }, 0);
tl.fromTo("#c1 > *", { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.75, stagger: 0.14, ease: "power3.out" }, 0.35);
tl.to("#s1", { opacity: 0, duration: 0.55, ease: "power2.inOut" }, 5.65);

// Scene 2 (6 -> 13s)
tl.fromTo("#s2", { opacity: 0 }, { opacity: 1, duration: 0.55, ease: "power2.out" }, 5.9);
tl.fromTo("#img2", { scale: 1.08, x: -16 }, { scale: 1.01, x: 18, duration: 7.4, ease: "sine.inOut" }, 5.9);
tl.fromTo("#c2 > *", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.14, ease: "power3.out" }, 6.35);
tl.to("#s2", { opacity: 0, duration: 0.55, ease: "power2.inOut" }, 12.65);

// Scene 3 (13 -> 21s)
tl.fromTo("#s3", { opacity: 0 }, { opacity: 1, duration: 0.55, ease: "power2.out" }, 12.9);
tl.fromTo("#img3", { scale: 1.03, y: 12 }, { scale: 1.10, y: -22, duration: 8.4, ease: "sine.inOut" }, 12.9);
tl.fromTo("#c3 > *", { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.75, stagger: 0.16, ease: "power3.out" }, 13.35);
tl.to("#s3", { opacity: 0, duration: 0.55, ease: "power2.inOut" }, 20.65);

// Scene 4 (21 -> 29s)
tl.fromTo("#s4", { opacity: 0 }, { opacity: 1, duration: 0.55, ease: "power2.out" }, 20.9);
tl.fromTo("#img4", { scale: 1.09, y: -14 }, { scale: 1.02, y: 14, duration: 8.4, ease: "sine.inOut" }, 20.9);
tl.fromTo("#c4 h2", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" }, 21.3);
tl.fromTo(["#tr1", "#tr2", "#tr3"], { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.7, stagger: 0.9, ease: "power3.out" }, 21.9);
tl.fromTo("#c4 .source-tag", { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out" }, 25.0);
tl.to("#s4", { opacity: 0, duration: 0.55, ease: "power2.inOut" }, 28.65);

// Scene 5 (29 -> 36s)
tl.fromTo("#s5", { opacity: 0 }, { opacity: 1, duration: 0.55, ease: "power2.out" }, 28.9);
tl.fromTo("#img5", { scale: 1.02, y: 0 }, { scale: 1.09, y: -24, duration: 7.4, ease: "sine.inOut" }, 28.9);
tl.fromTo("#c5 h2", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" }, 29.3);
tl.fromTo(["#b1", "#b2", "#b3", "#b4"], { scaleX: 0 }, { scaleX: 1, duration: 1.05, stagger: 0.18, ease: "power3.out" }, 29.9);
tl.fromTo("#c5 .source-tag", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, 31.6);
tl.to("#s5", { opacity: 0, duration: 0.55, ease: "power2.inOut" }, 35.65);

// Scene 6 (36 -> 42s)
tl.fromTo("#s6", { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out" }, 35.9);
tl.fromTo("#img6", { scale: 1.08 }, { scale: 1.01, duration: 6.1, ease: "sine.inOut" }, 35.9);
tl.fromTo("#c6 > *", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.75, stagger: 0.2, ease: "power3.out" }, 36.4);

window.__timelines.sudandoc = tl;
</script>
</body>
</html>
"""


def main():
    fetch_font()
    make_grain()
    paths, credits = fetch_photos()
    build_audio()

    uniq_credits = " · ".join(dict.fromkeys(credits))
    page = HTML_TEMPLATE
    page = page.replace("__P1__", paths["p1_refinery"])
    page = page.replace("__P2__", paths["p2_evac"])
    page = page.replace("__P3__", paths["p3_food"])
    page = page.replace("__P4__", paths["p4_rubble"])
    page = page.replace("__P5__", paths["p5_khartoum"])
    page = page.replace("__P6__", paths["p6_door"])
    page = page.replace("__CREDITS__", html.escape(uniq_credits))

    (OUT / "index.html").write_text(page, encoding="utf-8")
    print("[OK] Wrote experiments/sudan-docu/index.html")


if __name__ == "__main__":
    main()
