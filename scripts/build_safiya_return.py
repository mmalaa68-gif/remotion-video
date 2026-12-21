#!/usr/bin/env python3
import math, random, shutil, struct, subprocess, urllib.request, wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INBOX, OUT = ROOT / "media_inbox", ROOT / "experiments" / "safiya-return"
ASSETS, FONTS, TMP = OUT / "assets", OUT / "assets" / "fonts", OUT / "assets" / "_tmp"
DUR, FPS, W, H = 36.0, 30, 1080, 1920

FONT_URLS = {
    "Tajawal-Black.ttf": "https://raw.githubusercontent.com/googlefonts/tajawal/main/fonts/ttf/Tajawal-Black.ttf",
    "Tajawal-Bold.ttf": "https://raw.githubusercontent.com/googlefonts/tajawal/main/fonts/ttf/Tajawal-Bold.ttf",
    "Tajawal-Medium.ttf": "https://raw.githubusercontent.com/googlefonts/tajawal/main/fonts/ttf/Tajawal-Medium.ttf",
}

def run(cmd): subprocess.run(cmd, check=True)

def probe_dur(p):
    out = subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(p)]).decode().strip()
    try: return max(0.2, float(out))
    except Exception: return 1.0

def download_fonts():
    FONTS.mkdir(parents=True, exist_ok=True)
    for name, url in FONT_URLS.items():
        dst = FONTS / name
        if not dst.exists() or dst.stat().st_size < 25000:
            urllib.request.urlretrieve(url, dst)
        assert dst.exists() and dst.stat().st_size > 25000, f"Bad font: {dst}"

def prepare_map():
    src = next((INBOX / n for n in ["00_map.jpg","00_map.jpeg","00_map.png","map.jpg","map.png"] if (INBOX / n).exists()), None)
    dst = ASSETS / "map_crop.jpg"
    if src:
        run(["ffmpeg","-y","-i",str(src),"-vf","crop=iw:ih*0.60:0:ih*0.18,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,eq=contrast=1.10:saturation=0.72:brightness=-0.08","-q:v","2",str(dst)])
    else:
        run(["ffmpeg","-y","-f","lavfi","-i",f"color=c=#121212:s={W}x{H}:d=1","-frames:v","1",str(dst)])
    assert dst.exists() and dst.stat().st_size > 5000

def build_bg_video():
    TMP.mkdir(parents=True, exist_ok=True)
    v_ext, i_ext = {".mp4",".mov",".m4v",".webm"}, {".jpg",".jpeg",".png"}
    items = []
    if INBOX.exists():
        for p in sorted(INBOX.iterdir()):
            if p.is_file() and "map" not in p.name.lower() and not p.name.startswith("."):
                if p.suffix.lower() in v_ext: items.append(("v", p))
                elif p.suffix.lower() in i_ext: items.append(("i", p))
    items.sort(key=lambda x: (0 if x[0]=="v" else 1, x[1].name))
    if not items: raise RuntimeError(f"No media in {INBOX}")
    sel, xf = items[:14], 0.40
    per = max(2.6, min(4.8, (DUR + xf * (len(sel)-1)) / len(sel)))
    segs = []
    for idx, (k, src) in enumerate(sel):
        seg = TMP / f"s_{idx:02d}.mp4"
        if k == "v":
            slow = max(1.0, min(3.2, per / probe_dur(src)))
            vf = f"setpts={slow:.4f}*PTS,scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},format=yuv420p,eq=contrast=1.06:saturation=0.80:brightness=-0.04,tpad=stop_mode=clone:stop_duration=3,trim=duration={per:.3f},setpts=PTS-STARTPTS"
            run(["ffmpeg","-y","-i",str(src),"-vf",vf,"-an","-c:v","libx264","-preset","veryfast","-crf","20","-r",str(FPS),"-g","15","-pix_fmt","yuv420p",str(seg)])
        else:
            fr = int(round(per * FPS))
            z = "min(zoom+0.0008,1.10)" if idx%2==0 else "if(eq(on,1),1.10,max(1.0,zoom-0.0008))"
            vf = f"scale={int(W*1.12)}:{int(H*1.12)}:force_original_aspect_ratio=increase,crop={int(W*1.12)}:{int(H*1.12)},zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={fr}:s={W}x{H}:fps={FPS},eq=contrast=1.06:saturation=0.80:brightness=-0.04,format=yuv420p"
            run(["ffmpeg","-y","-loop","1","-i",str(src),"-vf",vf,"-t",f"{per:.3f}","-an","-c:v","libx264","-preset","veryfast","-crf","20","-r",str(FPS),"-g","15","-pix_fmt","yuv420p",str(seg)])
        assert seg.exists() and seg.stat().st_size > 10000
        segs.append(seg)
    bg = ASSETS / "bg_master.mp4"
    if len(segs) == 1: shutil.copy(segs[0], bg)
    else:
        ins, fc, prev, off = [], [], "[0:v]", per - xf
        for s in segs: ins += ["-i", str(s)]
        for i in range(1, len(segs)):
            lbl = f"[v{i}]"
            fc.append(f"{prev}[{i}:v]xfade=transition=fade:duration={xf}:offset={off:.3f}{lbl}")
            prev, off = lbl, off + per - xf
        run(["ffmpeg","-y",*ins,"-filter_complex",";".join(fc),"-map",prev,"-t",f"{DUR:.2f}","-an","-c:v","libx264","-preset","medium","-crf","20","-r",str(FPS),"-g","15","-keyint_min","15","-sc_threshold","0","-movflags","+faststart","-pix_fmt","yuv420p",str(bg)])
    assert bg.exists() and bg.stat().st_size > 100000

def build_audio():
    sr, n, rng = 44100, int(DUR * 44100), random.Random(20260903)
    hits, b0, b1, b2, buf = [0.2,5.2,11.2,17.4,23.8,30.2], 0.0, 0.0, 0.0, bytearray()
    for i in range(n):
        t = i / sr
        w = rng.uniform(-1.0, 1.0)
        b0, b1, b2 = 0.996*b0+w*0.022, 0.985*b1+w*0.026, 0.950*b2+w*0.036
        # BBC-inspired restrained cello drone + subtle editorial tick pulse
        dr = 0.11*math.sin(2*math.pi*65.41*t)+0.07*math.sin(2*math.pi*98.0*t)+0.035*math.sin(2*math.pi*155.56*t)
        bt = t % 0.5
        tick = 0.045*math.exp(-bt*85)*math.sin(2*math.pi*2100*bt) if (int(t*2)%2==0) else 0.0
        beat = t % 1.0
        pl = 0.095*math.exp(-beat*16)*math.sin(2*math.pi*60*beat)
        ht = sum((0.20*math.exp(-(t-h)*6.5)*math.sin(2*math.pi*(96-30*(t-h))*(t-h)) if 0<=t-h<0.55 else 0) + (0.07*math.exp(-(t-h)*90)*math.sin(2*math.pi*1800*(t-h)) if 0<=t-h<0.04 else 0) for h in hits)
        ev = t/0.5 if t<0.5 else (max(0.0,(DUR-t)/1.8) if t>DUR-1.8 else 1.0)
        s = int(max(-0.92, min(0.92, ((b0+b1+b2)*0.11+dr+tick+pl+ht)*ev)) * 32767)
        buf += struct.pack("<hh", s, s)
    p = ASSETS / "audio.wav"
    with wave.open(str(p), "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(sr); wf.writeframes(buf)
    assert p.exists() and p.stat().st_size > 100000

def write_html():
    (OUT / "index.html").write_text("""<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8" /><style>
@font-face{font-family:'TJ';src:url('./assets/fonts/Tajawal-Medium.ttf') format('truetype');font-weight:500}
@font-face{font-family:'TJ';src:url('./assets/fonts/Tajawal-Bold.ttf') format('truetype');font-weight:700}
@font-face{font-family:'TJ';src:url('./assets/fonts/Tajawal-Black.ttf') format('truetype');font-weight:900}
*{box-sizing:border-box;margin:0;padding:0}
html,body,#stage{width:1080px;height:1920px;overflow:hidden;background:#121212;color:#FFFFFF;font-family:'TJ',sans-serif;position:relative}
#bg-video{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;z-index:1}
#scrim{position:absolute;inset:0;z-index:2;background:linear-gradient(180deg,rgba(18,18,18,.68) 0%,rgba(18,18,18,.14) 26%,rgba(18,18,18,.18) 54%,rgba(18,18,18,.84) 84%,rgba(18,18,18,.95) 100%)}
#outro-dim{position:absolute;inset:0;z-index:3;background:#121212;opacity:0}
.ltr{direction:ltr;unicode-bidi:isolate}

/* BBC Top Editorial Strap (Safe zone top >= 156px) */
#hud{position:absolute;top:156px;left:56px;right:56px;z-index:20;display:flex;justify-content:space-between;align-items:stretch;opacity:0}
.bbc-tag{display:inline-flex;align-items:center;background:#121212;font-size:26px;font-weight:700;color:#FFFFFF}
.bbc-red-sq{background:#B80000;color:#FFFFFF;font-weight:900;padding:10px 18px;font-size:25px;letter-spacing:.5px}
.bbc-tag-txt{padding:10px 18px}

/* Bottom Timeline Progress (Safe zone bottom >= 224px) */
#pt{position:absolute;bottom:224px;left:56px;right:56px;height:6px;background:rgba(255,255,255,.24);z-index:20}
#pf{width:100%;height:100%;background:#B80000;transform-origin:right center;transform:scaleX(0)}

/* Scene 1: BBC Satellite Map Locator */
#s-map{position:absolute;inset:0;z-index:15;overflow:hidden;background:#121212}
#map-img{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;transform-origin:50% 47%}
#m-sh{position:absolute;inset:0;background:radial-gradient(circle at 50% 47%,rgba(18,18,18,.10),rgba(18,18,18,.72) 70%,rgba(18,18,18,.94))}
#loc-box{position:absolute;top:47%;left:50%;transform:translate(-50%,-50%) scale(1.6);width:170px;height:170px;border:5px solid #B80000;opacity:0}
#loc-core{position:absolute;top:50%;left:50%;width:18px;height:18px;margin:-9px 0 0 -9px;background:#B80000}
#mt{position:absolute;bottom:278px;right:56px;left:56px}
.kicker{display:inline-block;background:#B80000;color:#FFFFFF;font-size:28px;font-weight:900;padding:8px 20px;margin-bottom:14px}
.bbc-card{background:rgba(18,18,18,.90);border-right:10px solid #B80000;padding:24px 30px;overflow:hidden}
.mk{overflow:hidden;display:block;line-height:1.18}
.ln{display:block}
#mT{font-size:96px;font-weight:900;color:#FFFFFF}
#ms{font-size:40px;font-weight:500;color:#E5E7EB;margin-top:8px}

/* BBC Broadcast Copy Scenes */
.sc{position:absolute;inset:0;z-index:12;display:flex;flex-direction:column;justify-content:flex-end;padding:180px 56px 268px;opacity:0}
.red-bar{width:10px;background:#B80000;position:absolute;top:0;bottom:0;right:0;transform-origin:top center;transform:scaleY(0)}
.panel{position:relative;background:rgba(18,18,18,.88);padding:26px 34px 26px 28px}
.kb{font-size:66px;font-weight:900;line-height:1.22;color:#FFFFFF}
.km{font-size:38px;font-weight:500;color:#E5E7EB;margin-top:12px;line-height:1.35}
.meta{display:inline-block;font-size:26px;font-weight:700;color:#FFFFFF;background:#B80000;padding:6px 16px;margin-bottom:14px}

/* Scene 4 sequential 01/03 BBC tracker */
#s4w{position:relative;min-height:240px}
.s4i{position:absolute;right:0;bottom:0;left:0;opacity:0}

/* Scene 5 signature BBC white highlight band */
#s5{justify-content:center;padding-bottom:220px}
.white-band{background:#FFFFFF;color:#121212;border-right:12px solid #B80000;padding:28px 34px;transform-origin:right center;transform:scaleX(0)}
.wb-t{font-size:68px;font-weight:900;line-height:1.2;color:#121212}
.wb-s{font-size:38px;font-weight:700;color:#374151;margin-top:12px;line-height:1.35}

/* Scene 6 BBC End Slate */
#s6{justify-content:center;align-items:center;text-align:center;padding:160px 56px 240px}
#r6{width:92px;height:10px;background:#B80000;margin:0 auto 28px;transform:scaleX(0)}
#oT{font-size:94px;font-weight:900;color:#FFFFFF;line-height:1.15}
#oS{font-size:34px;font-weight:700;color:#FFFFFF;background:#B80000;padding:8px 24px;margin-top:24px;display:inline-block}
#oG{font-size:30px;font-weight:500;color:#D1D5DB;margin-top:20px}
</style></head><body>
<div id="stage" data-composition-id="safiya-bbc" data-width="1080" data-height="1920" data-start="0" data-duration="36">
  <video id="bg-video" src="./assets/bg_master.mp4" data-start="0" data-duration="36" data-track-index="0" muted playsinline></video>
  <audio id="score" src="./assets/audio.wav" data-start="0" data-duration="36" data-volume="1"></audio>
  <div id="scrim"></div><div id="outro-dim"></div>

  <div id="hud">
    <div class="bbc-tag"><span class="bbc-red-sq">السودان</span><span class="bbc-tag-txt">الخرطوم بحري</span></div>
    <div class="bbc-tag"><span class="bbc-tag-txt ltr">03 / 09 / 2026</span></div>
  </div>

  <div id="s-map">
    <img id="map-img" src="./assets/map_crop.jpg"/>
    <div id="m-sh"></div>
    <div id="loc-box"><div id="loc-core"></div></div>
    <div id="mt">
      <div id="mk1" class="kicker">توثيق ميداني · <span class="ltr">15.63°N · 32.53°E</span></div>
      <div id="mcard" class="bbc-card">
        <span class="mk"><span id="mT" class="ln">حي الصافية</span></span>
        <span class="mk"><span id="ms" class="ln">مشاهد أولية من شوارع الحي بعد العودة</span></span>
      </div>
    </div>
  </div>

  <div id="s2" class="sc">
    <div class="panel"><div id="b2" class="red-bar"></div>
      <div class="meta">حي الصافية — شمال الخرطوم</div>
      <div class="kb"><span class="mk"><span id="s2a" class="ln">الطريق الذي خلا من المارة</span></span></div>
      <div id="s2s" class="km">عاد اليوم ليستعيد حركته الأولى.</div>
    </div>
  </div>

  <div id="s3" class="sc">
    <div class="panel"><div id="b3" class="red-bar"></div>
      <div class="meta">رصد بصري</div>
      <div class="kb"><span class="mk"><span id="s3a" class="ln">المباني والزوايا كما هي</span></span></div>
      <div id="s3s" class="km">لكن آثار التوقف لا تزال حاضرة في التفاصيل.</div>
    </div>
  </div>

  <div id="s4" class="sc"><div id="s4w">
    <div class="s4i" id="s4a"><div class="panel"><div class="red-bar" id="b4a"></div><div class="meta ltr">01 / 03</div><div class="kb">طرقاتٌ تحمل أثر العبور الأول</div></div></div>
    <div class="s4i" id="s4b"><div class="panel"><div class="red-bar" id="b4b"></div><div class="meta ltr">02 / 03</div><div class="kb">أشجارٌ واصلت النمو دون انقطاع</div></div></div>
    <div class="s4i" id="s4c"><div class="panel"><div class="red-bar" id="b4c"></div><div class="meta ltr">03 / 03</div><div class="kb">مشهدٌ يعكس محاولة استعادة الحياة اليومية</div></div></div>
  </div></div>

  <div id="s5" class="sc">
    <div id="wb5" class="white-band">
      <div class="wb-t"><span class="mk"><span id="s5a" class="ln">ما بين الذاكرة والواقع</span></span></div>
      <div id="s5s" class="wb-s">تبدأ ملامح العودة بخطوةٍ هادئة في كل شارع.</div>
    </div>
  </div>

  <div id="s6" class="sc">
    <div id="r6"></div>
    <div class="mk"><div id="oT" class="ln">حي الصافية</div></div>
    <div id="oS">الخرطوم بحري · <span class="ltr">03 / 09 / 2026</span></div>
    <div id="oG">توثيق بصري ميداني</div>
  </div>

  <div id="pt"><div id="pf"></div></div>
</div>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script>
window.__timelines=window.__timelines||{};
(async()=>{await document.fonts.ready;const t=gsap.timeline({paused:true});
t.to("#pf",{scaleX:1,duration:36,ease:"none"},0);
t.fromTo("#bg-video",{scale:1},{scale:1.06,duration:36,ease:"power1.inOut"},0);

// Scene 1: BBC Satellite Map Locator
t.fromTo("#map-img",{scale:1},{scale:1.42,duration:5.0,ease:"power2.inOut"},0);
t.to("#loc-box",{opacity:1,scale:1,duration:.55,ease:"expo.out"},.6);
t.to("#loc-box",{scale:.88,duration:.9,ease:"power1.inOut"},1.8);
t.fromTo("#mk1",{x:60,opacity:0},{x:0,opacity:1,duration:.45,ease:"expo.out"},.55);
t.fromTo("#mcard",{opacity:0,x:80},{opacity:1,x:0,duration:.5,ease:"expo.out"},.7);
t.fromTo("#mT",{yPercent:115},{yPercent:0,duration:.6,ease:"expo.out"},.85);
t.fromTo("#ms",{yPercent:115},{yPercent:0,duration:.6,ease:"expo.out"},1.1);
t.to("#s-map",{opacity:0,duration:.6,ease:"power2.inOut"},4.7);t.set("#s-map",{display:"none"},5.35);
t.to("#hud",{opacity:1,duration:.45},5.15);

// Scene 2
t.set("#s2",{opacity:1},5.2);t.to("#b2",{scaleY:1,duration:.45,ease:"expo.out"},5.25);
t.fromTo("#s2a",{yPercent:115},{yPercent:0,duration:.55,ease:"expo.out"},5.4);
t.fromTo("#s2s",{opacity:0,y:18},{opacity:1,y:0,duration:.5},5.9);
t.to("#s2",{opacity:0,x:-50,duration:.45,ease:"power2.in"},10.75);

// Scene 3
t.set("#s3",{opacity:1},11.2);t.to("#b3",{scaleY:1,duration:.45,ease:"expo.out"},11.25);
t.fromTo("#s3a",{yPercent:115},{yPercent:0,duration:.55,ease:"expo.out"},11.4);
t.fromTo("#s3s",{opacity:0,y:18},{opacity:1,y:0,duration:.5},11.9);
t.to("#s3",{opacity:0,x:-50,duration:.45,ease:"power2.in"},16.95);

// Scene 4
t.set("#s4",{opacity:1},17.4);
t.fromTo("#s4a",{opacity:0,x:60},{opacity:1,x:0,duration:.4,ease:"expo.out"},17.45);t.to("#b4a",{scaleY:1,duration:.35},17.5);t.to("#s4a",{opacity:0,x:-40,duration:.3},19.25);
t.fromTo("#s4b",{opacity:0,x:60},{opacity:1,x:0,duration:.4,ease:"expo.out"},19.6);t.to("#b4b",{scaleY:1,duration:.35},19.65);t.to("#s4b",{opacity:0,x:-40,duration:.3},21.35);
t.fromTo("#s4c",{opacity:0,x:60},{opacity:1,x:0,duration:.45,ease:"expo.out"},21.7);t.to("#b4c",{scaleY:1,duration:.35},21.75);t.to("#s4",{opacity:0,x:-40,duration:.4},23.4);

// Scene 5 (Signature BBC White Highlight Strip)
t.to("#outro-dim",{opacity:.34,duration:.6},23.8);t.set("#s5",{opacity:1},23.8);
t.to("#wb5",{scaleX:1,duration:.55,ease:"expo.out"},23.9);
t.fromTo("#s5a",{yPercent:115},{yPercent:0,duration:.55,ease:"expo.out"},24.3);
t.fromTo("#s5s",{opacity:0,y:16},{opacity:1,y:0,duration:.5},24.75);
t.to("#s5",{opacity:0,duration:.45},29.7);

// Scene 6 (BBC End Slate)
t.to("#hud",{opacity:0,duration:.4},30.0);t.to("#outro-dim",{opacity:.84,duration:.8},30.1);t.set("#s6",{opacity:1},30.2);
t.to("#r6",{scaleX:1,duration:.55,ease:"expo.out"},30.35);
t.fromTo("#oT",{yPercent:115},{yPercent:0,duration:.65,ease:"expo.out"},30.55);
t.fromTo("#oS",{opacity:0,y:18},{opacity:1,y:0,duration:.5},31.1);
t.fromTo("#oG",{opacity:0,y:16},{opacity:1,y:0,duration:.5},31.45);
t.to("#outro-dim",{opacity:.97,duration:.9},35.0);
window.__timelines["safiya-bbc"]=t;})();
</script></body></html>""", encoding="utf-8")

def verify():
    for f in [OUT/"index.html",ASSETS/"bg_master.mp4",ASSETS/"map_crop.jpg",ASSETS/"audio.wav",FONTS/"Tajawal-Black.ttf",FONTS/"Tajawal-Bold.ttf",FONTS/"Tajawal-Medium.ttf"]:
        assert f.exists() and f.stat().st_size > 1000, f"Missing: {f}"

def main():
    OUT.mkdir(parents=True, exist_ok=True); ASSETS.mkdir(parents=True, exist_ok=True)
    download_fonts(); prepare_map(); build_bg_video(); build_audio(); write_html(); verify()
    if TMP.exists(): shutil.rmtree(TMP, ignore_errors=True)
    print("OK BBC")

if __name__ == "__main__": main()
