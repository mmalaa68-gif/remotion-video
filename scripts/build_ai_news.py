#!/usr/bin/env python3
import json, math, random, struct, subprocess, urllib.request, wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "experiments" / "ai-tech-news"
ASSETS, FONTS = OUT / "assets", OUT / "assets" / "fonts"
DUR = 38.0

FONT_URLS = {
    "Tajawal-Black.ttf": "https://raw.githubusercontent.com/googlefonts/tajawal/main/fonts/ttf/Tajawal-Black.ttf",
    "Tajawal-Bold.ttf": "https://raw.githubusercontent.com/googlefonts/tajawal/main/fonts/ttf/Tajawal-Bold.ttf",
    "Tajawal-Medium.ttf": "https://raw.githubusercontent.com/googlefonts/tajawal/main/fonts/ttf/Tajawal-Medium.ttf",
}

EPISODE = {
    "episode": "01",
    "date": "21 / 12 / 2026",
    "show": "تقرير التكنولوجيا والـ AI",
    "hook": "3 تطورات ذكاء اصطناعي هزّت هذا الأسبوع",
    "stories": [
        {
            "num": "01 / 03",
            "accent": "#00D4FF",
            "bg": "#061523",
            "company": "GOOGLE · 18 DEC 2026",
            "title": "Gemini Helium يخفض رموز المخرجات",
            "stat": "-40%",
            "stat_lbl": "استهلاك أقل لرموز الإخراج",
            "beat2": "سياق 1M رمز · $1.50 إدخال / $7.50 إخراج لكل مليون",
            "source": "المصدر: AI Weekly / Google API"
        },
        {
            "num": "02 / 03",
            "accent": "#B47AFF",
            "bg": "#150924",
            "company": "OPENAI · 18 DEC 2026",
            "title": "GPT-Live-1.2 يرى ويسمع لحظياً",
            "stat": "41",
            "stat_lbl": "صوتاً عبر 11 لغة",
            "beat2": "فيديو تفاعلي مباشر عبر الكاميرا ومشاركة الشاشة",
            "source": "المصدر: AI Weekly / OpenAI"
        },
        {
            "num": "03 / 03",
            "accent": "#FF5252",
            "bg": "#1F080C",
            "company": "MICROSOFT & META · 21 DEC 2026",
            "title": "تسريع الانتقال لتشفير ما بعد الكم",
            "stat": "2027",
            "stat_lbl": "الموعد المستهدف الجديد",
            "beat2": "استجابةً لمخاطر اكتشاف ثغرات في التشفير الحالي",
            "source": "المصدر: Infosecurity / SecurityWeek"
        }
    ],
    "ticker": "Google تطلق Gemini Helium  •  OpenAI تطرح GPT-Live-1.2 بفيديو تفاعلي  •  Microsoft وMeta تسرّعان تشفير ما بعد الكم إلى 2027  •  ",
    "question": "أي خبر تراه الأكثر تأثيراً في 2027؟"
}

def download_fonts():
    FONTS.mkdir(parents=True, exist_ok=True)
    for name, url in FONT_URLS.items():
        dst = FONTS / name
        if not dst.exists() or dst.stat().st_size < 25000:
            urllib.request.urlretrieve(url, dst)
        assert dst.exists() and dst.stat().st_size > 25000, f"Bad font: {dst}"

def build_audio():
    sr, n, rng = 44100, int(DUR * 44100), random.Random(20261221)
    hits = [0.15, 2.2, 4.2, 9.0, 14.0, 18.8, 23.8, 28.6, 33.6]
    buf = bytearray()
    for i in range(n):
        t = i / sr
        # Modern 120 BPM clean broadcast tech pulse
        beat = t % 0.5
        kick = 0.14 * math.exp(-beat * 20) * math.sin(2 * math.pi * (95 - 35 * beat) * beat)
        hat_t = (t - 0.25) % 0.5
        hat = (rng.uniform(-1, 1) * 0.028 * math.exp(-hat_t * 65)) if hat_t < 0.08 else 0.0
        pad = 0.075 * math.sin(2 * math.pi * 65.41 * t) + 0.045 * math.sin(2 * math.pi * 98.0 * t)
        sh = 0.0
        for h in hits:
            dt = t - h
            if 0 <= dt < 0.45:
                sh += 0.17 * math.exp(-dt * 8) * math.sin(2 * math.pi * (120 - 40 * dt) * dt)
            if 0 <= dt < 0.05:
                sh += 0.06 * math.exp(-dt * 80) * math.sin(2 * math.pi * 2200 * dt)
        ev = t / 0.35 if t < 0.35 else (max(0.0, (DUR - t) / 1.5) if t > DUR - 1.5 else 1.0)
        s = int(max(-0.92, min(0.92, (kick + hat + pad + sh) * ev)) * 32767)
        buf += struct.pack("<hh", s, s)
    p = ASSETS / "audio.wav"
    with wave.open(str(p), "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(sr); wf.writeframes(buf)
    assert p.exists() and p.stat().st_size > 100000

def write_html():
    data_js = json.dumps(EPISODE, ensure_ascii=False)
    (OUT / "episode.json").write_text(json.dumps(EPISODE, ensure_ascii=False, indent=2), encoding="utf-8")
    html = f"""<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8" /><style>
@font-face{{font-family:'TJ';src:url('./assets/fonts/Tajawal-Medium.ttf') format('truetype');font-weight:500}}
@font-face{{font-family:'TJ';src:url('./assets/fonts/Tajawal-Bold.ttf') format('truetype');font-weight:700}}
@font-face{{font-family:'TJ';src:url('./assets/fonts/Tajawal-Black.ttf') format('truetype');font-weight:900}}
*{{box-sizing:border-box;margin:0;padding:0}}
html,body,#stage{{width:1080px;height:1920px;overflow:hidden;background:#070B14;color:#F8FAFC;font-family:'TJ',sans-serif;position:relative}}
#fx{{position:absolute;inset:0;width:1080px;height:1920px;z-index:1;opacity:.65}}
#tint{{position:absolute;inset:0;z-index:2;background:#070B14;opacity:.45}}
.ltr{{direction:ltr;unicode-bidi:isolate}}

/* Persistent Safe-Zone HUD */
#hud{{position:absolute;top:156px;left:56px;right:56px;z-index:20;display:flex;justify-content:space-between;align-items:center;opacity:0}}
.pill{{background:rgba(7,11,20,.78);border:1.5px solid rgba(0,212,255,.55);padding:10px 22px;border-radius:8px;font-size:27px;font-weight:900;color:#FFF}}
.pill-d{{background:#00D4FF;color:#070B14;padding:10px 20px;border-radius:8px;font-size:26px;font-weight:900}}

/* Bottom Ticker (safe zone bottom >= 224px) */
#tk{{position:absolute;bottom:224px;left:0;right:0;height:66px;background:rgba(7,11,20,.92);border-top:3px solid #00D4FF;border-bottom:1px solid rgba(255,255,255,.12);z-index:20;overflow:hidden;display:flex;align-items:center}}
#tk-in{{white-space:nowrap;font-size:28px;font-weight:700;color:#E2E8F0;padding-right:1080px;will-change:transform}}

/* Scenes */
.sc{{position:absolute;inset:0;z-index:12;display:flex;flex-direction:column;justify-content:center;padding:240px 64px 320px;opacity:0}}
.mk{{overflow:hidden;display:block;line-height:1.18}}
.ln{{display:block}}

/* Cold Open Hook */
#s0{{opacity:1;text-align:right}}
#h-num{{font-size:190px;font-weight:900;color:#00D4FF;line-height:.95;margin-bottom:18px}}
#h-txt{{font-size:84px;font-weight:900;color:#FFF;line-height:1.22}}
#h-sub{{font-size:36px;font-weight:700;color:#CBD5E1;margin-top:26px;display:inline-block;border-right:8px solid #00D4FF;padding-right:20px}}

/* Story Card */
.card{{border-radius:20px;border:2px solid rgba(255,255,255,.14);background:rgba(7,11,20,.68);padding:42px 38px;position:relative;overflow:hidden}}
.bar{{position:absolute;top:0;right:0;left:0;height:10px;transform-origin:right center;transform:scaleX(0)}}
.top-r{{display:flex;justify-content:space-between;align-items:center;margin-bottom:28px}}
.st-num{{font-size:32px;font-weight:900;padding:6px 18px;border-radius:8px;color:#070B14}}
.st-co{{font-size:25px;font-weight:700;color:#E2E8F0;letter-spacing:.6px}}
.st-title{{font-size:70px;font-weight:900;line-height:1.22;color:#FFF;margin-bottom:32px}}
.stat-box{{border-top:2px solid rgba(255,255,255,.16);padding-top:26px;margin-bottom:24px}}
.stat-big{{font-size:138px;font-weight:900;line-height:1}}
.stat-lbl{{font-size:38px;font-weight:700;color:#E2E8F0;margin-top:6px}}
.beat2{{font-size:36px;font-weight:700;color:#FFF;padding:18px 22px;border-radius:12px;background:rgba(255,255,255,.08);margin-top:10px;opacity:0}}
.src{{font-size:26px;font-weight:500;color:#94A3B8;margin-top:24px}}

/* Outro */
#s4{{text-align:center;align-items:center}}
#q-tag{{font-size:30px;font-weight:900;color:#070B14;background:#00D4FF;padding:8px 26px;border-radius:999px;margin-bottom:26px}}
#q-txt{{font-size:80px;font-weight:900;line-height:1.25;color:#FFF;max-width:14ch}}
#q-sub{{font-size:34px;font-weight:700;color:#CBD5E1;margin-top:28px}}
</style></head><body>
<div id="stage" data-composition-id="ai-news-ep01" data-width="1080" data-height="1920" data-start="0" data-duration="38">
  <canvas id="fx" width="1080" height="1920"></canvas>
  <div id="tint"></div>
  <audio id="score" src="./assets/audio.wav" data-start="0" data-duration="38" data-volume="1"></audio>

  <div id="hud"><div class="pill">تقرير التكنولوجيا والـ <span class="ltr">AI</span></div><div class="pill-d ltr">{EPISODE['date']}</div></div>

  <!-- Cold Open (0 - 4.2s) -->
  <div id="s0" class="sc">
    <div id="h-num" class="ltr">03</div>
    <div class="mk"><div id="h-txt" class="ln">تطورات ذكاء اصطناعي هزّت هذا الأسبوع</div></div>
    <div id="h-sub">الحلقة <span class="ltr">01</span> · <span class="ltr">{EPISODE['date']}</span></div>
  </div>

  <!-- Story 1, 2, 3 injected by script -->
  <div id="stories"></div>

  <!-- Outro (33.6 - 38.0s) -->
  <div id="s4" class="sc">
    <div id="q-tag">سؤال الحلقة</div>
    <div id="q-txt">{EPISODE['question']}</div>
    <div id="q-sub">اكتب رقم الخبر في التعليقات · <span class="ltr">01 / 02 / 03</span></div>
  </div>

  <div id="tk"><div id="tk-in">{EPISODE['ticker'] * 3}</div></div>
</div>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script>
const EP = {data_js};
const box = document.getElementById("stories");
box.innerHTML = EP.stories.map((st,i)=>`
  <div class="sc" id="st${{i}}">
    <div class="card" style="border-color:${{st.accent}}66">
      <div class="bar" id="br${{i}}" style="background:${{st.accent}}"></div>
      <div class="top-r">
        <span class="st-num ltr" style="background:${{st.accent}}">${{st.num}}</span>
        <span class="st-co ltr">${{st.company}}</span>
      </div>
      <div class="mk"><div class="st-title ln" id="tt${{i}}">${{st.title}}</div></div>
      <div class="stat-box" id="sb${{i}}">
        <div class="stat-big ltr" style="color:${{st.accent}}">${{st.stat}}</div>
        <div class="stat-lbl">${{st.stat_lbl}}</div>
      </div>
      <div class="beat2" id="b2${{i}}" style="border-right:6px solid ${{st.accent}}">${{st.beat2}}</div>
      <div class="src">${{st.source}}</div>
    </div>
  </div>`).join("");

// Deterministic animated neural grid canvas synced to GSAP time
const cv = document.getElementById("fx"), ctx = cv.getContext("2d");
const state = {{ t: 0, color: "#00D4FF" }};
function drawFx() {{
  const w = 1080, h = 1920, tm = state.t;
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = state.color; ctx.globalAlpha = 0.22; ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {{
    ctx.beginPath();
    const baseY = 200 + i * 120;
    for (let x = 0; x <= w; x += 40) {{
      const y = baseY + Math.sin(x * 0.008 + tm * 1.6 + i * 0.5) * 28;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }}
    ctx.stroke();
  }}
  ctx.globalAlpha = 0.45; ctx.fillStyle = state.color;
  for (let k = 0; k < 28; k++) {{
    const px = ((k * 173 + tm * 42) % w);
    const py = (180 + (k * 293) % 1500) + Math.sin(tm * 2 + k) * 22;
    ctx.beginPath(); ctx.arc(px, py, 3.5, 0, Math.PI * 2); ctx.fill();
  }}
}}

window.__timelines = window.__timelines || {{}};
(async () => {{
  await document.fonts.ready;
  const tl = gsap.timeline({{ paused: true, onUpdate: drawFx }});
  tl.to(state, {{ t: 38, duration: 38, ease: "none" }}, 0);
  tl.to("#tk-in", {{ x: 1850, duration: 38, ease: "none" }}, 0);

  // Cold open (0 -> 4.2)
  tl.fromTo("#h-num", {{ scale: 0.7, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.45, ease: "expo.out" }}, 0.1);
  tl.fromTo("#h-txt", {{ yPercent: 115 }}, {{ yPercent: 0, duration: 0.55, ease: "expo.out" }}, 0.25);
  tl.fromTo("#h-sub", {{ opacity: 0, x: 40 }}, {{ opacity: 1, x: 0, duration: 0.45 }}, 0.75);
  tl.to("#s0", {{ opacity: 0, y: -40, duration: 0.35, ease: "power2.in" }}, 3.8);
  tl.to("#hud", {{ opacity: 1, duration: 0.4 }}, 3.9);

  // 3 Stories x 9.8s each (4.2 -> 33.6)
  const starts = [4.2, 14.0, 23.8];
  EP.stories.forEach((st, i) => {{
    const s = starts[i];
    tl.to("#tint", {{ background: st.bg, duration: 0.4 }}, s);
    tl.call(() => {{ state.color = st.accent; }}, null, s);
    tl.set(`#st${{i}}`, {{ opacity: 1 }}, s);
    tl.fromTo(`#st${{i}} .card`, {{ y: 60, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.45, ease: "expo.out" }}, s);
    tl.to(`#br${{i}}`, {{ scaleX: 1, duration: 9.2, ease: "none" }}, s + 0.2);
    tl.fromTo(`#tt${{i}}`, {{ yPercent: 115 }}, {{ yPercent: 0, duration: 0.5, ease: "expo.out" }}, s + 0.15);
    tl.fromTo(`#sb${{i}}`, {{ opacity: 0, y: 24 }}, {{ opacity: 1, y: 0, duration: 0.45, ease: "power2.out" }}, s + 0.5);
    // Mid-story visual beat shift (+4.6s)
    tl.to(`#b2${{i}}`, {{ opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }}, s + 4.6);
    tl.to(`#st${{i}}`, {{ opacity: 0, x: -60, duration: 0.3, ease: "power2.in" }}, s + 9.45);
  }});

  // Outro (33.6 -> 38.0)
  tl.to("#tint", {{ background: "#070B14", duration: 0.4 }}, 33.5);
  tl.call(() => {{ state.color = "#00D4FF"; }}, null, 33.5);
  tl.set("#s4", {{ opacity: 1 }}, 33.6);
  tl.fromTo("#q-tag", {{ scale: 0.8, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.4, ease: "back.out(1.8)" }}, 33.7);
  tl.fromTo("#q-txt", {{ y: 36, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.55, ease: "expo.out" }}, 33.9);
  tl.fromTo("#q-sub", {{ opacity: 0, y: 18 }}, {{ opacity: 1, y: 0, duration: 0.45 }}, 34.4);
  drawFx();
  window.__timelines["ai-news-ep01"] = tl;
}})();
</script></body></html>"""
    (OUT / "index.html").write_text(html, encoding="utf-8")

def verify():
    for f in [OUT/"index.html", OUT/"episode.json", ASSETS/"audio.wav", FONTS/"Tajawal-Black.ttf", FONTS/"Tajawal-Bold.ttf", FONTS/"Tajawal-Medium.ttf"]:
        assert f.exists() and f.stat().st_size > 800, f"Missing: {f}"

def main():
    OUT.mkdir(parents=True, exist_ok=True); ASSETS.mkdir(parents=True, exist_ok=True)
    download_fonts(); build_audio(); write_html(); verify()
    print("OK AI NEWS EP01")

if __name__ == "__main__": main()
