import argparse
import hashlib
import html
import json
import subprocess
import urllib.request
import wave
from pathlib import Path

import numpy as np
import qrcode

ROOT = Path(__file__).resolve().parent.parent
FACTORY = ROOT / "experiments" / "reel-factory"
ASSETS = FACTORY / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)
SR = 48000
TOTAL_S = 18.0
HEADERS = {"User-Agent": "MatbaatRaqamFactory/1.0 (https://github.com/mmalaa68-gif/remotion-video)"}


def ensure_shared_assets():
    font = ASSETS / "Alexandria.ttf"
    if not font.exists():
        url = "https://github.com/google/fonts/raw/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf"
        with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=20) as r:
            font.write_bytes(r.read())
        assert font.stat().st_size > 40_000
        print(f"[FONT OK] Alexandria.ttf ({font.stat().st_size}B)")

    def make_qr(url: str, name: str) -> str:
        p = ASSETS / name
        qr = qrcode.QRCode(version=None, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=12, border=2)
        qr.add_data(url)
        qr.make(fit=True)
        qr.make_image(fill_color="#0F0F12", back_color="#FFFFFF").convert("RGB").save(str(p), format="PNG")
        assert p.stat().st_size > 1500
        return hashlib.sha256(p.read_bytes()).hexdigest()

    wa = make_qr("https://wa.me/249912431693", "qr_whatsapp.png")
    loc = make_qr("https://maps.google.com/?q=15.627336,32.532690", "qr_location.png")
    assert wa != loc
    print("[QR OK] Dual pure-black QRs verified (SHA-256 distinct).")

    master = ASSETS / "master_mix.wav"
    if not master.exists():
        bed = ASSETS / "_bed.wav"
        n = int(SR * TOTAL_S)
        t = np.linspace(0, TOTAL_S, n, endpoint=False, dtype=np.float32)
        beat_s = 0.60  # 100 BPM = 18 frames @ 30fps!
        bp = np.mod(t, beat_s)
        bi = np.floor(t / (beat_s * 4)).astype(np.int32)
        rng = np.random.default_rng(100)
        gate = np.clip((t - 0.15) / 0.4, 0, 1) * np.clip((TOTAL_S - 1.2 - t) / 1.0, 0, 1)
        kp = 2 * np.pi * (46 * bp + (74 / 32) * (1 - np.exp(-bp * 32)))
        kick = np.sin(kp) * np.exp(-bp * 20) * (bp < 0.28) * 0.56 * gate
        sc = 1 - 0.40 * np.exp(-bp * 11) * gate
        roots = np.array([55.00, 65.41, 49.00, 43.65], dtype=np.float32)
        fb = roots[bi % 4]
        bass = (np.sin(2*np.pi*fb*t)*0.82 + np.sin(2*np.pi*fb*2*t)*0.22) * np.exp(-np.mod(t, 0.30) * 5.0) * sc * 0.32
        hp = np.diff(rng.normal(0, 1, n).astype(np.float32), prepend=0)
        hat = hp * np.exp(-np.mod(t + 0.30, beat_s) * 58) * 0.10 * gate
        fade = np.minimum(1, t / 0.5) * np.minimum(1, np.maximum(0, (TOTAL_S - t) / 1.4))
        sig = np.tanh((kick + bass + hat) * 0.96) * fade * 0.85
        pcm = np.clip(np.stack([sig, sig * 0.98], axis=1) * 32767.0, -32767, 32767).astype(np.int16)
        with wave.open(str(bed), "wb") as wf:
            wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes())
        subprocess.run(["ffmpeg", "-y", "-i", str(bed), "-af", "loudnorm=I=-15:TP=-1.2:LRA=9", "-ar", str(SR), "-ac", "2", str(master)], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        bed.unlink(missing_ok=True)
        print("[AUDIO OK] master_mix.wav (18.0s, 100 BPM = 18 frames/beat)")


def build_episode(ep_path: Path):
    ep = json.loads(ep_path.read_text(encoding="utf-8"))
    tpl = (FACTORY / "template.html").read_text(encoding="utf-8")
    pts_html = "\n".join(
        f'<div class="pt" id="pt-{i}">'
        f'<div class="pt-top"><span class="pt-t">{html.escape(pt["title"])}</span>'
        f'<span class="pt-n ltr">{html.escape(pt["num"])}</span></div>'
        f'<div class="pt-d">{html.escape(pt["desc"])}</div></div>'
        for i, pt in enumerate(ep["points"], start=1)
    )
    out_html = (
        tpl.replace("__TITLE__", html.escape(ep["id"]))
        .replace("__ACCENT__", ep["accent"])
        .replace("__BADGE__", html.escape(ep["badge"]))
        .replace("__HOOK_LINE1__", html.escape(ep["hook_line1"]))
        .replace("__HOOK_LINE2__", html.escape(ep["hook_line2"]))
        .replace("__HOOK_SUB__", html.escape(ep["hook_sub"]))
        .replace("__POINTS_HTML__", pts_html)
        .replace("__CTA_TITLE__", html.escape(ep["cta_title"]))
        .replace("__CTA_SUB__", html.escape(ep["cta_sub"]))
    )
    (FACTORY / "index.html").write_text(out_html, encoding="utf-8")
    print(f"[BUILT] {ep['id']} -> experiments/reel-factory/index.html")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--episode", required=True)
    args = ap.parse_args()
    ensure_shared_assets()
    build_episode(Path(args.episode))


if __name__ == "__main__":
    main()
