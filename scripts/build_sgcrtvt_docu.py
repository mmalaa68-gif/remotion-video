import subprocess
import urllib.request
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "experiments" / "sgcrtvt-official-docu"
ASSETS = OUT / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)


def fetch_font():
    dest = ASSETS / "Alexandria.ttf"
    if not (dest.exists() and dest.stat().st_size > 100000):
        url = "https://github.com/google/fonts/raw/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf"
        req = urllib.request.Request(url, headers={"User-Agent": "SGCRTVTModern/1.0"})
        dest.write_bytes(urllib.request.urlopen(req, timeout=45).read())
    print(f"[OK] Alexandria.ttf ({dest.stat().st_size:,} B)")


def make_grain():
    rng = np.random.default_rng(2026)
    noise = rng.normal(128, 12, (256, 256)).clip(0, 255).astype(np.uint8)
    Image.fromarray(noise, mode="L").save(ASSETS / "grain.png", "PNG")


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
            print(f"[OK] Clean real seal ready from {name}")
            return True
    return False


def build_audio():
    """Modern 128 BPM tech-broadcast telemetry soundtrack (no AI TTS)."""
    sr = 44100
    dur = 28.0
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    beat = 60.0 / 128.0  # 0.46875s
    rng = np.random.default_rng(128)

    # Clean minimal tech sub-bass drone
    mix = 0.14 * np.sin(2 * np.pi * 55.0 * t) * (0.75 + 0.25 * np.sin(2 * np.pi * t / (beat * 8)))

    # Tight modern 4-on-the-floor pulse + crisp telemetry ticks
    total_beats = int(dur / beat)
    for b in range(total_beats):
        idx = int(b * beat * sr)
        if 2 <= b < total_beats - 4:
            kl = int(0.12 * sr)
            end = min(n, idx + kl)
            lt = np.linspace(0, (end - idx) / sr, end - idx, endpoint=False)
            freq = 140.0 * np.exp(-lt * 30.0) + 48.0
            gain = 0.28 if b % 2 == 0 else 0.14
            mix[idx:end] += gain * np.sin(2 * np.pi * freq * lt) * np.exp(-lt * 22.0)

        # High-precision RF tick on sixteenth/half beat
        if 4 <= b < total_beats - 4:
            oi = idx + int(beat * 0.5 * sr)
            hl = int(0.025 * sr)
            end = min(n, oi + hl)
            if oi < n:
                lt = np.linspace(0, (end - oi) / sr, end - oi, endpoint=False)
                mix[oi:end] += 0.055 * rng.normal(0, 1, end - oi) * np.exp(-lt * 160.0)

    # Crisp synth telemetry blips on scene cuts (0, 4.5, 9.5, 16, 22)
    cuts = [(0.1, 880.0), (4.5, 1046.5), (9.5, 1318.5), (16.0, 987.77), (22.0, 1174.66)]
    for st, f0 in cuts:
        idx = int(st * sr)
        ll = int(0.28 * sr)
        end = min(n, idx + ll)
        lt = np.linspace(0, (end - idx) / sr, end - idx, endpoint=False)
        env = (1.0 - np.exp(-lt * 120.0)) * np.exp(-lt * 10.0)
        mix[idx:end] += 0.14 * np.sin(2 * np.pi * f0 * lt) * env
        # subtle octave shimmer
        mix[idx:end] += 0.06 * np.sin(2 * np.pi * (f0 * 0.5) * lt) * env

    fi, fo = int(0.12 * sr), int(1.4 * sr)
    mix[:fi] *= np.linspace(0, 1, fi)
    mix[-fo:] *= np.linspace(1, 0, fo)
    peak = np.max(np.abs(mix)) + 1e-9
    pcm = ((mix / peak) * 0.88 * 32767).astype(np.int16)

    raw = ASSETS / "audio_raw.wav"
    out = ASSETS / "audio.wav"
    with wave.open(str(raw), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    try:
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(raw), "-af", "loudnorm=I=-14:TP=-1.0:LRA=8", "-ar", "44100", "-ac", "2", str(out)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        raw.unlink(missing_ok=True)
    except Exception:
        raw.replace(out)
    print(f"[OK] audio.wav ({out.stat().st_size:,} B)")


SGCRTVT_VECTOR = """<svg viewBox="0 0 500 500" width="210" height="210" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <path id="topArcM" d="M 88,250 A 162,162 0 1,1 412,250" />
    <path id="botArcM" d="M 105,295 A 150,150 0 0,0 395,295" />
  </defs>
  <circle cx="250" cy="250" r="218" fill="#FFFFFF" stroke="#0B111A" stroke-width="5" />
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
  <text font-family="Alexandria, sans-serif" font-size="25" font-weight="800" fill="#0B111A">
    <textPath href="#topArcM" startOffset="50%" text-anchor="middle">الهيئة العامة السودانية للبث الإذاعي والتلفزيوني</textPath>
  </text>
  <text font-family="Alexandria, sans-serif" font-size="34" font-weight="900" letter-spacing="4" fill="#0B111A">
    <textPath href="#botArcM" startOffset="50%" text-anchor="middle">SGCRTVT</textPath>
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
  html, body {
    width: 1080px; height: 1920px; overflow: hidden;
    background: #060A0F; font-family: 'Alexandria', sans-serif; color: #F4F7FB;
  }
  .ltr { direction: ltr; unicode-bidi: isolate; display: inline-block; }

  #root { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #060A0F; }
  canvas#hudCanvas { position: absolute; inset: 0; width: 1080px; height: 1920px; display: block; z-index: 1; }
  .grain {
    position: absolute; inset: 0; background-image: url('assets/grain.png');
    opacity: 0.08; mix-blend-mode: overlay; pointer-events: none; z-index: 50;
  }

  .scene { position: absolute; inset: 0; z-index: 10; opacity: 0; pointer-events: none; }
  .safe {
    position: absolute; top: 168px; bottom: 232px; left: 72px; right: 72px;
    display: flex; flex-direction: column; justify-content: space-between;
  }

  .pill-live {
    display: inline-flex; align-items: center; gap: 12px;
    border: 1px solid rgba(0,229,160,0.45); background: rgba(0,229,160,0.08);
    padding: 10px 22px; border-radius: 999px; font-size: 22px; font-weight: 700; color: #00E5A0;
    width: fit-content;
  }
  .dot-g { width: 12px; height: 12px; border-radius: 50%; background: #00E5A0; }
  .dot-r { width: 12px; height: 12px; border-radius: 50%; background: #FF3B30; }

  /* Ultra-modern oversized telemetry typography */
  .mega { font-size: 92px; font-weight: 900; line-height: 1.06; letter-spacing: -0.02em; }
  .title { font-size: 62px; font-weight: 800; line-height: 1.15; }
  .mono-sub { font-size: 26px; font-weight: 600; color: #8BA0B8; letter-spacing: 0.06em; }
  .accent { color: #00E5A0; }
  .red { color: #FF3B30; }

  /* Clean 1px Bento Telemetry Grid (Scene 3) */
  .bento {
    display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 26px;
  }
  .cell {
    border: 1px solid rgba(244,247,251,0.16);
    background: rgba(12,18,28,0.72);
    padding: 36px 26px;
  }
  .cell-hi { border-color: rgba(0,229,160,0.65); background: rgba(0,229,160,0.06); }
  .cell-num { font-size: 118px; font-weight: 900; line-height: 0.96; color: #FFFFFF; }
  .cell-unit { font-size: 25px; font-weight: 700; color: #00E5A0; margin-top: 12px; }
  .cell-desc { font-size: 23px; color: #9DB1C7; margin-top: 4px; }

  /* Minimal engineering split (Scene 2) */
  .split-card {
    border: 1px solid rgba(0,229,160,0.55); background: rgba(0,229,160,0.06);
    padding: 32px; margin-bottom: 18px;
  }
  .split-muted {
    border: 1px solid rgba(244,247,251,0.16); background: rgba(12,18,28,0.6);
    padding: 28px 32px;
  }
  .tag-sm { font-size: 21px; font-weight: 700; color: #00E5A0; margin-bottom: 10px; }
  .tag-mut { font-size: 21px; font-weight: 700; color: #8BA0B8; margin-bottom: 10px; }
  .s-name { font-size: 36px; font-weight: 800; margin-bottom: 8px; }
  .s-desc { font-size: 26px; color: #C5D3E2; line-height: 1.45; }

  /* Chips strip (Scene 4) */
  .chip-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 24px; }
  .chip {
    border: 1px solid rgba(244,247,251,0.18); background: rgba(12,18,28,0.75);
    padding: 24px; font-size: 28px; font-weight: 700;
    display: flex; align-items: center; gap: 14px;
  }
  .chip-bar { width: 8px; height: 34px; background: #00E5A0; flex-shrink: 0; }

  /* Closing seal */
  .seal-real { width: 220px; height: 220px; border-radius: 50%; object-fit: cover; box-shadow: 0 0 60px rgba(0,229,160,0.25); }
  .url-btn {
    border: 2px solid #00E5A0; color: #00E5A0; background: rgba(0,229,160,0.08);
    padding: 16px 46px; font-size: 38px; font-weight: 800; border-radius: 999px;
  }
</style>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.7/gsap.min.js"></script>
</head>
<body>
<div id="root" data-composition-id="sgcrtvtmod" data-width="1080" data-height="1920" data-fps="30" data-duration="28">
  <audio id="master-audio" src="assets/audio.wav" data-start="0" data-duration="28"></audio>
  <canvas id="hudCanvas" width="1080" height="1920"></canvas>

  <!-- Scene 1: 0 -> 4.5s Precision Signal Open -->
  <section class="scene" id="s1">
    <div class="safe">
      <div class="pill-live"><span class="dot-r"></span><span class="ltr">SGCRTVT · EST. 2009</span></div>
      <div id="c1">
        <div class="mono-sub ltr" style="margin-bottom:18px;">NATIONAL BROADCAST INFRASTRUCTURE</div>
        <h1 class="mega">هندسة البث<br/><span class="accent">الإذاعي والتلفزيوني</span></h1>
        <p style="font-size:31px;color:#B8C7D8;margin-top:26px;line-height:1.5;">نوصل صوت السودان وصورته إلى كل مدينة وإلى العالم</p>
      </div>
      <div class="mono-sub ltr">OMDURMAN, SUDAN · sgcrtvt.gov.sd</div>
    </div>
  </section>

  <!-- Scene 2: 4.5 -> 9.5s Clean Engineering vs Content Separation -->
  <section class="scene" id="s2">
    <div class="safe">
      <div class="pill-live"><span class="dot-g"></span><span class="ltr">MANDATE // 2009</span></div>
      <div id="c2">
        <h2 class="title" style="margin-bottom:28px;">لا تخلط بين<br/>الجهتين</h2>
        <div class="split-card">
          <div class="tag-sm ltr">01 · SGCRTVT (ENGINEERING)</div>
          <div class="s-name">هيئة البث الإذاعي والتلفزيوني</div>
          <div class="s-desc">محطات الإرسال الأرضية والفضائية · إعادة البث · ترخيص المحطات · الاستشارات الفنية</div>
        </div>
        <div class="split-muted">
          <div class="tag-mut ltr">02 · SNBC (CONTENT)</div>
          <div class="s-name" style="color:#C5D3E2;">هيئة الإذاعة والتلفزيون</div>
          <div class="s-desc">إنتاج البرامج والأخبار والمحتوى الإذاعي والتلفزيوني</div>
        </div>
      </div>
      <div class="mono-sub">تأسست <span class="ltr">2009</span> بموجب المادة <span class="ltr">5</span> من قانون الهيئات العامة <span class="ltr">2003</span></div>
    </div>
  </section>

  <!-- Scene 3: 9.5 -> 16s Live Telemetry Bento Grid -->
  <section class="scene" id="s3">
    <div class="safe">
      <div class="pill-live"><span class="dot-g"></span><span class="ltr">NETWORK TELEMETRY</span></div>
      <div id="c3">
        <h2 class="title">أرقام الشبكة<br/><span class="accent">الرسمية</span></h2>
        <div class="bento">
          <div class="cell cell-hi">
            <div class="cell-num ltr" id="n87">0</div>
            <div class="cell-unit ltr">FM TRANSMITTERS</div>
            <div class="cell-desc">مرسلة إذاعية</div>
          </div>
          <div class="cell">
            <div class="cell-num ltr" id="n21">0</div>
            <div class="cell-unit ltr">TV TRANSMITTERS</div>
            <div class="cell-desc">مرسلة تلفزيونية</div>
          </div>
          <div class="cell">
            <div class="cell-num ltr" id="n3">0</div>
            <div class="cell-unit ltr">EARTH STATIONS</div>
            <div class="cell-desc">محطات أرضية</div>
          </div>
          <div class="cell cell-hi">
            <div class="cell-num ltr" id="n8">0</div>
            <div class="cell-unit ltr">SATELLITES</div>
            <div class="cell-desc">أقمار صناعية</div>
          </div>
        </div>
      </div>
      <div class="mono-sub ltr">SOURCE: sgcrtvt.gov.sd</div>
    </div>
  </section>

  <!-- Scene 4: 16 -> 22s Satellite & Terrestrial Matrix -->
  <section class="scene" id="s4">
    <div class="safe">
      <div class="pill-live"><span class="dot-g"></span><span class="ltr">UPLINK &amp; SPECTRUM</span></div>
      <div id="c4">
        <h2 class="title">من المحطة الأرضية<br/>إلى <span class="accent">المدار</span></h2>
        <div class="chip-row">
          <div class="chip"><span class="chip-bar"></span>عربسات ونايل سات</div>
          <div class="chip"><span class="chip-bar"></span>شبكة FM</div>
          <div class="chip"><span class="chip-bar"></span>موجات MW / SW</div>
          <div class="chip"><span class="chip-bar"></span>إعادة بث أرضي</div>
          <div class="chip"><span class="chip-bar"></span>ترخيص المحطات</div>
          <div class="chip"><span class="chip-bar"></span>دراسات هندسية</div>
        </div>
      </div>
      <div class="mono-sub ltr">TERRESTRIAL + SATELLITE ARCHITECTURE</div>
    </div>
  </section>

  <!-- Scene 5: 22 -> 28s Clean Modern Sign-off -->
  <section class="scene" id="s5">
    <div class="safe" style="align-items:center;text-align:center;">
      <div class="pill-live"><span class="dot-r"></span><span class="ltr">SIGNAL LOCKED · SGCRTVT</span></div>
      <div id="c5" style="display:flex;flex-direction:column;align-items:center;gap:28px;">
        __SEAL__
        <h2 class="title">الهيئة العامة السودانية<br/>للبث الإذاعي والتلفزيوني</h2>
        <div class="url-btn ltr">sgcrtvt.gov.sd</div>
        <div class="mono-sub ltr">info@sgcrtvt.gov.sd · +24912368081</div>
      </div>
      <div class="mono-sub">أم درمان، السودان · © <span class="ltr">2026</span></div>
    </div>
  </section>

  <div class="grain"></div>
</div>

<script>
// Live engineering background canvas: precision grid + FFT spectrum + satellite orbit arcs
const canvas = document.getElementById("hudCanvas");
const ctx = canvas.getContext("2d");
const W = 1080, H = 1920;

function drawHud(t) {
  ctx.clearRect(0, 0, W, H);

  // 1. Hairline technical grid
  ctx.strokeStyle = "rgba(139, 160, 184, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
  }
  for (let y = 0; y <= H; y += 90) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // 2. Subtle sweeping RF radar / orbital arcs
  const cx = 540, cy = 860;
  ctx.save();
  for (let i = 1; i <= 4; i++) {
    const r = i * 170 + ((t * 28) % 170);
    const alpha = Math.max(0, 0.16 * (1 - r / 860));
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(0, 229, 160, ${alpha})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();

  // 3. Animated Satellite Orbit Ellipse (featured prominently in Scene 4 & 1)
  if (t < 5.0 || (t >= 15.5 && t <= 22.5)) {
    const op = t < 5.0 ? 0.55 : 0.72;
    ctx.save();
    ctx.globalAlpha = op;
    ctx.strokeStyle = "rgba(0, 229, 160, 0.35)";
    ctx.setLineDash([10, 10]);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, 540, 410, 140, -0.18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 3 orbiting satellites
    for (let s = 0; s < 3; s++) {
      const ang = t * 0.65 + (s * Math.PI * 2) / 3;
      const lx = Math.cos(ang) * 410;
      const ly = Math.sin(ang) * 140;
      const rot = -0.18;
      const sx = cx + lx * Math.cos(rot) - ly * Math.sin(rot);
      const sy = 540 + lx * Math.sin(rot) + ly * Math.cos(rot);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(cx, 1280);
      ctx.strokeStyle = "rgba(0, 229, 160, 0.18)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx, sy, 8, 0, Math.PI * 2);
      ctx.fillStyle = s === 0 ? "#FF3B30" : "#00E5A0";
      ctx.fill();
    }
    ctx.restore();
  }

  // 4. Bottom live FFT RF Spectrum Analyzer bars (continuous across whole film)
  const bars = 46;
  const barW = 14;
  const gap = (W - 144 - bars * barW) / (bars - 1);
  const baseY = 1790;
  for (let i = 0; i < bars; i++) {
    const wave = Math.abs(Math.sin(t * 4.8 + i * 0.32)) * 0.6 + Math.abs(Math.cos(t * 2.7 - i * 0.18)) * 0.4;
    const h = 10 + wave * 64;
    const x = 72 + i * (barW + gap);
    ctx.fillStyle = i % 9 === 0 ? "rgba(255,59,48,0.65)" : "rgba(0,229,160,0.45)";
    ctx.fillRect(x, baseY - h, barW, h);
  }
}

drawHud(0);

window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });
const clock = { t: 0 };
tl.to(clock, { t: 28, duration: 28, ease: "none", onUpdate: () => drawHud(clock.t) }, 0);

// Scene 1: 0 -> 4.5s
tl.set("#s1", { opacity: 1 }, 0);
tl.fromTo("#c1 > *", { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.42, stagger: 0.1, ease: "expo.out" }, 0.15);

// Scene 2: 4.5 -> 9.5s (sharp modern slide wipe)
tl.set("#s2", { opacity: 1 }, 4.48);
tl.fromTo("#s2", { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.32, ease: "expo.inOut" }, 4.48);
tl.set("#s1", { opacity: 0 }, 4.82);
tl.fromTo("#c2 h2, .split-card, .split-muted", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.38, stagger: 0.12, ease: "expo.out" }, 4.72);

// Scene 3: 9.5 -> 16s (Telemetry Bento + Fast Counters)
tl.set("#s3", { opacity: 1 }, 9.48);
tl.fromTo("#s3", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.32, ease: "expo.inOut" }, 9.48);
tl.set("#s2", { opacity: 0 }, 9.82);
tl.fromTo("#c3 .cell", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.34, stagger: 0.08, ease: "expo.out" }, 9.75);
const cnt = { a: 0, b: 0, c: 0, d: 0 };
tl.to(cnt, {
  a: 87, b: 21, c: 3, d: 8, duration: 1.0, ease: "power3.out",
  onUpdate: () => {
    document.getElementById("n87").textContent = Math.round(cnt.a);
    document.getElementById("n21").textContent = Math.round(cnt.b);
    document.getElementById("n3").textContent = Math.round(cnt.c);
    document.getElementById("n8").textContent = Math.round(cnt.d);
  }
}, 9.85);

// Scene 4: 16 -> 22s (Chips matrix over orbiting satellites)
tl.set("#s4", { opacity: 1 }, 15.98);
tl.fromTo("#s4", { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 0.32, ease: "expo.inOut" }, 15.98);
tl.set("#s3", { opacity: 0 }, 16.32);
tl.fromTo("#c4 .chip", { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.3, stagger: 0.07, ease: "expo.out" }, 16.25);

// Scene 5: 22 -> 28s (Precision sign-off)
tl.set("#s5", { opacity: 1 }, 21.98);
tl.fromTo("#s5", { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(125% at 50% 50%)", duration: 0.42, ease: "expo.inOut" }, 21.98);
tl.set("#s4", { opacity: 0 }, 22.42);
tl.fromTo("#c5 > *", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.36, stagger: 0.09, ease: "expo.out" }, 22.25);

window.__timelines.sgcrtvtmod = tl;
</script>
</body>
</html>
"""


def verify_all_assets():
    required = [ASSETS / "Alexandria.ttf", ASSETS / "grain.png", ASSETS / "audio.wav"]
    for f in required:
        assert f.exists() and f.stat().st_size > 2000, f"MISSING OR EMPTY ASSET: {f}"
    print(f"[VERIFIED] All {len(required)} required assets verified.")


def main():
    fetch_font()
    make_grain()
    has_real = maybe_prepare_real_seal()
    build_audio()
    verify_all_assets()

    seal_html = '<img class="seal-real" src="assets/sgcrtvt_clean.png" alt="SGCRTVT" />' if has_real else SGCRTVT_VECTOR
    (OUT / "index.html").write_text(HTML_TEMPLATE.replace("__SEAL__", seal_html), encoding="utf-8")
    assert (OUT / "index.html").stat().st_size > 3000
    print("[OK] Wrote modern engineering SGCRTVT index.html")


if __name__ == "__main__":
    main()
