import subprocess
import urllib.request
import wave
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "experiments" / "raqam-whatsapp-chat"
ASSETS = OUT / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)


def fetch_font():
    dest = ASSETS / "Alexandria.ttf"
    if dest.exists() and dest.stat().st_size > 100000:
        return
    url = "https://github.com/google/fonts/raw/main/ofl/alexandria/Alexandria%5Bwght%5D.ttf"
    req = urllib.request.Request(url, headers={"User-Agent": "RaqamChatBuilder/1.0"})
    dest.write_bytes(urllib.request.urlopen(req, timeout=45).read())
    print(f"[OK] Alexandria.ttf ({dest.stat().st_size:,} B)")


def make_wallpaper():
    # Subtle WhatsApp-style dark doodle-dot texture
    w, h = 240, 240
    arr = np.full((h, w, 3), [11, 20, 26], dtype=np.uint8)
    rng = np.random.default_rng(77)
    for _ in range(95):
        y = int(rng.integers(4, h - 4))
        x = int(rng.integers(4, w - 4))
        r = int(rng.integers(1, 3))
        arr[y - r:y + r, x - r:x + r] = [20, 34, 42]
    Image.fromarray(arr, mode="RGB").save(ASSETS / "wa_bg.png", "PNG")


def add_pop(buf: np.ndarray, sr: int, start_s: float, f0: float, f1: float, dur_s: float = 0.085, gain: float = 0.34):
    idx = int(start_s * sr)
    ln = int(dur_s * sr)
    end = min(len(buf), idx + ln)
    if idx >= len(buf) or end <= idx:
        return
    lt = np.linspace(0, (end - idx) / sr, end - idx, endpoint=False)
    freq = f0 + (f1 - f0) * (lt / dur_s)
    env = (1.0 - np.exp(-lt * 160.0)) * np.exp(-lt * 34.0)
    buf[idx:end] += gain * np.sin(2 * np.pi * freq * lt) * env


def add_typing_clicks(buf: np.ndarray, sr: int, start_s: float, end_s: float, rng):
    t = start_s
    while t < end_s:
        idx = int(t * sr)
        ln = int(0.016 * sr)
        stop = min(len(buf), idx + ln)
        if stop > idx:
            lt = np.linspace(0, (stop - idx) / sr, stop - idx, endpoint=False)
            click = rng.normal(0, 1, stop - idx) * np.exp(-lt * 210.0)
            buf[idx:stop] += 0.06 * click
        t += float(rng.uniform(0.09, 0.16))


def build_audio():
    sr = 44100
    dur = 17.0
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(2026)

    # Very light modern lo-fi pulse underneath so the clip feels alive
    mix = 0.045 * np.sin(2 * np.pi * 65.41 * t) * (0.7 + 0.3 * np.sin(2 * np.pi * t / 2.2))

    # Typing bursts
    add_typing_clicks(mix, sr, 0.25, 0.95, rng)
    add_typing_clicks(mix, sr, 2.55, 3.35, rng)
    add_typing_clicks(mix, sr, 6.25, 7.05, rng)
    add_typing_clicks(mix, sr, 10.65, 11.25, rng)

    # Incoming client pops (lower warm blip)
    for st in [1.0, 5.1, 9.6, 12.6]:
        add_pop(mix, sr, st, 420.0, 620.0, 0.09, 0.36)

    # Outgoing Raqam send chimes (clean crisp double-note)
    for st in [3.4, 7.1, 11.3, 13.7]:
        add_pop(mix, sr, st, 680.0, 880.0, 0.075, 0.30)
        add_pop(mix, sr, st + 0.055, 880.0, 1040.0, 0.09, 0.20)

    # Subtle tap confirmation at end
    add_pop(mix, sr, 15.1, 520.0, 780.0, 0.12, 0.28)

    # Soft fade out
    fo = int(0.8 * sr)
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


KUFIC_AVATAR = '''<svg viewBox="0 0 220 220" width="58" height="58" xmlns="http://www.w3.org/2000/svg" fill="#F7F4EC">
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

HTML = f"""<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=1080, height=1920, initial-scale=1.0" />
<style>
  @font-face {{
    font-family: 'Alexandria';
    src: url('assets/Alexandria.ttf') format('truetype');
    font-weight: 100 900;
    font-display: block;
  }}
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  html, body {{
    width: 1080px;
    height: 1920px;
    overflow: hidden;
    background: #070E13;
    font-family: 'Alexandria', sans-serif;
    color: #E9EDEF;
  }}
  .ltr {{ direction: ltr; unicode-bidi: isolate; display: inline-block; }}

  #root {{
    position: relative;
    width: 1080px;
    height: 1920px;
    overflow: hidden;
    background: #0B141A url('assets/wa_bg.png') repeat;
  }}

  /* WhatsApp Top Header (kept safely inside Reels top zone) */
  .wa-header {{
    position: absolute;
    top: 148px;
    left: 44px;
    right: 44px;
    height: 124px;
    background: #1F2C34;
    border-radius: 26px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 28px;
    box-shadow: 0 12px 30px rgba(0,0,0,0.38);
    z-index: 20;
  }}
  .wa-profile {{ display: flex; align-items: center; gap: 20px; }}
  .wa-avatar {{
    width: 82px; height: 82px; border-radius: 50%;
    background: #0C172B; border: 3px solid #BCA26E;
    display: flex; align-items: center; justify-content: center;
  }}
  .wa-name {{ font-size: 36px; font-weight: 800; color: #E9EDEF; display: flex; align-items: center; gap: 10px; }}
  .verified {{
    display: inline-flex; width: 30px; height: 30px; border-radius: 50%;
    background: #00A884; color: #0B141A; font-size: 20px; font-weight: 900;
    align-items: center; justify-content: center;
  }}
  .wa-status {{ font-size: 24px; color: #00A884; margin-top: 4px; font-weight: 600; }}
  .wa-call {{
    width: 64px; height: 64px; border-radius: 50%; background: rgba(0,168,132,0.16);
    display: flex; align-items: center; justify-content: center;
    font-size: 32px; color: #00A884;
  }}

  /* Chat viewport */
  .chat-viewport {{
    position: absolute;
    top: 296px;
    bottom: 344px;
    left: 44px;
    right: 44px;
    overflow: hidden;
  }}
  #chatTrack {{
    display: flex;
    flex-direction: column;
    gap: 24px;
    padding: 18px 8px 40px 8px;
  }}

  .day-chip {{
    align-self: center;
    background: #182229;
    color: #8696A0;
    font-size: 23px;
    font-weight: 600;
    padding: 10px 26px;
    border-radius: 16px;
    margin-bottom: 6px;
  }}

  .msg {{
    max-width: 82%;
    padding: 22px 28px 16px 28px;
    border-radius: 26px;
    font-size: 34px;
    line-height: 1.48;
    font-weight: 500;
    box-shadow: 0 8px 20px rgba(0,0,0,0.25);
    opacity: 0;
  }}
  /* Client incoming (left side visually) */
  .in {{
    align-self: flex-end;
    background: #202C33;
    color: #E9EDEF;
    border-bottom-left-radius: 8px;
  }}
  /* Raqam outgoing (right side visually) */
  .out {{
    align-self: flex-start;
    background: #005C4B;
    color: #F4FAF8;
    border-bottom-right-radius: 8px;
  }}

  .meta {{
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 8px;
    font-size: 21px;
    color: rgba(233,237,239,0.68);
    margin-top: 8px;
  }}
  .ticks {{ color: #53BDEB; font-size: 22px; font-weight: 800; }}

  /* Typing pill */
  .typing {{
    align-self: flex-start;
    background: #005C4B;
    padding: 20px 28px;
    border-radius: 26px;
    border-bottom-right-radius: 8px;
    display: flex;
    gap: 10px;
    opacity: 0;
    position: absolute;
    z-index: 5;
  }}
  .dot {{
    width: 16px; height: 16px; border-radius: 50%; background: #B8E6DC;
  }}

  /* 2x2 Service attachment inside Raqam bubble */
  .svc-grid {{
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-top: 14px;
  }}
  .svc-chip {{
    background: rgba(11,20,26,0.34);
    border: 1.5px solid rgba(188,162,110,0.55);
    border-radius: 16px;
    padding: 16px 14px;
    font-size: 26px;
    font-weight: 700;
    text-align: center;
    color: #F7F4EC;
  }}

  /* Location & phone card bubble */
  .loc-card {{
    background: #0C172B;
    border: 2px solid #BCA26E;
    border-radius: 20px;
    padding: 22px 24px;
    margin-top: 12px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }}
  .loc-title {{ font-size: 28px; font-weight: 800; color: #BCA26E; }}
  .loc-phone {{ font-size: 46px; font-weight: 900; color: #FFFFFF; }}
  .loc-sub {{ font-size: 25px; color: rgba(247,244,236,0.85); }}

  /* Bottom CTA Input Bar (safely above Reels bottom UI) */
  .wa-input {{
    position: absolute;
    bottom: 220px;
    left: 44px;
    right: 44px;
    height: 104px;
    display: flex;
    align-items: center;
    gap: 16px;
    z-index: 20;
  }}
  .input-pill {{
    flex: 1;
    height: 100%;
    background: #2A3942;
    border-radius: 52px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 34px;
    font-size: 30px;
    color: #E9EDEF;
    font-weight: 600;
    border: 2px solid rgba(188,162,110,0.55);
  }}
  .send-btn {{
    width: 104px; height: 104px; border-radius: 50%;
    background: #00A884; color: #0B141A;
    display: flex; align-items: center; justify-content: center;
    font-size: 44px; font-weight: 900;
    box-shadow: 0 10px 26px rgba(0,168,132,0.45);
  }}
</style>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.7/gsap.min.js"></script>
</head>
<body>
<div id="root" data-composition-id="raqamchat" data-width="1080" data-height="1920" data-fps="30" data-duration="17">
  <audio id="master-audio" src="assets/audio.wav" data-start="0" data-duration="17"></audio>

  <!-- Header -->
  <div class="wa-header">
    <div class="wa-profile">
      <div class="wa-avatar">{KUFIC_AVATAR}</div>
      <div>
        <div class="wa-name">مطبعة رقم <span class="verified">✓</span></div>
        <div class="wa-status" id="statusTxt">متصل الآن · الخرطوم بحري</div>
      </div>
    </div>
    <div class="wa-call">✆</div>
  </div>

  <!-- Chat Messages -->
  <div class="chat-viewport">
    <div id="chatTrack">
      <div class="day-chip">اليوم</div>

      <div class="msg in" id="m1">
        السلام عليكم 👋<br/>محتاج 500 كرت عمل + دفاتر فواتير مرقّمة للشركة
        <div class="meta"><span class="ltr">10:14 AM</span></div>
      </div>

      <div class="msg out" id="m2">
        وعليكم السلام! جاهزين إن شاء الله ✅<br/>أوفست وديجيتال بتشطيب نظيف
        <div class="meta"><span class="ltr">10:14 AM</span> <span class="ticks">✓✓</span></div>
      </div>

      <div class="msg in" id="m3">
        وبتشتغلوا تصميم وبروشورات وعلب تغليف كمان؟
        <div class="meta"><span class="ltr">10:15 AM</span></div>
      </div>

      <div class="msg out" id="m4">
        أكيد — كل خدماتنا في مكان واحد:
        <div class="svc-grid">
          <div class="svc-chip">تصميم وبروشورات</div>
          <div class="svc-chip">علب وتغليف</div>
          <div class="svc-chip">تيشيرتات رياضية</div>
          <div class="svc-chip">أختام رسمية</div>
        </div>
        <div class="meta"><span class="ltr">10:15 AM</span> <span class="ticks">✓✓</span></div>
      </div>

      <div class="msg in" id="m5">
        ممتاز! بتخدموا مؤسسات ولا أفراد بس؟
        <div class="meta"><span class="ltr">10:16 AM</span></div>
      </div>

      <div class="msg out" id="m6">
        نخدم الاثنين — أكثر من <strong class="ltr">+25</strong> عميلاً مؤسسياً عبر <strong class="ltr">9</strong> قطاعات 💼
        <div class="meta"><span class="ltr">10:16 AM</span> <span class="ticks">✓✓</span></div>
      </div>

      <div class="msg in" id="m7">
        تمام، أبدأ الطلب كيف؟
        <div class="meta"><span class="ltr">10:17 AM</span></div>
      </div>

      <div class="msg out" id="m8">
        راسلنا الآن أو اتصل مباشرة:
        <div class="loc-card">
          <div class="loc-title">📍 مطبعة رقم — الخرطوم بحري</div>
          <div class="loc-phone ltr">0912431693</div>
          <div class="loc-sub">واتساب واتصال · اتصال: <span class="ltr">0121212414</span></div>
        </div>
        <div class="meta"><span class="ltr">10:17 AM</span> <span class="ticks">✓✓</span></div>
      </div>
    </div>
  </div>

  <!-- Bottom CTA Input Bar -->
  <div class="wa-input" id="ctaBar">
    <div class="input-pill">
      <span>أرسل طلبك على واتساب</span>
      <span class="ltr" style="color:#BCA26E;font-weight:800;">0912431693</span>
    </div>
    <div class="send-btn" id="sendBtn">➤</div>
  </div>
</div>

<script>
window.__timelines = window.__timelines || {{}};
const tl = gsap.timeline({{ paused: true }});

const popIn = (id, t, fromX) => {{
  tl.fromTo(id,
    {{ opacity: 0, y: 26, x: fromX, scale: 0.92 }},
    {{ opacity: 1, y: 0, x: 0, scale: 1, duration: 0.34, ease: "back.out(1.35)" }},
    t
  );
}};

// Intro header settle
tl.fromTo(".wa-header", {{ y: -40, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.4, ease: "power3.out" }}, 0);
tl.fromTo(".day-chip", {{ opacity: 0, scale: 0.85 }}, {{ opacity: 1, scale: 1, duration: 0.3, ease: "power2.out" }}, 0.25);

// Messages pop naturally with auto-scroll on #chatTrack
popIn("#m1", 1.0, -32);
tl.to("#statusTxt", {{ textContent: "يكتب الآن...", duration: 0.01 }}, 2.45);
tl.to("#statusTxt", {{ textContent: "متصل الآن · الخرطوم بحري", duration: 0.01 }}, 3.4);
popIn("#m2", 3.4, 32);

popIn("#m3", 5.1, -32);
tl.to("#chatTrack", {{ y: -155, duration: 0.45, ease: "power2.out" }}, 5.15);

tl.to("#statusTxt", {{ textContent: "يكتب الآن...", duration: 0.01 }}, 6.2);
tl.to("#statusTxt", {{ textContent: "متصل الآن · الخرطوم بحري", duration: 0.01 }}, 7.1);
popIn("#m4", 7.1, 32);
tl.fromTo(".svc-chip", {{ opacity: 0, scale: 0.8 }}, {{ opacity: 1, scale: 1, duration: 0.28, stagger: 0.08, ease: "back.out(1.4)" }}, 7.25);
tl.to("#chatTrack", {{ y: -410, duration: 0.5, ease: "power2.out" }}, 7.15);

popIn("#m5", 9.6, -32);
tl.to("#chatTrack", {{ y: -560, duration: 0.45, ease: "power2.out" }}, 9.65);

tl.to("#statusTxt", {{ textContent: "يكتب الآن...", duration: 0.01 }}, 10.6);
tl.to("#statusTxt", {{ textContent: "متصل الآن · الخرطوم بحري", duration: 0.01 }}, 11.3);
popIn("#m6", 11.3, 32);
tl.to("#chatTrack", {{ y: -735, duration: 0.48, ease: "power2.out" }}, 11.35);

popIn("#m7", 12.6, -32);
tl.to("#chatTrack", {{ y: -885, duration: 0.45, ease: "power2.out" }}, 12.65);

popIn("#m8", 13.7, 32);
tl.to("#chatTrack", {{ y: -1150, duration: 0.55, ease: "power3.out" }}, 13.72);

// Final pulse on send button CTA
tl.fromTo("#sendBtn", {{ scale: 1 }}, {{ scale: 1.14, duration: 0.22, yoyo: true, repeat: 3, ease: "power2.inOut" }}, 14.9);

window.__timelines.raqamchat = tl;
</script>
</body>
</html>
"""


def main():
    fetch_font()
    make_wallpaper()
    build_audio()
    (OUT / "index.html").write_text(HTML, encoding="utf-8")
    print("[OK] Wrote experiments/raqam-whatsapp-chat/index.html")


if __name__ == "__main__":
    main()
