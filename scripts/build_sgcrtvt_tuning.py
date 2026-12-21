import subprocess
import urllib.request
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "experiments" / "sgcrtvt-tuning"
ASSETS = OUT / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)


def fetch_font():
    dest = ASSETS / "Alexandria.ttf"
    if dest.exists() and dest.stat().st_size > 100000:
        return
    url = "https://github.com/google/fonts/raw/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf"
    req = urllib.request.Request(url, headers={"User-Agent": "SGCRTVTBuilder/1.0"})
    dest.write_bytes(urllib.request.urlopen(req, timeout=45).read())
    print(f"[OK] Alexandria.ttf ({dest.stat().st_size:,} B)")


def make_grain():
    rng = np.random.default_rng(1962)
    noise = rng.normal(128, 16, (256, 256)).clip(0, 255).astype(np.uint8)
    Image.fromarray(noise, mode="L").save(ASSETS / "grain.png", "PNG")


def maybe_prepare_real_seal() -> bool:
    src = ASSETS / "sgcrtvt_logo.jpg"
    if not src.exists():
        print("[INFO] No sgcrtvt_logo.jpg uploaded yet — using animated vector SGCRTVT seal.")
        return False
    im = Image.open(src).convert("RGBA")
    w, h = im.size
    side = min(w, h)
    # Center square crop slightly tightened to remove diagonal grey studio bg
    cx, cy = w // 2, h // 2
    r = int(side * 0.43)
    crop = im.crop((cx - r, cy - r, cx + r, cy + r))
    mask = Image.new("L", crop.size, 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((2, 2, crop.size[0] - 2, crop.size[1] - 2), fill=255)
    crop.putalpha(mask)
    crop.save(ASSETS / "sgcrtvt_clean.png", "PNG")
    print(f"[OK] Cleaned circular seal -> sgcrtvt_clean.png ({crop.size[0]}x{crop.size[1]})")
    return True


def build_audio():
    sr = 44100
    dur = 20.0
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(765)

    # 1. Authentic AM/SW radio static + heterodyne tuning whistle (0 -> 6.8s)
    static_raw = rng.normal(0, 1, n)
    # Band-limit slightly so it sounds like real AM speaker, not harsh white hiss
    kernel = np.ones(6) / 6.0
    am_noise = np.convolve(static_raw, kernel, mode="same")

    # Fade static cleanly at lock time (6.8s)
    static_env = np.where(t < 6.5, 0.22 * (0.75 + 0.25 * np.sin(2 * np.pi * 1.9 * t)), 0.0)
    fade_lock = (t >= 6.5) & (t < 7.1)
    static_env[fade_lock] = 0.22 * (1.0 - (t[fade_lock] - 6.5) / 0.6) ** 2

    # Sweeping heterodyne whistle crossing zero-beat right at 6.8s
    whistle = np.zeros(n)
    wm = t < 6.85
    wf = 2400.0 * np.abs(np.cos(t[wm] * 0.62)) * (1.0 - (t[wm] / 6.85) ** 2) + 180.0
    whistle[wm] = 0.06 * np.sin(2 * np.pi * np.cumsum(wf) / sr) * (1.0 - np.clip((t[wm] - 6.3) / 0.55, 0, 1))

    mix = am_noise * static_env + whistle

    # 2. Relay lock-in click at t = 6.8s
    c_idx = int(6.8 * sr)
    c_len = int(0.12 * sr)
    ct = np.linspace(0, 0.12, c_len, endpoint=False)
    mix[c_idx:c_idx + c_len] += (
        0.48 * np.sin(2 * np.pi * (190.0 * np.exp(-ct * 35.0) + 55.0) * ct) * np.exp(-ct * 28.0)
        + 0.18 * rng.normal(0, 1, c_len) * np.exp(-ct * 90.0)
    )

    # 3. Clean broadcast chime (classic 3-note warm idents: D4 -> A4 -> D5) starting at 7.05s
    for st, freq, dur_n in [(7.05, 293.66, 2.2), (7.45, 440.00, 2.6), (7.90, 587.33, 3.8)]:
        idx = int(st * sr)
        ln = int(dur_n * sr)
        end = min(n, idx + ln)
        lt = np.linspace(0, (end - idx) / sr, end - idx, endpoint=False)
        env = (1.0 - np.exp(-lt * 45.0)) * np.exp(-lt * 1.15)
        mix[idx:end] += 0.17 * (np.sin(2 * np.pi * freq * lt) + 0.35 * np.sin(2 * np.pi * 2 * freq * lt)) * env

    # 4. Warm deep ON-AIR harmonic bed (7.0 -> 20.0s)
    bed_env = np.clip((t - 6.9) / 1.4, 0, 1) * np.clip((dur - t) / 2.2, 0, 1)
    bed = (
        0.20 * np.sin(2 * np.pi * 73.42 * t)   # D2
        + 0.12 * np.sin(2 * np.pi * 110.00 * t) # A2
        + 0.08 * np.sin(2 * np.pi * 146.83 * t) # D3
    ) * bed_env * (0.85 + 0.15 * np.sin(2 * np.pi * t / 4.5))
    mix += bed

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
            ["ffmpeg", "-y", "-i", str(raw_wav), "-af", "loudnorm=I=-15:TP=-1.2:LRA=10", "-ar", "44100", "-ac", "2", str(out_wav)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        raw_wav.unlink(missing_ok=True)
    except Exception:
        raw_wav.replace(out_wav)
    print(f"[OK] audio.wav ({out_wav.stat().st_size:,} B)")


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
    background: #050814;
    font-family: 'Alexandria', sans-serif;
    color: #F8F8FA;
  }
  .ltr { direction: ltr; unicode-bidi: isolate; display: inline-block; }

  #root {
    position: relative;
    width: 1080px;
    height: 1920px;
    overflow: hidden;
    background: radial-gradient(circle at 50% 45%, #111834 0%, #050814 72%);
  }

  canvas#rfCanvas {
    position: absolute;
    inset: 0;
    width: 1080px;
    height: 1920px;
    display: block;
  }

  .grain {
    position: absolute;
    inset: 0;
    background-image: url('assets/grain.png');
    background-repeat: repeat;
    opacity: 0.11;
    mix-blend-mode: overlay;
    pointer-events: none;
    z-index: 40;
  }

  /* ON AIR Pill */
  .onair-pill {
    position: absolute;
    top: 230px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 14px 36px;
    border-radius: 999px;
    border: 2px solid rgba(255,255,255,0.22);
    background: rgba(5,8,20,0.75);
    font-size: 30px;
    font-weight: 800;
    letter-spacing: 0.16em;
    z-index: 20;
  }
  .air-dot {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #C99A2E;
  }

  /* Seal Stage */
  .seal-wrap {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -56%);
    width: 650px;
    height: 650px;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 15;
    opacity: 0;
  }
  .seal-svg {
    width: 650px;
    height: 650px;
  }
  .seal-real {
    position: absolute;
    width: 620px;
    height: 620px;
    border-radius: 50%;
    object-fit: cover;
    opacity: 0;
    box-shadow: 0 0 80px rgba(46,47,118,0.65);
  }

  /* Closing Typography */
  .closing {
    position: absolute;
    left: 72px;
    right: 72px;
    bottom: 290px;
    text-align: center;
    z-index: 20;
    opacity: 0;
  }
  .c-main {
    font-size: 56px;
    font-weight: 900;
    line-height: 1.24;
    color: #F8F8FA;
    text-shadow: 0 10px 34px rgba(0,0,0,0.75);
  }
  .c-sub {
    font-size: 27px;
    font-weight: 600;
    color: rgba(248,248,250,0.82);
    margin-top: 16px;
  }
  .c-code {
    color: #D62828;
    font-weight: 800;
    letter-spacing: 0.14em;
    margin-top: 10px;
    font-size: 28px;
  }

  /* Tuning Readout (0 -> 7s) */
  .tuner-readout {
    position: absolute;
    left: 72px;
    right: 72px;
    bottom: 430px;
    text-align: center;
    z-index: 18;
  }
  .freq-num {
    font-size: 86px;
    font-weight: 900;
    color: #F8F8FA;
    letter-spacing: 0.04em;
  }
  .freq-lbl {
    font-size: 26px;
    font-weight: 600;
    color: #C99A2E;
    letter-spacing: 0.14em;
    margin-top: 10px;
  }
</style>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.7/gsap.min.js"></script>
</head>
<body>
<div id="root" data-composition-id="sgcrtvt" data-width="1080" data-height="1920" data-fps="30" data-duration="20">
  <audio id="master-audio" src="assets/audio.wav" data-start="0" data-duration="20"></audio>
  <canvas id="rfCanvas" width="1080" height="1920"></canvas>

  <div class="onair-pill" id="onAirPill">
    <span class="air-dot" id="airDot"></span>
    <span class="ltr" id="airText">SEARCHING</span>
  </div>

  <div class="tuner-readout" id="tunerReadout">
    <div class="freq-num ltr" id="freqNum">765.0 kHz</div>
    <div class="freq-lbl ltr" id="freqLbl">NO CARRIER · TUNING</div>
  </div>

  <!-- Vector animated SGCRTVT seal (and optional real photo cross-fade) -->
  <div class="seal-wrap" id="sealWrap">
    <svg class="seal-svg" viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <path id="topArc" d="M 88,250 A 162,162 0 1,1 412,250" />
        <path id="botArc" d="M 105,295 A 150,150 0 0,0 395,295" />
      </defs>

      <!-- White outer ring -->
      <circle id="outerRing" cx="250" cy="250" r="218" fill="#FFFFFF" stroke="#111318" stroke-width="5" />
      <!-- Indigo broadcast inner circle -->
      <circle id="innerCircle" cx="250" cy="250" r="148" fill="#2E2F76" />

      <!-- Stylized white Sudan silhouette inside -->
      <path id="sudanMap" fill="#FFFFFF"
        d="M 186,162 L 268,162 L 288,182 L 308,218 L 328,238 L 318,266 L 296,288 L 302,318 L 282,340 L 252,336 L 236,356 L 214,344 L 194,322 L 176,306 L 166,274 L 176,246 L 174,208 Z" />

      <!-- Red radiating sun (RF signal) -->
      <g id="sunGroup" transform="translate(212,205)">
        <circle r="15" fill="#D62828" />
        <g stroke="#D62828" stroke-width="3.2" stroke-linecap="round">
          <line x1="0" y1="-22" x2="0" y2="-40" />
          <line x1="16" y1="-16" x2="29" y2="-29" />
          <line x1="22" y1="0" x2="40" y2="0" />
          <line x1="16" y1="16" x2="28" y2="28" />
          <line x1="0" y1="22" x2="0" y2="38" />
          <line x1="-16" y1="16" x2="-28" y2="28" />
          <line x1="-22" y1="0" x2="-38" y2="0" />
          <line x1="-16" y1="-16" x2="-29" y2="-29" />
        </g>
      </g>

      <!-- Green engineering gear + transmission tower + curve -->
      <g id="gearGroup" transform="translate(256,288)">
        <circle r="28" fill="none" stroke="#1E7A3C" stroke-width="11" stroke-dasharray="13 9" />
        <circle r="16" fill="#FFFFFF" />
      </g>
      <g id="towerGroup" stroke="#1E7A3C" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M 256,232 L 238,314 M 256,232 L 274,314 M 244,284 L 268,284 M 248,262 L 264,262" />
        <path d="M 206,274 Q 262,258 278,186" stroke-width="5" />
      </g>

      <!-- Outer Arabic title & SGCRTVT -->
      <text font-family="Alexandria, sans-serif" font-size="25" font-weight="800" fill="#111318">
        <textPath href="#topArc" startOffset="50%" text-anchor="middle">الهيئة العامة السودانية للبث الإذاعي والتلفزيوني</textPath>
      </text>
      <text font-family="Alexandria, sans-serif" font-size="34" font-weight="900" letter-spacing="4" fill="#111318">
        <textPath href="#botArc" startOffset="50%" text-anchor="middle">SGCRTVT</textPath>
      </text>
    </svg>
    __REAL_SEAL__
  </div>

  <div class="closing" id="closing">
    <div class="c-main">هنا الإرسال...<br/>صوت السودان وصورته</div>
    <div class="c-sub">الهيئة العامة السودانية للبث الإذاعي والتلفزيوني</div>
    <div class="c-code ltr">SGCRTVT · OMDURMAN</div>
  </div>

  <div class="grain"></div>
</div>

<script>
const canvas = document.getElementById("rfCanvas");
const ctx = canvas.getContext("2d");
const W = 1080, H = 1920;

const freqNum = document.getElementById("freqNum");
const freqLbl = document.getElementById("freqLbl");
const airDot = document.getElementById("airDot");
const airText = document.getElementById("airText");

function pseudoNoise(i, t) {
  return Math.sin(i * 12.9898 + t * 78.233) * Math.sin(i * 4.141 + t * 31.7) * 0.5
       + Math.sin(i * 0.9 + t * 47.0) * 0.5;
}

function renderCanvas(t) {
  ctx.clearRect(0, 0, W, H);

  // Subtle horizontal broadcast grid
  ctx.strokeStyle = "rgba(46, 47, 118, 0.24)";
  ctx.lineWidth = 1;
  for (let y = 260; y < 1660; y += 120) {
    ctx.beginPath();
    ctx.moveTo(60, y);
    ctx.lineTo(W - 60, y);
    ctx.stroke();
  }

  // Phase 1: Live oscilloscope & sweeping dial (0 -> 7.2s)
  const lockFactor = Math.max(0, Math.min(1, (t - 6.3) / 0.55));
  const waveAlpha = t < 9.5 ? 1 : Math.max(0, 1 - (t - 9.5) / 1.5);

  if (waveAlpha > 0.01) {
    const cy = 880;
    ctx.save();
    ctx.globalAlpha = waveAlpha;

    // Dial ruler
    if (t < 7.6) {
      const rulerAlpha = Math.max(0, 1 - Math.max(0, t - 6.9) / 0.7);
      ctx.globalAlpha = rulerAlpha;
      const offset = Math.sin(t * 2.15) * (1 - lockFactor) * 280;
      ctx.strokeStyle = "rgba(248,248,250,0.45)";
      ctx.lineWidth = 3;
      for (let k = -18; k <= 18; k++) {
        const x = W / 2 + k * 42 + offset;
        if (x < 70 || x > W - 70) continue;
        const tall = k % 5 === 0 ? 54 : 24;
        ctx.beginPath();
        ctx.moveTo(x, cy + 250 - tall);
        ctx.lineTo(x, cy + 250);
        ctx.stroke();
      }
      // Fixed center lock needle
      ctx.strokeStyle = lockFactor > 0.7 ? "#D62828" : "#C99A2E";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(W / 2, cy + 170);
      ctx.lineTo(W / 2, cy + 272);
      ctx.stroke();

      // Numeric frequency readout
      const fVal = 765.0 + Math.sin(t * 2.15) * (1 - lockFactor) * 142.5;
      if (lockFactor < 0.85) {
        freqNum.textContent = fVal.toFixed(1) + " kHz";
        freqLbl.textContent = "NO CARRIER · TUNING";
        freqLbl.style.color = "#C99A2E";
        airText.textContent = "SEARCHING";
        airDot.style.background = "#C99A2E";
      } else {
        freqNum.textContent = "765.0 kHz";
        freqLbl.textContent = "SIGNAL LOCKED · ON AIR";
        freqLbl.style.color = "#D62828";
        airText.textContent = "ON AIR";
        airDot.style.background = "#D62828";
      }
    }

    // Oscilloscope waveform
    ctx.globalAlpha = waveAlpha;
    ctx.strokeStyle = lockFactor > 0.65 ? "#D62828" : "#5B8CE8";
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let x = 70; x <= W - 70; x += 6) {
      const nx = (x - W / 2) / (W / 2);
      const env = Math.exp(-nx * nx * 2.2);
      const amp = (1 - lockFactor) * (145 * pseudoNoise(x * 0.12, t)) * env
                + lockFactor * Math.sin(x * 0.045 - t * 18.0) * 62 * env;
      if (x === 70) ctx.moveTo(x, cy + amp);
      else ctx.lineTo(x, cy + amp);
    }
    ctx.stroke();
    ctx.restore();
  } else {
    airText.textContent = "ON AIR";
    airDot.style.background = "#D62828";
  }

  // Phase 2: Radiating RF carrier rings emanating behind the SGCRTVT seal (6.8 -> 20s)
  if (t >= 6.8) {
    const dt = t - 6.8;
    const cy = 840;
    for (let r = 0; r < 4; r++) {
      const prog = ((dt * 0.42 + r * 0.25) % 1);
      const rad = 120 + prog * 540;
      const alpha = (1 - prog) * 0.46;
      ctx.beginPath();
      ctx.arc(W / 2, cy, rad, 0, Math.PI * 2);
      ctx.strokeStyle = r % 2 === 0 ? `rgba(214,40,40,${alpha})` : `rgba(30,122,60,${alpha})`;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }
}

renderCanvas(0);

window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });
const clock = { t: 0 };
tl.to(clock, {
  t: 20,
  duration: 20,
  ease: "none",
  onUpdate: () => renderCanvas(clock.t),
}, 0);

// Hide tuner readout after lock
tl.to("#tunerReadout", { opacity: 0, y: -18, duration: 0.55, ease: "power2.inOut" }, 7.6);

// Reveal SGCRTVT Seal components in sequence
tl.fromTo("#sealWrap", { opacity: 0, scale: 0.72 }, { opacity: 1, scale: 1, duration: 0.85, ease: "back.out(1.4)" }, 7.2);
tl.fromTo("#sudanMap", { opacity: 0, scale: 0.85, transformOrigin: "250px 250px" }, { opacity: 1, scale: 1, duration: 0.7, ease: "power3.out" }, 7.75);
tl.fromTo("#gearGroup", { rotation: 0, transformOrigin: "0px 0px" }, { rotation: 360, duration: 12, ease: "none" }, 7.5);
tl.fromTo("#towerGroup", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, 8.1);
tl.fromTo("#sunGroup", { opacity: 0, scale: 0.3, transformOrigin: "0px 0px" }, { opacity: 1, scale: 1, duration: 0.75, ease: "back.out(1.6)" }, 8.45);
tl.fromTo("#sunGroup line", { opacity: 0.35 }, { opacity: 1, duration: 0.4, stagger: 0.05, yoyo: true, repeat: 6, ease: "sine.inOut" }, 8.8);

// Cross-fade onto real uploaded circular seal if present
tl.to(".seal-real", { opacity: 1, duration: 0.8, ease: "power2.inOut" }, 10.6);

// Closing broadcast caption
tl.fromTo("#closing", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.85, ease: "power3.out" }, 11.4);

window.__timelines.sgcrtvt = tl;
</script>
</body>
</html>
"""


def main():
    fetch_font()
    make_grain()
    build_audio()
    has_real = maybe_prepare_real_seal()
    real_html = '<img class="seal-real" src="assets/sgcrtvt_clean.png" alt="SGCRTVT" />' if has_real else ""
    (OUT / "index.html").write_text(HTML_TEMPLATE.replace("__REAL_SEAL__", real_html), encoding="utf-8")
    print("[OK] Wrote experiments/sgcrtvt-tuning/index.html")


if __name__ == "__main__":
    main()
