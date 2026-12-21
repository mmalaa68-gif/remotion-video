import json
import subprocess
import urllib.request
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "experiments" / "raqam-lottie"
ASSETS = OUT / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)


def http_get(url: str, timeout: int = 45) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "RaqamLottieBuilder/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def fetch_deps():
    font = ASSETS / "Alexandria.ttf"
    if not (font.exists() and font.stat().st_size > 100000):
        font.write_bytes(http_get("https://github.com/google/fonts/raw/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf"))
    print(f"[OK] Alexandria.ttf ({font.stat().st_size:,} B)")

    lottie_js = ASSETS / "lottie.min.js"
    if not (lottie_js.exists() and lottie_js.stat().st_size > 100000):
        lottie_js.write_bytes(http_get("https://cdn.jsdelivr.net/npm/lottie-web@5.12.2/build/player/lottie.min.js"))
    print(f"[OK] lottie.min.js ({lottie_js.stat().st_size:,} B)")


def hex_to_rgba(h: str, a: float = 1.0) -> list[float]:
    h = h.lstrip("#")
    return [round(int(h[0:2], 16) / 255.0, 4), round(int(h[2:4], 16) / 255.0, 4), round(int(h[4:6], 16) / 255.0, 4), a]


def kf_ease_out(t0, v0, t1, v1):
    return [
        {
            "t": t0,
            "s": v0,
            "i": {"x": [0.22], "y": [1.0]},
            "o": {"x": [0.16], "y": [0.85]},
        },
        {"t": t1, "s": v1},
    ]


def make_rect_layer(ind: int, name: str, x: float, y: float, w: float, h: float, color_hex: str, start_f: float, offset_x: float, offset_y: float):
    # Scale 220x220 Kufic grid into 660x660 Lottie comp
    S = 3.0
    cx = (x + w / 2.0) * S
    cy = (y + h / 2.0) * S
    sw = w * S
    sh = h * S
    end_f = start_f + 24

    return {
        "ddd": 0,
        "ind": ind,
        "ty": 4,
        "nm": name,
        "sr": 1,
        "ks": {
            "o": {"a": 1, "k": kf_ease_out(start_f, [0], start_f + 10, [100])},
            "r": {"a": 1, "k": kf_ease_out(start_f, [14 if ind % 2 == 0 else -14], end_f, [0])},
            "p": {"a": 1, "k": kf_ease_out(start_f, [cx + offset_x, cy + offset_y, 0], end_f, [cx, cy, 0])},
            "a": {"a": 0, "k": [0, 0, 0]},
            "s": {"a": 1, "k": kf_ease_out(start_f, [45, 45, 100], end_f, [100, 100, 100])},
        },
        "ao": 0,
        "shapes": [
            {
                "ty": "gr",
                "nm": "rect_grp",
                "it": [
                    {"ty": "rc", "d": 1, "s": {"a": 0, "k": [sw, sh]}, "p": {"a": 0, "k": [0, 0]}, "r": {"a": 0, "k": 0}, "nm": "rc"},
                    {"ty": "fl", "c": {"a": 0, "k": hex_to_rgba(color_hex)}, "o": {"a": 0, "k": 100}, "r": 1, "nm": "fl"},
                    {"ty": "tr", "p": {"a": 0, "k": [0, 0]}, "a": {"a": 0, "k": [0, 0]}, "s": {"a": 0, "k": [100, 100]}, "r": {"a": 0, "k": 0}, "o": {"a": 0, "k": 100}},
                ],
            }
        ],
        "ip": 0,
        "op": 420,
        "st": 0,
        "bm": 0,
    }


def build_lottie_json():
    """Generate reusable vector Lottie JSON for the Raqam Square-Kufic logo."""
    blocks = [
        (88, 18, 24, 22, "#BCA26E", -40, -140),
        (124, 18, 24, 22, "#BCA26E", 40, -140),
        (172, 54, 22, 148, "#0C172B", 180, 0),
        (84, 180, 110, 22, "#0C172B", 0, 160),
        (84, 54, 76, 22, "#0C172B", -80, -100),
        (138, 54, 22, 114, "#0C172B", 110, -40),
        (62, 146, 98, 22, "#0C172B", -90, 90),
        (84, 54, 22, 80, "#0C172B", -120, -60),
        (84, 112, 44, 22, "#0C172B", -60, 40),
        (26, 102, 48, 22, "#0C172B", -150, -30),
        (26, 102, 22, 100, "#0C172B", -180, 50),
        (52, 102, 22, 54, "#0C172B", -120, 80),
    ]

    layers = []
    for i, (x, y, w, h, col, ox, oy) in enumerate(blocks):
        layers.append(make_rect_layer(i + 1, f"kufic_{i+1}", x, y, w, h, col, 10 + i * 7, ox, oy))

    # Subtle outer gold registration ring stroke layer
    ring_layer = {
        "ddd": 0,
        "ind": 99,
        "ty": 4,
        "nm": "reg_ring",
        "sr": 1,
        "ks": {
            "o": {"a": 1, "k": kf_ease_out(0, [0], 18, [85])},
            "r": {"a": 1, "k": kf_ease_out(0, [-45], 120, [0])},
            "p": {"a": 0, "k": [330, 330, 0]},
            "a": {"a": 0, "k": [0, 0, 0]},
            "s": {"a": 1, "k": kf_ease_out(0, [82, 82, 100], 38, [100, 100, 100])},
        },
        "ao": 0,
        "shapes": [
            {
                "ty": "gr",
                "nm": "ring_grp",
                "it": [
                    {"ty": "el", "d": 1, "s": {"a": 0, "k": [610, 610]}, "p": {"a": 0, "k": [0, 0]}, "nm": "el"},
                    {"ty": "st", "c": {"a": 0, "k": hex_to_rgba("#BCA26E")}, "o": {"a": 0, "k": 100}, "w": {"a": 0, "k": 3}, "lc": 1, "lj": 1, "nm": "st"},
                    {"ty": "tr", "p": {"a": 0, "k": [0, 0]}, "a": {"a": 0, "k": [0, 0]}, "s": {"a": 0, "k": [100, 100]}, "r": {"a": 0, "k": 0}, "o": {"a": 0, "k": 100}},
                ],
            }
        ],
        "ip": 0,
        "op": 420,
        "st": 0,
        "bm": 0,
    }
    layers.append(ring_layer)

    lottie_doc = {
        "v": "5.12.1",
        "fr": 30,
        "ip": 0,
        "op": 420,
        "w": 660,
        "h": 660,
        "nm": "RaqamKuficBrand",
        "ddd": 0,
        "assets": [],
        "layers": layers,
    }

    dest = ASSETS / "raqam_brand.json"
    dest.write_text(json.dumps(lottie_doc, separators=(",", ":")), encoding="utf-8")
    parsed = json.loads(dest.read_text(encoding="utf-8"))
    assert len(parsed["layers"]) == 13
    print(f"[OK] raqam_brand.json ({dest.stat().st_size:,} B, {len(parsed['layers'])} vector layers)")


def build_audio():
    sr = 44100
    dur = 14.0
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)

    # Light luxury studio bed
    mix = 0.08 * np.sin(2 * np.pi * 110.0 * t) * np.clip(t / 1.2, 0, 1) * np.clip((dur - t) / 1.8, 0, 1)

    # Subtle crisp mechanical snap on each of the 12 Kufic Lottie pieces
    for i in range(12):
        st = (10 + i * 7) / 30.0
        idx = int(st * sr)
        ln = int(0.08 * sr)
        end = min(n, idx + ln)
        lt = np.linspace(0, (end - idx) / sr, end - idx, endpoint=False)
        freq = 360.0 + i * 48.0
        mix[idx:end] += 0.16 * np.sin(2 * np.pi * freq * lt) * np.exp(-lt * 42.0)

    # Warm resolve chord when wordmark settles (~4.2s)
    idx = int(4.2 * sr)
    ln = int(3.2 * sr)
    end = min(n, idx + ln)
    lt = np.linspace(0, (end - idx) / sr, end - idx, endpoint=False)
    env = (1.0 - np.exp(-lt * 30.0)) * np.exp(-lt * 1.4)
    mix[idx:end] += 0.16 * (np.sin(2 * np.pi * 220.0 * lt) + 0.5 * np.sin(2 * np.pi * 329.63 * lt) + 0.3 * np.sin(2 * np.pi * 440.0 * lt)) * env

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
            ["ffmpeg", "-y", "-i", str(raw), "-af", "loudnorm=I=-15:TP=-1.2:LRA=9", "-ar", "44100", "-ac", "2", str(out)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        raw.unlink(missing_ok=True)
    except Exception:
        raw.replace(out)
    print(f"[OK] audio.wav ({out.stat().st_size:,} B)")


HTML = """<!doctype html>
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
    background: #F7F4EC; font-family: 'Alexandria', sans-serif; color: #0C172B;
  }
  .ltr { direction: ltr; unicode-bidi: isolate; display: inline-block; }
  #root { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #F7F4EC; }

  /* Subtle print registration corner marks */
  .reg {
    position: absolute; width: 48px; height: 48px;
    border-color: rgba(143,114,59,0.55); border-style: solid; border-width: 0;
  }
  .reg.tl { top: 150px; left: 70px; border-top-width: 2px; border-left-width: 2px; }
  .reg.tr { top: 150px; right: 70px; border-top-width: 2px; border-right-width: 2px; }
  .reg.bl { bottom: 230px; left: 70px; border-bottom-width: 2px; border-left-width: 2px; }
  .reg.br { bottom: 230px; right: 70px; border-bottom-width: 2px; border-right-width: 2px; }

  .stage {
    position: absolute; inset: 0;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 0 72px; gap: 38px;
  }
  #lottieBox { width: 580px; height: 580px; }

  .wordmark { text-align: center; opacity: 0; }
  .w-ar { font-size: 98px; font-weight: 900; line-height: 1.06; color: #0C172B; }
  .w-en { font-size: 38px; font-weight: 700; letter-spacing: 0.22em; color: #8F723B; margin-top: 10px; }

  /* Crisp CMYK press proof strip */
  .cmyk-bar {
    display: flex; gap: 18px; align-items: center; margin-top: 8px;
  }
  .dot { width: 22px; height: 22px; border-radius: 50%; opacity: 0; }
  .c { background: #009FE3; }
  .m { background: #E6007E; }
  .y { background: #F2C900; }
  .k { background: #0C172B; }

  .contact {
    position: absolute; bottom: 270px; left: 72px; right: 72px;
    text-align: center; opacity: 0;
  }
  .c-main { font-size: 36px; font-weight: 800; color: #0C172B; }
  .c-sub { font-size: 26px; font-weight: 600; color: #545B66; margin-top: 8px; }
</style>
<script src="assets/lottie.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.7/gsap.min.js"></script>
</head>
<body>
<div id="root" data-composition-id="raqamlottie" data-width="1080" data-height="1920" data-fps="30" data-duration="14">
  <audio id="master-audio" src="assets/audio.wav" data-start="0" data-duration="14"></audio>

  <div class="reg tl"></div><div class="reg tr"></div>
  <div class="reg bl"></div><div class="reg br"></div>

  <div class="stage">
    <div id="lottieBox"></div>
    <div class="wordmark" id="wm">
      <div class="w-ar">مطبعة رقم</div>
      <div class="w-en ltr">RAQAM PRINT</div>
    </div>
    <div class="cmyk-bar">
      <div class="dot c"></div>
      <div class="dot m"></div>
      <div class="dot y"></div>
      <div class="dot k"></div>
    </div>
  </div>

  <div class="contact" id="ct">
    <div class="c-main">الخرطوم بحري · <span class="ltr">0912431693</span></div>
    <div class="c-sub">واتساب واتصال · اتصال مباشر: <span class="ltr">0121212414</span></div>
  </div>
</div>

<script>
const anim = lottie.loadAnimation({
  container: document.getElementById("lottieBox"),
  renderer: "svg",
  loop: false,
  autoplay: false,
  path: "assets/raqam_brand.json",
});

window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });
const clock = { f: 0 };

// Drive Lottie deterministically frame-by-frame (0 -> 419 @ 30fps = 14s)
tl.to(clock, {
  f: 419,
  duration: 14,
  ease: "none",
  onUpdate: () => {
    anim.goToAndStop(Math.round(clock.f), true);
  },
}, 0);

tl.fromTo(".reg", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.45, stagger: 0.06, ease: "expo.out" }, 0.1);
tl.fromTo("#wm", { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.75, ease: "expo.out" }, 3.8);
tl.fromTo(".dot", { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.35, stagger: 0.1, ease: "back.out(2)" }, 4.6);
tl.fromTo("#ct", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" }, 6.0);

window.__timelines.raqamlottie = tl;
</script>
</body>
</html>
"""


def verify_all_assets():
    required = [
        ASSETS / "Alexandria.ttf",
        ASSETS / "lottie.min.js",
        ASSETS / "raqam_brand.json",
        ASSETS / "audio.wav",
    ]
    for f in required:
        assert f.exists() and f.stat().st_size > 1500, f"MISSING OR EMPTY ASSET: {f}"
    print(f"[VERIFIED] All {len(required)} required assets verified.")


def main():
    fetch_deps()
    build_lottie_json()
    build_audio()
    verify_all_assets()
    (OUT / "index.html").write_text(HTML, encoding="utf-8")
    assert (OUT / "index.html").stat().st_size > 2000
    print("[OK] Wrote experiments/raqam-lottie/index.html")


if __name__ == "__main__":
    main()
