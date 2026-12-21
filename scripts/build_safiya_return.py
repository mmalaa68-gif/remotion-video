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
        run(["ffmpeg","-y","-i",str(src),"-vf","crop=iw:ih*0.60:0:ih*0.18,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,eq=contrast=1.12:saturation=0.82:brightness=-0.06","-q:v","2",str(dst)])
    else:
        run(["ffmpeg","-y","-f","lavfi","-i",f"color=c=#0B1017:s={W}x{H}:d=1","-frames:v","1",str(dst)])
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
    sel, xf = items[:14], 0.45
    per = max(2.6, min(4.8, (DUR + xf * (len(sel)-1)) / len(sel)))
    segs = []
    for idx, (k, src) in enumerate(sel):
        seg = TMP / f"s_{idx:02d}.mp4"
        if k == "v":
            slow = max(1.0, min(3.2, per / probe_dur(src)))
            vf = f"setpts={slow:.4f}*PTS,scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},format=yuv420p,eq=contrast=1.08:saturation=0.88:brightness=-0.03,tpad=stop_mode=clone:stop_duration=3,trim=duration={per:.3f},setpts=PTS-STARTPTS"
            run(["ffmpeg","-y","-i",str(src),"-vf",vf,"-an","-c:v","libx264","-preset","veryfast","-crf","20","-r",str(FPS),"-g","15","-pix_fmt","yuv420p",str(seg)])
        else:
            fr = int(round(per * FPS))
            z = "min(zoom+0.0009,1.12)" if idx%2==0 else "if(eq(on,1),1.12,max(1.0,zoom-0.0009))"
            vf = f"scale={int(W*1.15)}:{int(H*1.15)}:force_original_aspect_ratio=increase,crop={int(W*1.15)}:{int(H*1.15)},zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={fr}:s={W}x{H}:fps={FPS},eq=contrast=1.08:saturation=0.88:brightness=-0.03,format=yuv420p"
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
        b0, b1, b2 = 0.997*b0+w*0.029, 0.985*b1+w*0.032, 0.950*b2+w*0.048
        sw = 0.55 + 0.45 * math.sin(2*math.pi*t/12.0)
        dr = 0.13*math.sin(2*math.pi*73.42*t)+0.08*math.sin(2*math.pi*110*t)+0.045*sw*math.sin(2*math.pi*174.61*t)
        bt = t % 1.0
        pl = 0.11*math.exp(-bt*14)*math.sin(2*math.pi*58*bt)
        ht = sum((0.24*math.exp(-(t-h)*5.2)*math.sin(2*math.pi*(82-28*(t-h))*(t-h)) if 0<=t-h<0.7 else 0) + (0.09*math.exp(-(t-h)*70)*math.sin(2*math.pi*1650*(t-h)) if 0<=t-h<0.06 else 0) for h in hits)
        ev = t/0.7 if t<0.7 else (max(0.0,(DUR-t)/2.0) if t>DUR-2 else 1.0)
        s = int(max(-0.92, min(0.92, ((b0+b1+b2)*0.16+dr+pl+ht)*ev)) * 32767)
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
html,body,#stage{width:1080px;height:1920px;overflow:hidden;background:#070A0E;color:#F8FAFC;font-family:'TJ',sans-serif;position:relative}
#bg-video{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;z-index:1}
#scrim{position:absolute;inset:0;z-index:2;background:linear-gradient(180deg,rgba(7,10,14,.62) 0%,rgba(7,10,14,.18) 28%,rgba(7,10,14,.22) 56%,rgba(7,10,14,.80) 84%,rgba(7,10,14,.94) 100%)}
#outro-dim{position:absolute;inset:0;z-index:3;background:#070A0E;opacity:0}
#hud{position:absolute;top:156px;left:64px;right:64px;z-index:20;display:flex;justify-content:space-between;opacity:0}
.pill{display:inline-flex;align-items:center;gap:12px;padding:10px 20px;background:rgba(7,10,14,.6);border:1px solid rgba(245,158,11,.5);border-radius:999px;font-size:26px;font-weight:700}
.dot{width:12px;height:12px;border-radius:50%;background:#F59E0B}
.ltr{direction:ltr;unicode-bidi:isolate}
#pt{position:absolute;bottom:224px;left:64px;right:64px;height:5px;background:rgba(248,250,252,.22);border-radius:4px;z-index:20;overflow:hidden}
#pf{width:100%;height:100%;background:#F59E0B;transform-origin:right center;transform:scaleX(0)}
#s-map{position:absolute;inset:0;z-index:15;overflow:hidden;background:#070A0E}
#map-img{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;transform-origin:50% 47%}
#m-sh{position:absolute;inset:0;background:radial-gradient(circle at 50% 47%,rgba(7,10,14,.08),rgba(7,10,14,.70) 72%,rgba(7,10,14,.92))}
#rw{position:absolute;top:47%;left:50%;transform:translate(-50%,-50%);width:240px;height:240px}
.rg{position:absolute;inset:0;border-radius:50%;border:3px solid #F59E0B;opacity:0;transform:scale(.25)}
#pc{position:absolute;top:50%;left:50%;width:28px;height:28px;margin:-14px 0 0 -14px;border-radius:50%;background:#F59E0B;box-shadow:0 0 0 8px rgba(245,158,11,.3);transform:scale(0)}
#mt{position:absolute;bottom:290px;right:68px;left:68px;text-align:right}
#mc{display:inline-block;font-size:28px;font-weight:700;color:#F59E0B;letter-spacing:2px;margin-bottom:12px}
.mk{overflow:hidden;display:block;line-height:1.18}
.ln{display:block}
#ms{font-size:46px;font-weight:700;color:#E2E8F0}
#mT{font-size:112px;font-weight:900;color:#FFF;text-shadow:0 10px 40px rgba(0,0,0,.65)}
.sc{position:absolute;inset:0;z-index:12;display:flex;flex-direction:column;justify-content:flex-end;padding:180px 68px 280px;opacity:0}
.ab{width:88px;height:8px;background:#F59E0B;margin-bottom:26px;transform-origin:right center;transform:scaleX(0);border-radius:4px}
.kb{font-size:86px;font-weight:900;line-height:1.18;color:#FFF;text-shadow:0 8px 34px rgba(0,0,0,.72)}
.ka{color:#F59E0B}
.km{font-size:44px;font-weight:700;color:#E2E8F0;margin-top:16px}
#s4w{position:relative;min-height:220px}
.s4i{position:absolute;right:0;bottom:0;left:0;opacity:0}
.bdg{display:inline-block;background:#F59E0B;color:#070A0E;font-size:32px;font-weight:900;padding:6px 20px;border-radius:6px;margin-bottom:16px}
#s5{justify-content:center;padding-bottom:220px}
#u5{width:360px;height:10px;background:#F59E0B;border-radius:6px;margin-top:24px;transform-origin:right center;transform:scaleX(0)}
#s6{justify-content:center;align-items:center;text-align:center;padding:160px 64px 240px}
#r6{width:220px;height:6px;background:#F59E0B;border-radius:4px;margin:26px auto;transform:scaleX(0)}
</style></head><body>
<div id="stage" data-composition-id="safiya-motion" data-width="1080" data-height="1920" data-start="0" data-duration="36">
  <video id="bg-video" src="./assets/bg_master.mp4" data-start="0" data-duration="36" data-track-index="0" muted playsinline></video>
  <audio id="score" src="./assets/audio.wav" data-start="0" data-duration="36" data-volume="1"></audio>
  <div id="scrim"></div><div id="outro-dim"></div>
  <div id="hud"><div class="pill"><span class="dot"></span><span>حي الصافية · بحري</span></div><div class="pill"><span class="ltr">03 / 09 / 2026</span></div></div>
  <div id="s-map"><img id="map-img" src="./assets/map_crop.jpg"/><div id="m-sh"></div><div id="rw"><div class="rg" id="g1"></div><div class="rg" id="g2"></div><div id="pc"></div></div><div id="mt"><span id="mc" class="ltr">15.63°N · 32.53°E</span><span class="mk"><span id="ms" class="ln">الخرطوم بحري</span></span><span class="mk"><span id="mT" class="ln">حي الصافية</span></span></div></div>
  <div id="s2" class="sc"><div id="b2" class="ab"></div><div class="kb"><span class="mk"><span id="s2a" class="ln">سنوات...</span></span><span class="mk"><span id="s2b" class="ln">والشارع يحفظ</span></span><span class="mk"><span id="s2c" class="ln ka">آثار الغياب</span></span></div><div id="s2s" class="km">توثيق حي من قلب الحي · صباح العودة</div></div>
  <div id="s3" class="sc"><div id="b3" class="ab"></div><div class="kb"><span class="mk"><span id="s3a" class="ln">نفس الزوايا...</span></span><span class="mk"><span id="s3b" class="ln">نفس الجدران...</span></span><span class="mk"><span id="s3c" class="ln ka">لكن الصمت تغيّر</span></span></div></div>
  <div id="s4" class="sc"><div id="s4w"><div class="s4i" id="s4a"><div class="bdg ltr">01</div><div class="kb">ترابٌ تحته خطوة</div></div><div class="s4i" id="s4b"><div class="bdg ltr">02</div><div class="kb">شجرٌ لم ينتظر</div></div><div class="s4i" id="s4c"><div class="bdg ltr">03</div><div class="kb ka">وحيٌّ يرفض أن يُنسى</div></div></div></div>
  <div id="s5" class="sc"><div class="kb"><span class="mk"><span id="s5a" class="ln">الحرب قد تُغلق باباً</span></span><span class="mk"><span id="s5b" class="ln">لكنها لا تمحو</span></span><span class="mk"><span id="s5c" class="ln ka">اسم المكان</span></span></div><div id="u5"></div></div>
  <div id="s6" class="sc"><div class="mk"><div id="oT" class="ln" style="font-size:98px;font-weight:900">الصافية... عائدون</div></div><div id="r6"></div><div id="oS" class="ltr" style="font-size:38px;font-weight:700;color:#F59E0B">03 / 09 / 2026</div><div id="oG" style="font-size:30px;color:#CBD5E1;margin-top:18px">الخرطوم بحري · توثيق ميداني حي</div></div>
  <div id="pt"><div id="pf"></div></div>
</div>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script>
window.__timelines=window.__timelines||{};
(async()=>{await document.fonts.ready;const t=gsap.timeline({paused:true});
t.to("#pf",{scaleX:1,duration:36,ease:"none"},0);
t.fromTo("#bg-video",{scale:1},{scale:1.08,duration:36,ease:"power1.inOut"},0);
t.fromTo("#map-img",{scale:1},{scale:1.48,duration:5,ease:"power2.inOut"},0);
t.to("#pc",{scale:1,duration:.45,ease:"back.out(2.2)"},.6);
t.to("#g1",{scale:1.35,opacity:.75,duration:.9,ease:"power2.out"},.8);t.to("#g1",{scale:1.85,opacity:0,duration:.8},1.7);
t.to("#g2",{scale:1.4,opacity:.65,duration:.9,ease:"power2.out"},2.1);t.to("#g2",{scale:2,opacity:0,duration:.8},3);
t.fromTo("#mc",{opacity:0,x:40},{opacity:1,x:0,duration:.55,ease:"power3.out"},.5);
t.fromTo("#ms",{yPercent:115},{yPercent:0,duration:.6,ease:"expo.out"},.75);
t.fromTo("#mT",{yPercent:115},{yPercent:0,duration:.7,ease:"expo.out"},.95);
t.to("#s-map",{opacity:0,scale:1.12,duration:.75,ease:"power3.inOut"},4.65);t.set("#s-map",{display:"none"},5.45);
t.to("#hud",{opacity:1,duration:.6},5.1);
t.set("#s2",{opacity:1},5.2);t.to("#b2",{scaleX:1,duration:.5,ease:"expo.out"},5.3);
t.fromTo("#s2a",{yPercent:115},{yPercent:0,duration:.55,ease:"expo.out"},5.4);
t.fromTo("#s2b",{yPercent:115},{yPercent:0,duration:.6,ease:"expo.out"},5.7);
t.fromTo("#s2c",{yPercent:115},{yPercent:0,duration:.65,ease:"expo.out"},6);
t.fromTo("#s2s",{opacity:0,y:24},{opacity:1,y:0,duration:.55},6.6);
t.to("#s2",{opacity:0,y:-36,duration:.55,ease:"power3.in"},10.65);
t.set("#s3",{opacity:1},11.2);t.to("#b3",{scaleX:1,duration:.5,ease:"expo.out"},11.3);
t.fromTo("#s3a",{x:90,opacity:0},{x:0,opacity:1,duration:.55,ease:"expo.out"},11.4);
t.fromTo("#s3b",{x:90,opacity:0},{x:0,opacity:1,duration:.55,ease:"expo.out"},11.85);
t.fromTo("#s3c",{x:90,opacity:0},{x:0,opacity:1,duration:.65,ease:"expo.out"},12.35);
t.to("#s3",{opacity:0,x:-70,duration:.55,ease:"power3.in"},16.85);
t.set("#s4",{opacity:1},17.4);
t.fromTo("#s4a",{opacity:0,y:45},{opacity:1,y:0,duration:.45,ease:"expo.out"},17.5);t.to("#s4a",{opacity:0,y:-35,duration:.35},19.25);
t.fromTo("#s4b",{opacity:0,y:45},{opacity:1,y:0,duration:.45,ease:"expo.out"},19.6);t.to("#s4b",{opacity:0,y:-35,duration:.35},21.35);
t.fromTo("#s4c",{opacity:0,y:45},{opacity:1,y:0,duration:.5,ease:"expo.out"},21.7);t.to("#s4",{opacity:0,y:-35,duration:.45},23.4);
t.to("#outro-dim",{opacity:.36,duration:.7},23.8);t.set("#s5",{opacity:1},23.8);
t.fromTo("#s5a",{yPercent:115},{yPercent:0,duration:.55,ease:"expo.out"},24);
t.fromTo("#s5b",{yPercent:115},{yPercent:0,duration:.55,ease:"expo.out"},24.5);
t.fromTo("#s5c",{yPercent:115},{yPercent:0,duration:.65,ease:"expo.out"},25);
t.to("#u5",{scaleX:1,duration:.75,ease:"expo.out"},25.55);t.to("#s5",{opacity:0,scale:.96,duration:.55},29.65);
t.to("#hud",{opacity:0,duration:.5},30);t.to("#outro-dim",{opacity:.78,duration:.9},30.1);t.set("#s6",{opacity:1},30.2);
t.fromTo("#oT",{yPercent:115},{yPercent:0,duration:.75,ease:"expo.out"},30.4);
t.to("#r6",{scaleX:1,duration:.7,ease:"expo.out"},31);
t.fromTo("#oS",{opacity:0,y:20},{opacity:1,y:0,duration:.55},31.3);
t.fromTo("#oG",{opacity:0,y:20},{opacity:1,y:0,duration:.55},31.65);
t.to("#outro-dim",{opacity:.96,duration:1},34.9);
window.__timelines["safiya-motion"]=t;})();
</script></body></html>""", encoding="utf-8")

def verify():
    for f in [OUT/"index.html",ASSETS/"bg_master.mp4",ASSETS/"map_crop.jpg",ASSETS/"audio.wav",FONTS/"Tajawal-Black.ttf",FONTS/"Tajawal-Bold.ttf",FONTS/"Tajawal-Medium.ttf"]:
        assert f.exists() and f.stat().st_size > 1000, f"Missing: {f}"

def main():
    OUT.mkdir(parents=True, exist_ok=True); ASSETS.mkdir(parents=True, exist_ok=True)
    download_fonts(); prepare_map(); build_bg_video(); build_audio(); write_html(); verify()
    if TMP.exists(): shutil.rmtree(TMP, ignore_errors=True)
    print("OK")

if __name__ == "__main__": main()
