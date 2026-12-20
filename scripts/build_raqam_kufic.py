import hashlib
import subprocess
import urllib.request
import wave
from pathlib import Path

import numpy as np
import qrcode
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "experiments" / "raqam-kufic-brand"
ASSETS = OUT / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)

UA = "RaqamBrandBuilder/1.0"


def fetch_font():
    dest = ASSETS / "Alexandria.ttf"
    if dest.exists() and dest.stat().st_size > 100000:
        print(f"[OK] Font cached ({dest.stat().st_size:,} B)")
        return
    url = "https://github.com/google/fonts/raw/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf"
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    data = urllib.request.urlopen(req, timeout=45).read()
    dest.write_bytes(data)
    print(f"[OK] Downloaded Alexandria.ttf ({len(data):,} B)")


def make_grain():
    dest = ASSETS / "grain.png"
    rng = np.random.default_rng(20261220)
    noise = rng.normal(128, 18, (256, 256)).clip(0, 255).astype(np.uint8)
    Image.fromarray(noise, mode="L").save(dest, "PNG")
    print(f"[OK] Generated grain.png ({dest.stat().st_size:,} B)")


def make_qr(url: str, dest: Path):
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=14,
        border=3,
    )
    qr.add_data(url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#0C172B", back_color="#FFFFFF").convert("RGB")
    img.save(dest, "PNG")
    sz = dest.stat().st_size
    assert sz > 1500, f"QR too small: {dest} ({sz} bytes)"
    digest = hashlib.sha256(dest.read_bytes()).hexdigest()
    print(f"[OK] QR {dest.name} ({sz:,} B) sha256={digest[:12]}")
    return digest


def maybe_crop_logo_sheet():
    sheet = ASSETS / "logo-sheet.jpg"
    if not sheet.exists():
        print("[INFO] No logo-sheet.jpg uploaded yet — using exact vector Kufic SVG.")
        return False
    im = Image.open(sheet).convert("RGB")
    w, h = im.size
    # Top-right large midnight-ink monogram
    crop = im.crop((int(w * 0.62), int(h * 0.05), int(w * 0.86), int(h * 0.41)))
    arr = np.array(crop)
    # Soft white-ivory background to transparent PNG
    bg = np.array([247, 244, 236])
    dist = np.linalg.norm(arr.astype(float) - bg, axis=2)
    alpha = np.clip((dist - 22) * 5.0, 0, 255).astype(np.uint8)
    rgba = np.dstack([arr, alpha])
    out_png = ASSETS / "logo_monogram.png"
    Image.fromarray(rgba, mode="RGBA").save(out_png, "PNG")
    print(f"[OK] Cropped raster monogram -> {out_png.name} ({out_png.stat().st_size:,} B)")
    return True


def build_audio():
    sr = 44100
    dur = 30.0
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    beat = 0.5  # 120 BPM

    mix = np.zeros(n)

    # Low luxury press bed (deep warm sub A1=55Hz + subtle fifth E2=82.41Hz)
    bed = 0.14 * np.sin(2 * np.pi * 55.0 * t) * (0.78 + 0.22 * np.sin(2 * np.pi * t / 4.0))
    bed += 0.06 * np.sin(2 * np.pi * 82.41 * t + 0.3) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 6.0))
    mix += bed

    # Crisp rhythmic press kick & mechanical tick on 120 BPM grid
    rng = np.random.default_rng(120)
    total_beats = int(dur / beat)
    for b in range(total_beats):
        tb = b * beat
        idx = int(tb * sr)

        # Kick every beat from beat 2..56 (skipping final resolve hold)
        if 2 <= b < 56:
            kl = int(0.18 * sr)
            end = min(n, idx + kl)
            lt = np.linspace(0, (end - idx) / sr, end - idx, endpoint=False)
            freq = 128.0 * np.exp(-lt * 24.0) + 46.0
            env = np.exp(-lt * 19.0)
            gain = 0.30 if b % 2 == 0 else 0.17
            mix[idx:end] += gain * np.sin(2 * np.pi * freq * lt) * env

        # Crisp paper-snap hi-hat on off-beats
        if 10 <= b < 54:
            oi = idx + int(0.25 * sr)
            hl = int(0.045 * sr)
            end = min(n, oi + hl)
            if oi < n:
                lt = np.linspace(0, (end - oi) / sr, end - oi, endpoint=False)
                nz = rng.normal(0, 1, end - oi)
                mix[oi:end] += 0.075 * nz * np.exp(-lt * 95.0)

    # Brass harmonic accent hits at scene boundaries (0, 5, 10, 15, 21, 25.5)
    accents = [(0.12, 220.0), (5.0, 277.18), (10.0, 196.0), (15.0, 246.94), (21.0, 293.66), (25.5, 220.0)]
    for st, f0 in accents:
        idx = int(st * sr)
        ll = int(1.6 * sr)
        end = min(n, idx + ll)
        lt = np.linspace(0, (end - idx) / sr, end - idx, endpoint=False)
        env = (1.0 - np.exp(-lt * 65.0)) * np.exp(-lt * 2.6)
        tone = np.sin(2 * np.pi * f0 * lt) + 0.45 * np.sin(2 * np.pi * 1.5 * f0 * lt) + 0.2 * np.sin(2 * np.pi * 2.0 * f0 * lt)
        mix[idx:end] += 0.14 * tone * env

    # Fade edges
    fi = int(0.18 * sr)
    fo = int(1.8 * sr)
    mix[:fi] *= np.linspace(0, 1, fi)
    mix[-fo:] *= np.linspace(1, 0, fo)

    peak = np.max(np.abs(mix)) + 1e-9
    pcm = ((mix / peak) * 0.88 * 32767).astype(np.int16)

    raw_wav = ASSETS / "audio_raw.wav"
    out_wav = ASSETS / "audio.wav"
    with wave.open(str(raw_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())

    try:
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(raw_wav), "-af", "loudnorm=I=-15:TP=-1.2:LRA=9", "-ar", "44100", "-ac", "2", str(out_wav)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        raw_wav.unlink(missing_ok=True)
    except Exception:
        raw_wav.replace(out_wav)
    print(f"[OK] Built audio.wav ({out_wav.stat().st_size:,} B)")


def kufic_svg(color: str, cls: str = "kufic-svg") -> str:
    # Exact geometric Square-Kufic "رقم" inspired directly by the uploaded logo sheet
    return f'''<svg class="{cls}" viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg" fill="{color}">
  <!-- Two square dots of ق -->
  <rect class="k-part" x="88" y="18" width="24" height="22" />
  <rect class="k-part" x="124" y="18" width="24" height="22" />
  <!-- Right descending stroke (ر outer cradle) -->
  <rect class="k-part" x="172" y="54" width="22" height="148" />
  <rect class="k-part" x="84" y="180" width="110" height="22" />
  <!-- Middle ق loop & inner leg -->
  <rect class="k-part" x="84" y="54" width="76" height="22" />
  <rect class="k-part" x="138" y="54" width="22" height="114" />
  <rect class="k-part" x="62" y="146" width="98" height="22" />
  <rect class="k-part" x="84" y="54" width="22" height="80" />
  <rect class="k-part" x="84" y="112" width="44" height="22" />
  <!-- Left م head & descending tail -->
  <rect class="k-part" x="26" y="102" width="48" height="22" />
  <rect class="k-part" x="26" y="102" width="22" height="100" />
  <rect class="k-part" x="52" y="102" width="22" height="54" />
</svg>'''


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
    background: #F7F4EC;
    font-family: 'Alexandria', sans-serif;
    color: #0C172B;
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
    background: #F7F4EC;
  }

  .scene {
    position: absolute;
    inset: 0;
    overflow: hidden;
    opacity: 0;
  }

  .ivory { background: #F7F4EC; color: #0C172B; }
  .navy  { background: #0C172B; color: #F7F4EC; }
  .gold  { background: #BCA26E; color: #0C172B; }

  .grain {
    position: absolute;
    inset: 0;
    background-image: url('assets/grain.png');
    background-repeat: repeat;
    opacity: 0.11;
    mix-blend-mode: overlay;
    pointer-events: none;
    z-index: 60;
  }

  /* Blueprint Kufic grid */
  .grid-lines {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(to right, rgba(188,162,110,0.20) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(188,162,110,0.20) 1px, transparent 1px);
    background-size: 90px 90px;
    pointer-events: none;
  }

  .safe {
    position: absolute;
    top: 158px;
    bottom: 228px;
    left: 76px;
    right: 76px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    z-index: 10;
  }

  .hud {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 18px;
    border-bottom: 2px solid currentColor;
    opacity: 0.85;
    font-size: 24px;
    font-weight: 600;
  }

  /* Scene 1 */
  .s1-center {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 42px;
  }

  .kufic-hero {
    width: 390px;
    height: 390px;
  }

  .kufic-raster {
    width: 390px;
    height: auto;
    object-fit: contain;
  }

  .brand-ar {
    font-size: 92px;
    line-height: 1.08;
    font-weight: 800;
    letter-spacing: -0.01em;
    color: #0C172B;
    text-align: center;
  }

  .brand-en {
    font-size: 42px;
    font-weight: 600;
    letter-spacing: 0.19em;
    color: #BCA26E;
    text-align: center;
  }

  /* Scene 2: Three Logo Variants */
  .s2-stack {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 30px;
  }

  .variant-row {
    display: grid;
    grid-template-columns: 165px 1fr;
    align-items: center;
    gap: 30px;
    padding: 34px 36px;
    border: 2px solid rgba(188,162,110,0.45);
    background: #F7F4EC;
    color: #0C172B;
  }

  .variant-row.dark-card {
    background: #0C172B;
    color: #F7F4EC;
    border-color: #BCA26E;
  }

  .variant-row .kufic-sm { width: 140px; height: 140px; }

  .v-title { font-size: 44px; font-weight: 800; margin-bottom: 6px; }
  .v-hex { font-size: 26px; font-weight: 600; color: #BCA26E; }

  /* Scene 3: Heritage Timeline */
  .tl-wrap {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 44px;
  }

  .year-card {
    border-right: 8px solid #0C172B;
    padding-right: 32px;
  }

  .year-card.gold-bar { border-right-color: #BCA26E; }

  .year-big {
    font-size: 118px;
    line-height: 0.96;
    font-weight: 900;
    color: #0C172B;
  }

  .year-big.hollow {
    color: transparent;
    -webkit-text-stroke: 4px #0C172B;
  }

  .year-desc {
    font-size: 32px;
    line-height: 1.48;
    margin-top: 12px;
    color: #232529;
  }

  /* Scene 4: Services Matrix */
  .srv-wrap {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 24px;
  }

  .srv-title {
    font-size: 64px;
    font-weight: 800;
    margin-bottom: 14px;
    color: #F7F4EC;
  }

  .srv-item {
    display: grid;
    grid-template-columns: 96px 1fr;
    align-items: center;
    gap: 22px;
    padding: 24px 28px;
    border-bottom: 2px solid rgba(188,162,110,0.45);
    background: rgba(247,244,236,0.04);
  }

  .srv-num {
    font-size: 40px;
    font-weight: 800;
    color: #BCA26E;
  }

  .srv-txt {
    font-size: 33px;
    font-weight: 600;
    line-height: 1.38;
    color: #F7F4EC;
  }

  /* Scene 5: +25 Proof & 9 Sectors */
  .proof-wrap {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 36px;
  }

  .hero-stat {
    font-size: 196px;
    line-height: 0.92;
    font-weight: 900;
    color: #0C172B;
  }

  .proof-sub {
    font-size: 40px;
    font-weight: 700;
    color: #0C172B;
  }

  .sectors-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }

  .sector-chip {
    background: #0C172B;
    color: #F7F4EC;
    padding: 22px 14px;
    text-align: center;
    font-size: 27px;
    font-weight: 700;
  }

  /* Scene 6: End Card with Dual QRs */
  .end-wrap {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 38px;
    text-align: center;
  }

  .kufic-end { width: 210px; height: 210px; }

  .end-phones {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .phone-main {
    font-size: 62px;
    font-weight: 800;
    color: #BCA26E;
  }

  .phone-sec {
    font-size: 38px;
    font-weight: 600;
    color: #F7F4EC;
  }

  .qr-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 36px;
    width: 100%;
    max-width: 720px;
    margin-top: 8px;
  }

  .qr-card {
    background: #FFFFFF;
    color: #0C172B;
    padding: 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
  }

  .qr-card img {
    width: 240px;
    height: 240px;
    display: block;
    image-rendering: pixelated;
  }

  .qr-lbl {
    font-size: 25px;
    font-weight: 800;
    color: #0C172B;
  }

  .loc-line {
    font-size: 28px;
    font-weight: 600;
    color: rgba(247,244,236,0.85);
  }
</style>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.7/gsap.min.js"></script>
</head>
<body>
<div id="root" data-composition-id="raqamkufic" data-width="1080" data-height="1920" data-fps="30" data-duration="30">
  <audio id="master-audio" src="assets/audio.wav" data-start="0" data-duration="30"></audio>

  <!-- Scene 1: 0–5s Kufic Blueprint Reveal -->
  <section class="scene ivory" id="s1">
    <div class="grid-lines" id="s1grid"></div>
    <div class="safe">
      <div class="hud">
        <span>الهوية الجديدة · <span class="ltr">2026</span></span>
        <span class="ltr">01 / 06</span>
      </div>
      <div class="s1-center">
        __HERO_LOGO__
        <div>
          <div class="brand-ar" id="brandAr">مطبعة رقم</div>
          <div class="brand-en ltr" id="brandEn">RAQAM PRINT</div>
        </div>
      </div>
      <div class="hud" style="border-bottom:none; border-top:2px solid #0C172B; padding-top:18px; padding-bottom:0;">
        <span>الخرطوم بحري · السودان</span>
        <span class="ltr">EST. 2001</span>
      </div>
    </div>
  </section>

  <!-- Scene 2: 5–10s Three Official Color Systems -->
  <section class="scene navy" id="s2">
    <div class="safe">
      <div class="hud" style="color:#BCA26E; border-color:rgba(188,162,110,0.45);">
        <span>نظام الألوان الرسمي</span>
        <span class="ltr">02 / 06</span>
      </div>
      <div class="s2-stack">
        <div class="variant-row" id="v1">
          __LOGO_NAVY__
          <div>
            <div class="v-title">الحبر الليلي</div>
            <div class="v-hex ltr">#0C172B · MIDNIGHT INK</div>
          </div>
        </div>
        <div class="variant-row" id="v2">
          __LOGO_GOLD__
          <div>
            <div class="v-title">الذهب النحاسي</div>
            <div class="v-hex ltr">#BCA26E · BRASS GOLD</div>
          </div>
        </div>
        <div class="variant-row dark-card" id="v3">
          __LOGO_WHITE__
          <div>
            <div class="v-title">الجرافيت والمعكوس</div>
            <div class="v-hex ltr">#F7F4EC / #232529</div>
          </div>
        </div>
      </div>
      <div style="font-size:28px; color:rgba(247,244,236,0.78); text-align:center;">
        حرفية هندسية صُمّمت للطباعة الدقيقة والهوية المؤسسية
      </div>
    </div>
  </section>

  <!-- Scene 3: 10–15s Heritage Timeline -->
  <section class="scene ivory" id="s3">
    <div class="grid-lines"></div>
    <div class="safe">
      <div class="hud">
        <span>مسيرة تمتد منذ عامين وعقدين</span>
        <span class="ltr">03 / 06</span>
      </div>
      <div class="tl-wrap">
        <div class="year-card" id="y1">
          <div class="year-big ltr">2001</div>
          <div class="year-desc">التأسيس في الخرطوم (السوق العربي) باسم «طارق لخدمات الطباعة».</div>
        </div>
        <div class="year-card gold-bar" id="y2">
          <div class="year-big hollow ltr">2023</div>
          <div class="year-desc">توقّف مؤقت بتاريخ <span class="ltr">15.04.2023</span> نتيجة ظروف استثنائية.</div>
        </div>
        <div class="year-card" id="y3">
          <div class="year-big ltr" style="color:#BCA26E;">2026</div>
          <div class="year-desc">انطلاقة متجددة في <strong>الخرطوم بحري</strong> تحت هوية <strong>مطبعة رقم</strong>.</div>
        </div>
      </div>
      <div style="font-size:24px; color:#232529; opacity:0.75;">تاريخ موثّق — حضور متجدّد</div>
    </div>
  </section>

  <!-- Scene 4: 15–21s Capabilities Matrix -->
  <section class="scene navy" id="s4">
    <div class="safe">
      <div class="hud" style="color:#BCA26E; border-color:rgba(188,162,110,0.45);">
        <span>الخدمات المعتمدة</span>
        <span class="ltr">04 / 06</span>
      </div>
      <div class="srv-wrap">
        <h2 class="srv-title">كل ما تحتاجه<br/>تحت سقف مطبعة واحدة</h2>
        <div class="srv-item" id="sv1"><div class="srv-num ltr">01</div><div class="srv-txt">طباعة تجارية ومؤسسية (أوفست، ديجيتال، كتب، دفاتر، فواتير)</div></div>
        <div class="srv-item" id="sv2"><div class="srv-num ltr">02</div><div class="srv-txt">تصميم جرافيكي (بروشورات، كتالوجات، كروت، استيكرات)</div></div>
        <div class="srv-item" id="sv3"><div class="srv-num ltr">03</div><div class="srv-txt">قص وتجليد وتغليف وفولدرات رسمية</div></div>
        <div class="srv-item" id="sv4"><div class="srv-num ltr">04</div><div class="srv-txt">طباعة وترقيم التيشيرتات الرياضية</div></div>
        <div class="srv-item" id="sv5"><div class="srv-num ltr">05</div><div class="srv-txt">تصميم وصناعة الأختام ومستلزماتها</div></div>
      </div>
      <div style="font-size:24px; color:#BCA26E;">جودة تنفيذ متسقة من الملف الأول حتى التسليم</div>
    </div>
  </section>

  <!-- Scene 5: 21–25.5s +25 Institutional Proof -->
  <section class="scene gold" id="s5">
    <div class="safe">
      <div class="hud">
        <span>ثقة المؤسسات</span>
        <span class="ltr">05 / 06</span>
      </div>
      <div class="proof-wrap">
        <div>
          <div class="hero-stat ltr" id="cnt25">+0</div>
          <div class="proof-sub">عميلاً مؤسسياً عبر <span class="ltr">9</span> قطاعات</div>
        </div>
        <div class="sectors-grid">
          <div class="sector-chip">حكومي</div>
          <div class="sector-chip">بنوك وتمويل</div>
          <div class="sector-chip">صحة وأدوية</div>
          <div class="sector-chip">تعليم</div>
          <div class="sector-chip">صناعة وتجارة</div>
          <div class="sector-chip">إنشاءات وعقارات</div>
          <div class="sector-chip">منظمات</div>
          <div class="sector-chip">ضيافة</div>
          <div class="sector-chip">رياضة ومجتمع</div>
        </div>
      </div>
      <div style="font-size:26px; font-weight:700; color:#0C172B;">شراكات ممتدة عبر مختلف القطاعات في السودان</div>
    </div>
  </section>

  <!-- Scene 6: 25.5–30s Dual QR End Card -->
  <section class="scene navy" id="s6">
    <div class="safe">
      <div class="hud" style="color:#BCA26E; border-color:rgba(188,162,110,0.45);">
        <span>ابدأ طلبك الآن</span>
        <span class="ltr">06 / 06</span>
      </div>
      <div class="end-wrap">
        __LOGO_END__
        <div class="end-phones">
          <div class="phone-main ltr">0912431693</div>
          <div class="phone-sec">واتساب واتصال · اتصال مباشر: <span class="ltr">0121212414</span></div>
        </div>
        <div class="qr-grid">
          <div class="qr-card" id="qr1">
            <img src="assets/qr_whatsapp.png" alt="WhatsApp QR" />
            <div class="qr-lbl">راسلنا واتساب</div>
          </div>
          <div class="qr-card" id="qr2">
            <img src="assets/qr_location.png" alt="Location QR" />
            <div class="qr-lbl">موقعنا — بحري</div>
          </div>
        </div>
        <div class="loc-line">مطبعة رقم · <span class="ltr">RAQAM PRINT</span> · الخرطوم بحري</div>
      </div>
      <div></div>
    </div>
  </section>

  <div class="grain"></div>
</div>

<script>
window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });

// Scene 1: 0 -> 5s (Kufic Grid + Variable Font Weight Reveal)
tl.fromTo("#s1", { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power2.out" }, 0);
tl.fromTo("#s1grid", { scale: 1.08, opacity: 0 }, { scale: 1.0, opacity: 1, duration: 1.2, ease: "power3.out" }, 0);
tl.fromTo("#s1 .k-part", { opacity: 0, scale: 0.35, transformOrigin: "center center" }, { opacity: 1, scale: 1, duration: 0.42, stagger: 0.055, ease: "back.out(1.6)" }, 0.25);
tl.fromTo("#s1 .kufic-raster", { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.85, ease: "power3.out" }, 0.3);
tl.fromTo("#brandAr", { opacity: 0, y: 28, fontWeight: 200 }, { opacity: 1, y: 0, fontWeight: 900, duration: 1.05, ease: "power3.out" }, 1.15);
tl.fromTo("#brandEn", { opacity: 0, letterSpacing: "0.42em" }, { opacity: 1, letterSpacing: "0.19em", duration: 0.9, ease: "power3.out" }, 1.55);
tl.to("#s1", { opacity: 0, duration: 0.3, ease: "power2.inOut" }, 4.75);

// Scene 2: 5 -> 10s (DiagonalWipe + Three Logo Lockups)
tl.fromTo("#s2", { opacity: 1, clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)" }, { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: 0.6, ease: "power3.inOut" }, 4.95);
tl.fromTo(["#v1", "#v2", "#v3"], { opacity: 0, x: 56 }, { opacity: 1, x: 0, duration: 0.6, stagger: 0.25, ease: "power3.out" }, 5.4);
tl.to("#s2", { opacity: 0, duration: 0.3, ease: "power2.inOut" }, 9.75);

// Scene 3: 10 -> 15s (Heritage Timeline)
tl.fromTo("#s3", { opacity: 1, clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.55, ease: "power3.out" }, 9.95);
tl.fromTo(["#y1", "#y2", "#y3"], { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.55, stagger: 0.72, ease: "power3.out" }, 10.35);
tl.to("#s3", { opacity: 0, duration: 0.3, ease: "power2.inOut" }, 14.75);

// Scene 4: 15 -> 21s (Beat-synced Services Matrix @ 120 BPM)
tl.fromTo("#s4", { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power2.out" }, 14.95);
tl.fromTo(".srv-title", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 15.1);
tl.fromTo(["#sv1", "#sv2", "#sv3", "#sv4", "#sv5"], { opacity: 0, x: -48 }, { opacity: 1, x: 0, duration: 0.42, stagger: 0.5, ease: "power3.out" }, 15.65);
tl.to("#s4", { opacity: 0, duration: 0.3, ease: "power2.inOut" }, 20.75);

// Scene 5: 21 -> 25.5s (IrisTransition + Counter + 9 Sectors)
tl.fromTo("#s5", { opacity: 1, clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(115% at 50% 50%)", duration: 0.65, ease: "power3.inOut" }, 20.95);
const counterObj = { val: 0 };
tl.to(counterObj, {
  val: 25,
  duration: 1.2,
  ease: "power3.out",
  onUpdate: () => {
    const el = document.getElementById("cnt25");
    if (el) el.textContent = "+" + Math.round(counterObj.val);
  }
}, 21.3);
tl.fromTo(".sector-chip", { opacity: 0, scale: 0.72 }, { opacity: 1, scale: 1, duration: 0.38, stagger: 0.09, ease: "back.out(1.4)" }, 21.8);
tl.to("#s5", { opacity: 0, duration: 0.3, ease: "power2.inOut" }, 25.25);

// Scene 6: 25.5 -> 30s (Reversed Logo + Dual Pure-Black QRs)
tl.fromTo("#s6", { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" }, 25.45);
tl.fromTo("#s6 .kufic-end", { opacity: 0, scale: 0.78 }, { opacity: 1, scale: 1, duration: 0.55, ease: "back.out(1.5)" }, 25.65);
tl.fromTo(".end-phones", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 25.95);
tl.fromTo(["#qr1", "#qr2"], { opacity: 0, y: 34, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.16, ease: "back.out(1.4)" }, 26.25);
tl.fromTo(".loc-line", { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power2.out" }, 26.7);

window.__timelines.raqamkufic = tl;
</script>
</body>
</html>
"""


def main():
    fetch_font()
    make_grain()
    has_raster = maybe_crop_logo_sheet()

    h_wa = make_qr("https://wa.me/249912431693", ASSETS / "qr_whatsapp.png")
    h_loc = make_qr("https://maps.google.com/?q=15.627336,32.532690", ASSETS / "qr_location.png")
    assert h_wa != h_loc, "QR SHA-256 hashes must differ!"

    build_audio()

    if has_raster:
        hero_logo = '<img class="kufic-raster" src="assets/logo_monogram.png" alt="Raqam Logo" />'
    else:
        hero_logo = kufic_svg("#0C172B", "kufic-hero")

    page = (
        HTML_TEMPLATE
        .replace("__HERO_LOGO__", hero_logo)
        .replace("__LOGO_NAVY__", kufic_svg("#0C172B", "kufic-sm"))
        .replace("__LOGO_GOLD__", kufic_svg("#BCA26E", "kufic-sm"))
        .replace("__LOGO_WHITE__", kufic_svg("#F7F4EC", "kufic-sm"))
        .replace("__LOGO_END__", kufic_svg("#F7F4EC", "kufic-end"))
    )

    (OUT / "index.html").write_text(page, encoding="utf-8")
    print("[OK] Wrote experiments/raqam-kufic-brand/index.html")


if __name__ == "__main__":
    main()
