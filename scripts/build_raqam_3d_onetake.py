import subprocess
import urllib.request
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "experiments" / "raqam-3d-onetake"
ASSETS = OUT / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)


def fetch_font():
    dest = ASSETS / "Alexandria.ttf"
    if dest.exists() and dest.stat().st_size > 100000:
        return
    url = "https://github.com/google/fonts/raw/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf"
    req = urllib.request.Request(url, headers={"User-Agent": "Raqam3DBuilder/1.0"})
    dest.write_bytes(urllib.request.urlopen(req, timeout=45).read())
    print(f"[OK] Alexandria.ttf ({dest.stat().st_size:,} B)")


def fetch_three():
    dest = ASSETS / "three.min.js"
    if dest.exists() and dest.stat().st_size > 400000:
        return
    # UMD build for deterministic local load (no CDN latency inside headless Chromium)
    url = "https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js"
    req = urllib.request.Request(url, headers={"User-Agent": "Raqam3DBuilder/1.0"})
    dest.write_bytes(urllib.request.urlopen(req, timeout=60).read())
    print(f"[OK] three.min.js ({dest.stat().st_size:,} B)")


def build_audio():
    sr = 44100
    dur = 15.0
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(303)

    # Deep cinematic sub pad (D1/A1/D2)
    swell = np.clip(t / 3.5, 0, 1) * (0.78 + 0.22 * np.sin(2 * np.pi * t / 5.0))
    mix = (
        0.22 * np.sin(2 * np.pi * 55.0 * t)
        + 0.14 * np.sin(2 * np.pi * 82.41 * t + 0.3)
        + 0.08 * np.sin(2 * np.pi * 110.0 * t + 0.7)
    ) * swell

    # Rising tension sweep before lock-in at t=6.2s
    rise_mask = (t >= 1.5) & (t <= 6.2)
    rt = (t[rise_mask] - 1.5) / 4.7
    rise_freq = 70.0 * (2.6 ** rt)
    mix[rise_mask] += 0.09 * np.sin(2 * np.pi * rise_freq * t[rise_mask]) * (rt ** 2)

    # Crisp metallic lock-in impact at t=6.2s when Kufic pieces snap together
    idx = int(6.2 * sr)
    ll = int(2.2 * sr)
    end = min(n, idx + ll)
    lt = np.linspace(0, (end - idx) / sr, end - idx, endpoint=False)
    impact = (
        0.48 * np.sin(2 * np.pi * (120.0 * np.exp(-lt * 18.0) + 42.0) * lt) * np.exp(-lt * 5.0)
        + 0.16 * np.sin(2 * np.pi * 440.0 * lt) * np.exp(-lt * 2.2)
        + 0.10 * np.sin(2 * np.pi * 659.25 * lt) * np.exp(-lt * 2.6)
        + 0.08 * rng.normal(0, 1, end - idx) * np.exp(-lt * 40.0)
    )
    mix[idx:end] += impact

    # Soft shimmer chord on wordmark reveal at t=8.5s
    s_idx = int(8.5 * sr)
    sl = int(3.0 * sr)
    s_end = min(n, s_idx + sl)
    st = np.linspace(0, (s_end - s_idx) / sr, s_end - s_idx, endpoint=False)
    senv = (1.0 - np.exp(-st * 18.0)) * np.exp(-st * 1.4)
    mix[s_idx:s_end] += 0.11 * (np.sin(2 * np.pi * 220.0 * st) + 0.6 * np.sin(2 * np.pi * 329.63 * st) + 0.4 * np.sin(2 * np.pi * 440.0 * st)) * senv

    fi = int(0.4 * sr)
    fo = int(2.0 * sr)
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
    width: 1080px;
    height: 1920px;
    overflow: hidden;
    background: #070E1A;
    font-family: 'Alexandria', sans-serif;
    color: #F7F4EC;
  }
  .ltr { direction: ltr; unicode-bidi: isolate; display: inline-block; }
  #root { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #070E1A; }
  canvas#gl {
    position: absolute;
    inset: 0;
    width: 1080px;
    height: 1920px;
    display: block;
  }
  .vignette {
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 50% 44%, rgba(7,14,26,0) 35%, rgba(4,8,16,0.72) 100%);
    pointer-events: none;
  }
  .overlay-title {
    position: absolute;
    left: 72px;
    right: 72px;
    bottom: 430px;
    text-align: center;
    opacity: 0;
    pointer-events: none;
  }
  .brand-ar {
    font-size: 92px;
    font-weight: 900;
    color: #F7F4EC;
    text-shadow: 0 12px 42px rgba(0,0,0,0.65);
    line-height: 1.08;
  }
  .brand-en {
    font-size: 38px;
    font-weight: 600;
    letter-spacing: 0.24em;
    color: #BCA26E;
    margin-top: 12px;
  }
  .overlay-contact {
    position: absolute;
    left: 72px;
    right: 72px;
    bottom: 245px;
    text-align: center;
    opacity: 0;
    pointer-events: none;
  }
  .c-line {
    font-size: 36px;
    font-weight: 700;
    color: #F7F4EC;
  }
  .c-sub {
    font-size: 27px;
    font-weight: 500;
    color: rgba(247,244,236,0.78);
    margin-top: 10px;
  }
</style>
<script src="assets/three.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.7/gsap.min.js"></script>
</head>
<body>
<div id="root" data-composition-id="raqam3d" data-width="1080" data-height="1920" data-fps="30" data-duration="15">
  <audio id="master-audio" src="assets/audio.wav" data-start="0" data-duration="15"></audio>
  <canvas id="gl" width="1080" height="1920"></canvas>
  <div class="vignette"></div>

  <div class="overlay-title" id="titleWrap">
    <div class="brand-ar">مطبعة رقم</div>
    <div class="brand-en ltr">RAQAM PRINT</div>
  </div>

  <div class="overlay-contact" id="contactWrap">
    <div class="c-line">الخرطوم بحري · <span class="ltr" style="color:#BCA26E;">0912431693</span></div>
    <div class="c-sub">واتساب واتصال · اتصال مباشر: <span class="ltr">0121212414</span></div>
  </div>
</div>

<script>
const W = 1080, H = 1920;
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;

const scene = new THREE.Scene();
scene.background = new THREE.Color("#070E1A");
scene.fog = new THREE.FogExp2("#070E1A", 0.032);

const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 100);

// Studio lighting for metallic brass Kufic logo
scene.add(new THREE.AmbientLight("#1E2D45", 1.1));
const keyLight = new THREE.DirectionalLight("#FFE7B8", 2.8);
keyLight.position.set(6, 9, 10);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight("#4C78B8", 1.8);
rimLight.position.set(-8, 4, -6);
scene.add(rimLight);

const sweepLight = new THREE.PointLight("#E6C682", 4.5, 22);
sweepLight.position.set(0, 2, 5);
scene.add(sweepLight);

const goldMat = new THREE.MeshStandardMaterial({
  color: "#C6AA72",
  metalness: 0.86,
  roughness: 0.22,
});

// Exact 12 geometric blocks of the Square-Kufic "رقم" logo (SVG 220x220 mapped to 3D world)
const rawBlocks = [
  [88, 18, 24, 22], [124, 18, 24, 22],
  [172, 54, 22, 148], [84, 180, 110, 22],
  [84, 54, 76, 22], [138, 54, 22, 114],
  [62, 146, 98, 22], [84, 54, 22, 80],
  [84, 112, 44, 22], [26, 102, 48, 22],
  [26, 102, 22, 100], [52, 102, 22, 54],
];

const logoGroup = new THREE.Group();
logoGroup.position.set(0, 0.9, 0);
scene.add(logoGroup);

const pieces = [];
const scale = 0.024;
rawBlocks.forEach(([x, y, w, h], i) => {
  const geo = new THREE.BoxGeometry(w * scale, h * scale, 0.62);
  const mesh = new THREE.Mesh(geo, goldMat);
  const tx = ((x + w / 2) - 110) * scale;
  const ty = (110 - (y + h / 2)) * scale;
  const tz = 0;

  // Deterministic scattered start positions around the camera axis
  const angle = (i / rawBlocks.length) * Math.PI * 2 + 0.4;
  const rad = 3.2 + (i % 3) * 1.15;
  const sx = tx + Math.cos(angle) * rad;
  const sy = ty + Math.sin(angle) * rad * 0.7;
  const sz = (i % 2 === 0 ? 1 : -1) * (2.6 + (i % 4) * 0.8);
  const srx = (i % 2 === 0 ? 1 : -1) * 1.4;
  const sry = (i % 3 - 1) * 1.6;

  mesh.position.set(sx, sy, sz);
  logoGroup.add(mesh);
  pieces.push({ mesh, tx, ty, tz, sx, sy, sz, srx, sry, delay: i * 0.08 });
});

// Floating ivory architectural paper sheets for depth parallax
const paperMat = new THREE.MeshStandardMaterial({
  color: "#F3EEE2",
  roughness: 0.78,
  metalness: 0.05,
  side: THREE.DoubleSide,
  transparent: true,
  opacity: 0.24,
});
const papers = [];
for (let i = 0; i < 9; i++) {
  const pGeo = new THREE.PlaneGeometry(2.6, 3.6);
  const pm = new THREE.Mesh(pGeo, paperMat);
  const ang = (i / 9) * Math.PI * 2;
  const r = 5.6 + (i % 3) * 1.5;
  pm.userData = { ang, r, y0: (i - 4) * 0.9, speed: (i % 2 === 0 ? 1 : -1) * 0.06 };
  scene.add(pm);
  papers.push(pm);
}

// Golden ink dust particles
const pCount = 260;
const pPos = new Float32Array(pCount * 3);
for (let i = 0; i < pCount; i++) {
  const a = i * 2.39996;
  const rad = 1.6 + ((i * 7) % 100) / 11;
  pPos[i * 3] = Math.cos(a) * rad;
  pPos[i * 3 + 1] = (((i * 19) % 100) / 100 - 0.5) * 14;
  pPos[i * 3 + 2] = Math.sin(a) * rad;
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
const dustMat = new THREE.PointsMaterial({ color: "#DFC183", size: 0.055, transparent: true, opacity: 0.72 });
const dust = new THREE.Points(dustGeo, dustMat);
scene.add(dust);

const easeOutCubic = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
const easeInOutCubic = (x) => {
  x = Math.max(0, Math.min(1, x));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

function renderAt(timeSec) {
  // 1. Pieces fly inward & snap precisely at t ~ 6.2s
  pieces.forEach((p) => {
    const local = (timeSec - 0.5 - p.delay) / 4.8;
    const e = easeInOutCubic(local);
    p.mesh.position.set(
      p.sx + (p.tx - p.sx) * e,
      p.sy + (p.ty - p.sy) * e,
      p.sz + (p.tz - p.sz) * e
    );
    p.mesh.rotation.set(p.srx * (1 - e), p.sry * (1 - e), 0);
  });

  // 2. One continuous unbroken camera shot (orbit -> pull back -> settle hero -> subtle breathe)
  const pull = easeOutCubic(timeSec / 8.8);
  const orbitAngle = (1 - pull) * 1.15 + Math.sin(timeSec * 0.42) * 0.06 * pull;
  const dist = 5.4 + 6.9 * pull + (timeSec > 8.8 ? Math.sin((timeSec - 8.8) * 0.5) * 0.25 : 0);
  const camY = 1.6 * (1 - pull) + 0.55;
  camera.position.set(Math.sin(orbitAngle) * dist, camY, Math.cos(orbitAngle) * dist);
  camera.lookAt(0, 0.25, 0);

  // Subtle hero tilt after lock
  logoGroup.rotation.y = Math.sin(timeSec * 0.48) * 0.14;
  logoGroup.rotation.x = Math.cos(timeSec * 0.35) * 0.05;

  // Sweep highlight across brass surface
  sweepLight.position.set(Math.sin(timeSec * 0.9) * 6.5, 2.2 + Math.cos(timeSec * 0.7) * 1.6, 4.8);

  // Papers & dust drift smoothly
  papers.forEach((pm) => {
    const d = pm.userData;
    const a = d.ang + timeSec * d.speed;
    pm.position.set(Math.cos(a) * d.r, d.y0 + Math.sin(timeSec * 0.5 + d.ang) * 0.35, Math.sin(a) * d.r - 3.5);
    pm.rotation.set(0.2 * Math.sin(timeSec * 0.4 + d.ang), a + Math.PI / 2, 0.12);
  });
  dust.rotation.y = timeSec * 0.05;

  renderer.render(scene, camera);
}

renderAt(0);

window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });
const clock = { t: 0 };
tl.to(clock, {
  t: 15,
  duration: 15,
  ease: "none",
  onUpdate: () => renderAt(clock.t),
}, 0);

tl.fromTo("#titleWrap", { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.95, ease: "power3.out" }, 7.6);
tl.fromTo("#contactWrap", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, 9.8);

window.__timelines.raqam3d = tl;
</script>
</body>
</html>
"""


def main():
    fetch_font()
    fetch_three()
    build_audio()
    (OUT / "index.html").write_text(HTML, encoding="utf-8")
    print("[OK] Wrote experiments/raqam-3d-onetake/index.html")


if __name__ == "__main__":
    main()
