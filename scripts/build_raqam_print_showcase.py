import hashlib
import subprocess
import urllib.request
import wave
from pathlib import Path

import numpy as np
import qrcode
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "experiments" / "raqam-print-showcase"
ASSETS = OUT / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)

UA = "RaqamShowcaseBuilder/1.0"


def fetch_font():
    dest = ASSETS / "Alexandria.ttf"
    if dest.exists() and dest.stat().st_size > 100000:
        return
    url = "https://github.com/google/fonts/raw/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf"
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    dest.write_bytes(urllib.request.urlopen(req, timeout=45).read())
    print(f"[OK] Alexandria.ttf ({dest.stat().st_size:,} B)")


def make_grain():
    dest = ASSETS / "grain.png"
    rng = np.random.default_rng(20261221)
    noise = rng.normal(128, 17, (256, 256)).clip(0, 255).astype(np.uint8)
    Image.fromarray(noise, mode="L").save(dest, "PNG")


def make_qr(url: str, dest: Path) -> str:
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


def build_audio():
    sr = 44100
    dur = 24.0
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    beat = 60.0 / 110.0  # 110 BPM

    mix = (
        0.13 * np.sin(2 * np.pi * 55.0 * t) * (0.8 + 0.2 * np.sin(2 * np.pi * t / 4.0))
        + 0.05 * np.sin(2 * np.pi * 82.41 * t + 0.4)
    )

    rng = np.random.default_rng(110)
    total_beats = int(dur / beat)
    for b in range(total_beats):
        tb = b * beat
        idx = int(tb * sr)
        if 1 <= b < total_beats - 4:
            kl = int(0.16 * sr)
            end = min(n, idx + kl)
            lt = np.linspace(0, (end - idx) / sr, end - idx, endpoint=False)
            freq = 122.0 * np.exp(-lt * 24.0) + 46.0
            gain = 0.28 if b % 2 == 0 else 0.16
            mix[idx:end] += gain * np.sin(2 * np.pi * freq * lt) * np.exp(-lt * 19.0)
        if 6 <= b < total_beats - 5:
            oi = idx + int(beat * 0.5 * sr)
            hl = int(0.04 * sr)
            end = min(n, oi + hl)
            if oi < n:
                lt = np.linspace(0, (end - oi) / sr, end - oi, endpoint=False)
                mix[oi:end] += 0.065 * rng.normal(0, 1, end - oi) * np.exp(-lt * 100.0)

    for st, f0 in [(0.1, 220.0), (4.0, 246.94), (8.0, 277.18), (12.0, 220.0), (16.0, 293.66), (20.0, 220.0)]:
        idx = int(st * sr)
        ll = int(1.3 * sr)
        end = min(n, idx + ll)
        lt = np.linspace(0, (end - idx) / sr, end - idx, endpoint=False)
        env = (1.0 - np.exp(-lt * 65.0)) * np.exp(-lt * 2.8)
        tone = np.sin(2 * np.pi * f0 * lt) + 0.4 * np.sin(2 * np.pi * 1.5 * f0 * lt)
        mix[idx:end] += 0.13 * tone * env

    fi = int(0.15 * sr)
    fo = int(1.5 * sr)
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
    print(f"[OK] audio.wav ({out_wav.stat().st_size:,} B)")


def kufic_svg(color: str, cls: str = "kufic") -> str:
    return f'''<svg class="{cls}" viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg" fill="{color}">
  <rect x="88" y="18" width="24" height="22" />
  <rect x="124" y="18" width="24" height="22" />
  <rect x="172" y="54" width="22" height="148" />
  <rect x="84" y="180" width="110" height="22" />
  <rect x="84" y="54" width="76" height="22" />
  <rect x="138" y="54" width="22" height="114" />
  <rect x="62" y="146" width="98" height="22" />
  <rect x="84" y="54" width="22" height="80" />
  <rect x="84" y="112" width="44" height="22" />
  <rect x="26" y="102" width="48" height="22" />
  <rect x="26" y="102" width="22" height="100" />
  <rect x="52" y="102" width="22" height="54" />
</svg>'''


def real_slot_html(idx: int, fallback_html: str) -> str:
    f = ASSETS / f"real_{idx}.jpg"
    if f.exists() and f.stat().st_size > 10000:
        return f'<img class="real-photo" src="assets/real_{idx}.jpg" alt="Print item {idx}" />'
    return fallback_html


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
    background: #0C172B;
    font-family: 'Alexandria', sans-serif;
    color: #F7F4EC;
  }
  .ltr { direction: ltr; unicode-bidi: isolate; display: inline-block; }
  #root { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #0C172B; }
  .scene { position: absolute; inset: 0; overflow: hidden; opacity: 0; }
  .ivory { background: #F7F4EC; color: #0C172B; }
  .navy  { background: #0C172B; color: #F7F4EC; }
  .gold  { background: #BCA26E; color: #0C172B; }

  .grain {
    position: absolute; inset: 0;
    background-image: url('assets/grain.png');
    background-repeat: repeat;
    opacity: 0.11; mix-blend-mode: overlay; pointer-events: none; z-index: 60;
  }
  .grid-lines {
    position: absolute; inset: 0;
    background-image:
      linear-gradient(to right, rgba(143,114,59,0.16) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(143,114,59,0.16) 1px, transparent 1px);
    background-size: 90px 90px;
    pointer-events: none;
  }
  .safe {
    position: absolute; top: 158px; bottom: 228px; left: 76px; right: 76px;
    display: flex; flex-direction: column; justify-content: space-between; z-index: 10;
  }
  .hud {
    display: flex; justify-content: space-between; align-items: center;
    padding-bottom: 18px; border-bottom: 2px solid currentColor;
    font-size: 24px; font-weight: 700; opacity: 0.9;
  }
  .center { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 38px; text-align: center; }
  .kufic-hero { width: 280px; height: 280px; }
  .kufic-end { width: 190px; height: 190px; }

  .h1 { font-size: 80px; font-weight: 900; line-height: 1.15; }
  .h2 { font-size: 62px; font-weight: 900; line-height: 1.2; margin-bottom: 14px; }
  .lead { font-size: 32px; line-height: 1.5; font-weight: 500; opacity: 0.92; }
  .tag-brass { color: #8F723B; font-size: 26px; font-weight: 700; letter-spacing: 0.14em; }
  .tag-gold { color: #BCA26E; font-size: 26px; font-weight: 700; letter-spacing: 0.14em; }

  /* Visual mockup frames */
  .stage-box {
    width: 100%; height: 780px;
    display: flex; align-items: center; justify-content: center;
    position: relative; margin: 18px 0;
  }
  .real-photo { width: 100%; height: 100%; object-fit: cover; border: 3px solid #BCA26E; }

  /* Stationery Mockup (Scene 2) */
  .biz-card-stack { position: relative; width: 760px; height: 520px; }
  .b-card {
    position: absolute; width: 520px; height: 310px; padding: 36px;
    display: flex; flex-direction: column; justify-content: space-between;
    box-shadow: 0 28px 60px rgba(12,23,43,0.22);
  }
  .b-card.dark { background: #0C172B; color: #F7F4EC; top: 0; right: 0; border-right: 10px solid #BCA26E; }
  .b-card.light { background: #FFFFFF; color: #0C172B; bottom: 0; left: 0; border: 2px solid #0C172B; }
  .b-card .mini-kufic { width: 84px; height: 84px; }
  .letterhead-chip {
    position: absolute; bottom: 16px; right: 16px;
    background: #8F723B; color: #F7F4EC; padding: 14px 26px; font-size: 24px; font-weight: 700;
  }

  /* Notebook & Folder Mockup (Scene 3) */
  .notebook-mock {
    width: 470px; height: 640px; background: #0C172B;
    border-right: 18px solid #BCA26E;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 28px;
    box-shadow: 0 36px 80px rgba(0,0,0,0.45);
    position: relative;
  }
  .notebook-band {
    position: absolute; left: 48px; top: 0; bottom: 0; width: 16px; background: #BCA26E;
  }

  /* Packaging Boxes Mockup (Scene 4) */
  .box-cluster { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 24px; width: 100%; height: 560px; align-items: end; }
  .pkg-box {
    background: #0C172B; color: #F7F4EC;
    border-top: 16px solid #BCA26E;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px;
    box-shadow: 0 28px 60px rgba(12,23,43,0.28);
  }
  .pkg-tall { height: 520px; }
  .pkg-short { height: 340px; background: #232529; }

  /* Promo Merch Grid (Scene 5) */
  .merch-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; width: 100%; }
  .merch-card {
    background: #0C172B; color: #F7F4EC; padding: 38px 26px;
    border-bottom: 8px solid #BCA26E;
    display: flex; flex-direction: column; align-items: center; gap: 18px; text-align: center;
  }
  .merch-num { font-size: 30px; font-weight: 800; color: #BCA26E; }
  .merch-lbl { font-size: 34px; font-weight: 800; }
  .merch-sub { font-size: 24px; color: rgba(247,244,236,0.78); }

  /* End Card (Scene 6) */
  .phone-main { font-size: 62px; font-weight: 800; color: #BCA26E; }
  .phone-sec { font-size: 36px; font-weight: 600; color: #F7F4EC; }
  .qr-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; width: 100%; max-width: 720px; }
  .qr-card { background: #FFFFFF; color: #0C172B; padding: 20px; display: flex; flex-direction: column; align-items: center; gap: 12px; }
  .qr-card img { width: 240px; height: 240px; display: block; image-rendering: pixelated; }
  .qr-lbl { font-size: 25px; font-weight: 800; color: #0C172B; }
</style>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.7/gsap.min.js"></script>
</head>
<body>
<div id="root" data-composition-id="raqamshowcase" data-width="1080" data-height="1920" data-fps="30" data-duration="24">
  <audio id="master-audio" src="assets/audio.wav" data-start="0" data-duration="24"></audio>

  <!-- Scene 1: 0–4s Hero -->
  <section class="scene ivory" id="s1">
    <div class="grid-lines"></div>
    <div class="safe">
      <div class="hud"><span>مطبعة رقم · <span class="ltr">2026</span></span><span class="ltr">01 / 06</span></div>
      <div class="center">
        __HERO_LOGO__
        <div>
          <h1 class="h1" id="s1t">مطبوعات تحكي<br/>هوية مؤسستك</h1>
          <div class="tag-brass ltr" style="margin-top:20px;">RAQAM PRINT SHOWCASE</div>
        </div>
      </div>
      <div class="hud" style="border-bottom:none; border-top:2px solid #0C172B; padding-top:18px; padding-bottom:0;">
        <span>الخرطوم بحري</span><span class="ltr">EST. 2001</span>
      </div>
    </div>
  </section>

  <!-- Scene 2: 4–8s Business Cards & Letterheads -->
  <section class="scene ivory" id="s2">
    <div class="safe">
      <div class="hud"><span>الهوية المكتبية</span><span class="ltr">02 / 06</span></div>
      <div>
        <h2 class="h2">كروت الأعمال<br/>وورق المراسلات</h2>
        <p class="lead">ترويسات رسمية، مظاريف، ودعوات وشهادات بتشطيب متقن.</p>
      </div>
      <div class="stage-box">__SLOT_1__</div>
      <div class="tag-brass">طباعة أوفست وديجيتال عالية الدقة</div>
    </div>
  </section>

  <!-- Scene 3: 8–12s Notebooks & Folders -->
  <section class="scene navy" id="s3">
    <div class="safe">
      <div class="hud" style="color:#BCA26E; border-color:rgba(188,162,110,0.45);"><span>المطبوعات الإدارية</span><span class="ltr">03 / 06</span></div>
      <div>
        <h2 class="h2">الدفاتر الرسمية<br/>والفولدرات والكتب</h2>
        <p class="lead">كتب ومجلات، فواتير وإيصالات مرقّمة، وفولدرات مؤسسية.</p>
      </div>
      <div class="stage-box">__SLOT_2__</div>
      <div class="tag-gold">قص وتجليد احترافي</div>
    </div>
  </section>

  <!-- Scene 4: 12–16s Packaging & Boxes -->
  <section class="scene ivory" id="s4">
    <div class="grid-lines"></div>
    <div class="safe">
      <div class="hud"><span>العلب والتغليف</span><span class="ltr">04 / 06</span></div>
      <div>
        <h2 class="h2">تغليف يليق<br/>بقيمة منتجك</h2>
        <p class="lead">علب، استيكرات وليبلات، وحلول تغليف متكاملة بهويتك البصرية.</p>
      </div>
      <div class="stage-box">__SLOT_3__</div>
      <div class="tag-brass">من التصميم حتى التسليم</div>
    </div>
  </section>

  <!-- Scene 5: 16–20s Promo Items, Jerseys & Stamps -->
  <section class="scene gold" id="s5">
    <div class="safe">
      <div class="hud"><span>مطبوعات ترويجية ومخصّصة</span><span class="ltr">05 / 06</span></div>
      <div>
        <h2 class="h2">هدايا، تيشيرتات<br/>وأختام رسمية</h2>
        <p class="lead">كل ما تحتاجه الفرق والفعاليات والمؤسسات في مكان واحد.</p>
      </div>
      <div class="merch-grid">
        <div class="merch-card" id="m1"><div class="merch-num ltr">01</div><div class="merch-lbl">أكواب وهدايا</div><div class="merch-sub">مطبوعات مكتبية وترويجية</div></div>
        <div class="merch-card" id="m2"><div class="merch-num ltr">02</div><div class="merch-lbl">قبعات وبنرات</div><div class="merch-sub">بوسترات ودعاية ميدانية</div></div>
        <div class="merch-card" id="m3"><div class="merch-num ltr">03</div><div class="merch-lbl">تيشيرتات رياضية</div><div class="merch-sub">طباعة وترقيم دقيق</div></div>
        <div class="merch-card" id="m4"><div class="merch-num ltr">04</div><div class="merch-lbl">أختام رسمية</div><div class="merch-sub">تصميم وصناعة ومستلزمات</div></div>
      </div>
      <div style="font-size:26px; font-weight:700; color:#0C172B;">ثقة أكثر من <span class="ltr">+25</span> عميلاً مؤسسياً عبر <span class="ltr">9</span> قطاعات</div>
    </div>
  </section>

  <!-- Scene 6: 20–24s Crisp Dual QR End Card -->
  <section class="scene navy" id="s6">
    <div class="safe">
      <div class="hud" style="color:#BCA26E; border-color:rgba(188,162,110,0.45);"><span>اطلب طباعتك الآن</span><span class="ltr">06 / 06</span></div>
      <div class="center">
        __LOGO_END__
        <div>
          <div class="phone-main ltr">0912431693</div>
          <div class="phone-sec">واتساب واتصال · اتصال: <span class="ltr">0121212414</span></div>
        </div>
        <div class="qr-grid">
          <div class="qr-card" id="qr1"><img src="assets/qr_whatsapp.png" alt="WhatsApp QR" /><div class="qr-lbl">راسلنا واتساب</div></div>
          <div class="qr-card" id="qr2"><img src="assets/qr_location.png" alt="Location QR" /><div class="qr-lbl">موقعنا — بحري</div></div>
        </div>
        <div style="font-size:26px; color:rgba(247,244,236,0.84);">مطبعة رقم · <span class="ltr">RAQAM PRINT</span> · الخرطوم بحري</div>
      </div>
      <div></div>
    </div>
  </section>

  <div class="grain"></div>
</div>

<script>
window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });

// Scene 1: 0 -> 4s
tl.set("#s1", { opacity: 1 }, 0);
tl.fromTo("#s1 .kufic-hero", { opacity: 0, scale: 0.78 }, { opacity: 1, scale: 1, duration: 0.65, ease: "back.out(1.5)" }, 0.1);
tl.fromTo("#s1t", { opacity: 0, y: 26, fontWeight: 200 }, { opacity: 1, y: 0, fontWeight: 900, duration: 0.85, ease: "power3.out" }, 0.45);
tl.fromTo("#s1 .tag-brass", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.55, ease: "power2.out" }, 0.9);

// Scene 2: 4 -> 8s (Opaque wipe — zero ghosting)
tl.fromTo("#s2", { opacity: 1, clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)" }, { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: 0.42, ease: "power3.inOut" }, 3.95);
tl.set("#s1", { opacity: 0 }, 4.4);
tl.fromTo(".b-card.dark", { opacity: 0, x: 70, rotate: -3 }, { opacity: 1, x: 0, rotate: 0, duration: 0.55, ease: "power3.out" }, 4.25);
tl.fromTo(".b-card.light", { opacity: 0, x: -70, rotate: 3 }, { opacity: 1, x: 0, rotate: 0, duration: 0.55, ease: "power3.out" }, 4.45);
tl.fromTo(".letterhead-chip", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 4.75);

// Scene 3: 8 -> 12s
tl.fromTo("#s3", { opacity: 1, clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.42, ease: "power3.inOut" }, 7.95);
tl.set("#s2", { opacity: 0 }, 8.4);
tl.fromTo(".notebook-mock", { opacity: 0, y: 60, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "power3.out" }, 8.25);

// Scene 4: 12 -> 16s
tl.fromTo("#s4", { opacity: 1, clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.42, ease: "power3.inOut" }, 11.95);
tl.set("#s3", { opacity: 0 }, 12.4);
tl.fromTo(".pkg-tall", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }, 12.25);
tl.fromTo(".pkg-short", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }, 12.45);

// Scene 5: 16 -> 20s (IrisTransition)
tl.fromTo("#s5", { opacity: 1, clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(120% at 50% 50%)", duration: 0.45, ease: "power3.inOut" }, 15.95);
tl.set("#s4", { opacity: 0 }, 16.43);
tl.fromTo(["#m1", "#m2", "#m3", "#m4"], { opacity: 0, scale: 0.82 }, { opacity: 1, scale: 1, duration: 0.35, stagger: 0.1, ease: "back.out(1.4)" }, 16.32);

// Scene 6: 20 -> 24s (Crisp fast end-card, holds 3.1s+)
tl.fromTo("#s6", { opacity: 1, clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 0.38, ease: "power3.inOut" }, 19.95);
tl.set("#s5", { opacity: 0 }, 20.36);
tl.fromTo("#s6 .kufic-end", { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.34, ease: "back.out(1.5)" }, 20.12);
tl.fromTo(".phone-main", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.28, ease: "power3.out" }, 20.25);
tl.fromTo(["#qr1", "#qr2"], { opacity: 0, y: 20, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 0.32, stagger: 0.08, ease: "back.out(1.4)" }, 20.38);

window.__timelines.raqamshowcase = tl;
</script>
</body>
</html>
"""


def main():
    fetch_font()
    make_grain()
    h_wa = make_qr("https://wa.me/249912431693", ASSETS / "qr_whatsapp.png")
    h_loc = make_qr("https://maps.google.com/?q=15.627336,32.532690", ASSETS / "qr_location.png")
    assert h_wa != h_loc, "QR hashes must differ!"
    build_audio()

    slot1_fb = f'''<div class="biz-card-stack">
      <div class="b-card dark">
        <div style="display:flex;justify-content:space-between;align-items:center;">{kufic_svg("#BCA26E","mini-kufic")}<span style="font-size:28px;font-weight:800;">مطبعة رقم</span></div>
        <div style="font-size:24px;color:#BCA26E;" class="ltr">RAQAM PRINT · 0912431693</div>
      </div>
      <div class="b-card light">
        <div style="display:flex;justify-content:space-between;align-items:center;">{kufic_svg("#0C172B","mini-kufic")}<span style="font-size:28px;font-weight:800;">مطبعة رقم</span></div>
        <div style="font-size:24px;color:#8F723B;font-weight:700;">الخرطوم بحري · السودان</div>
      </div>
      <div class="letterhead-chip">كروت · ترويسات · مظاريف</div>
    </div>'''

    slot2_fb = f'''<div class="notebook-mock">
      <div class="notebook-band"></div>
      {kufic_svg("#BCA26E","kufic-end")}
      <div style="font-size:38px;font-weight:800;color:#F7F4EC;">مطبعة رقم</div>
      <div style="font-size:24px;color:#BCA26E;" class="ltr">RAQAM PRINT</div>
    </div>'''

    slot3_fb = f'''<div class="box-cluster">
      <div class="pkg-box pkg-tall">{kufic_svg("#BCA26E","kufic-end")}<div style="font-size:32px;font-weight:800;">علب فاخرة</div></div>
      <div class="pkg-box pkg-short">{kufic_svg("#F7F4EC","mini-kufic")}<div style="font-size:28px;font-weight:700;">أكياس وتغليف</div></div>
    </div>'''

    page = (
        HTML_TEMPLATE
        .replace("__HERO_LOGO__", kufic_svg("#0C172B", "kufic-hero"))
        .replace("__LOGO_END__", kufic_svg("#F7F4EC", "kufic-end"))
        .replace("__SLOT_1__", real_slot_html(1, slot1_fb))
        .replace("__SLOT_2__", real_slot_html(2, slot2_fb))
        .replace("__SLOT_3__", real_slot_html(3, slot3_fb))
    )
    (OUT / "index.html").write_text(page, encoding="utf-8")
    print("[OK] Wrote experiments/raqam-print-showcase/index.html")


if __name__ == "__main__":
    main()
