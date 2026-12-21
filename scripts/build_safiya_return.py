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
        run(["ffmpeg","-y","-i",str(src),"-vf","crop=iw:ih*0.60:0:ih*0.18,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,eq=contrast=1.12:saturation=0.80:brightness=-0.07","-q:v","2",str(dst)])
    else:
        run(["ffmpeg","-y","-f","lavfi","-i",f"color=c=#0B192C:s={W}x{H}:d=1","-frames:v","1",str(dst)])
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
            vf = f"setpts={slow:.4f}*PTS,scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},format=yuv420p,eq=contrast=1.08:saturation=0.90:brightness=-0.03,tpad=stop_mode=clone:stop_duration=3,trim=duration={per:.3f},setpts=PTS-STARTPTS"
            run(["ffmpeg","-y","-i",str(src),"-vf",vf,"-an","-c:v","libx264","-preset","veryfast","-crf","20","-r",str(FPS),"-g","15","-pix_fmt","yuv420p",str(seg)])
        else:
            fr = int(round(per * FPS))
            z = "min(zoom+0.0009,1.12)" if idx%2==0 else "if(eq(on,1),1.12,max(1.0,zoom-0.0009))"
            vf = f"scale={int(W*1.14)}:{int(H*1.14)}:force_original_aspect_ratio=increase,crop={int(W*1.14)}:{int(H*1.14)},zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={fr}:s={W}x{H}:fps={FPS},eq=contrast=1.08:saturation=0.90:brightness=-0.03,format=yuv420p"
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
        b0, b1, b2 = 0.997*b0+w*0.025, 0.985*b1+w*0.030, 0.950*b2+w*0.042
        # Al Jazeera Documentary warm D-minor harmonic bed + gentle frame-drum pulse
        sw = 0.6 + 0.4 * math.sin(2*math.pi*t/10.0)
        dr = 0.12*math.sin(2*math.pi*73.42*t) + 0.08*math.sin(2*math.pi*110.0*t) + 0.05*sw*math.sin(2*math.pi*146.83*t) + 0.035*sw*math.sin(2*math.pi*174.61*t)
        bt = t % 1.0
        drum = 0.12*math.exp(-bt*11)*math.sin(2*math.pi*72*bt)
        sub_bt = (t - 0.5) % 1.0
        rim = 0.045*math.exp(-sub_bt*28)*math.sin(2*math.pi*195*sub_bt)
        ht = sum((0.21*math.exp(-(t-h)*5.5)*math.sin(2*math.pi*(88-26*(t-h))*(t-h)) if 0<=t-h<0.65 else 0) + (0.065*math.exp(-(t-h)*75)*math.sin(2*math.pi*1420*(t-h)) if 0<=t-h<0.05 else 0) for h in hits)
        ev = t/0.6 if t<0.6 else (max(0.0,(DUR-t)/2.0) if t>DUR-2.0 else 1.0)
        s = int(max(-0.92, min(0.92, ((b0+b1+b2)*0.12+dr+drum+rim+ht)*ev)) * 32767)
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
html,body,#stage{width:1080px;height:1920px;overflow:hidden;background:#0B192C;color:#FFFFFF;font-family:'TJ',sans-serif;position:relative}
#bg-video{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;z-index:1}
#scrim{position:absolute;inset:0;z-index:2;background:linear-gradient(180deg,rgba(11,25,44,.70) 0%,rgba(11,25,44,.16) 28%,rgba(11,25,44,.22) 55%,rgba(11,25,44,.86) 84%,rgba(11,25,44,.96) 100%)}
#outro-dim{position:absolute;inset:0;z-index:3;background:#0B192C;opacity:0}
.ltr{direction:ltr;unicode-bidi:isolate}
.gold{color:#E8A317}

/* Top Al Jazeera Editorial Strap */
#hud{position:absolute;top:156px;left:56px;right:56px;z-index:20;display:flex;justify-content:space-between;align-items:center;opacity:0}
.aj-ribbon{display:inline-flex;align-items:stretch;background:rgba(11,25,44,.88);border-bottom:3px solid #E8A317}
.aj-gold-blk{background:#E8A317;color:#0B192C;font-weight:900;font-size:29px;padding:10px 24px 10px 28px;clip-path:polygon(14% 0,100% 0,100% 100%,0% 100%)}
.aj-txt{padding:10px 20px;font-size:29px;font-weight:700;color:#FFFFFF}

/* Bottom Progress Bar */
#pt{position:absolute;bottom:224px;left:56px;right:56px;height:6px;background:rgba(255,255,255,.22);z-index:20}
#pf{width:100%;height:100%;background:#E8A317;transform-origin:right center;transform:scaleX(0)}

/* Scene 1: Satellite Map Locator */
#s-map{position:absolute;inset:0;z-index:15;overflow:hidden;background:#0B192C}
#map-img{position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;transform-origin:50% 47%}
#m-sh{position:absolute;inset:0;background:radial-gradient(circle at 50% 47%,rgba(11,25,44,.12),rgba(11,25,44,.76) 72%,rgba(11,25,44,.95))}
#reticle{position:absolute;top:47%;left:50%;transform:translate(-50%,-50%) scale(1.5);width:190px;height:190px;border:3px solid rgba(232,163,23,.85);opacity:0}
#ret-in{position:absolute;top:50%;left:50%;width:20px;height:20px;margin:-10px 0 0 -10px;background:#E8A317;transform:rotate(45deg)}
#mt{position:absolute;bottom:278px;right:56px;left:56px}
.kicker{display:inline-block;background:#E8A317;color:#0B192C;font-size:28px;font-weight:900;padding:8px 28px 8px 34px;margin-bottom:14px;clip-path:polygon(8% 0,100% 0,100% 100%,0% 100%)}
.aj-card{background:rgba(11,25,44,.94);border-right:8px solid #E8A317;padding:26px 34px 34px;overflow:hidden}
.mk{overflow:hidden;display:block;line-height:1.2}
.ln{display:block}
#mT{font-size:98px;font-weight:900;color:#FFFFFF}
#ms{font-size:40px;font-weight:500;color:#E2E8F0;margin-top:8px}

/* Kinetic Documentary Scenes */
.sc{position:absolute;inset:0;z-index:12;display:flex;flex-direction:column;justify-content:flex-end;padding:180px 56px 268px;opacity:0}
.gold-rule{width:130px;height:8px;background:#E8A317;margin-bottom:20px;transform-origin:right center;transform:scaleX(0);clip-path:polygon(8% 0,100% 0,100% 100%,0% 100%)}
.panel{position:relative;background:rgba(11,25,44,.84);border-right:8px solid #E8A317;padding:26px 34px}
.kb{font-size:68px;font-weight:900;line-height:1.30;color:#FFFFFF;text-shadow:0 4px 20px rgba(0,0,0,.45)}
.km{font-size:40px;font-weight:500;color:#E2E8F0;margin-top:12px;line-height:1.38}
.tag-sm{display:inline-block;background:#E8A317;color:#0B192C;font-size:26px;font-weight:900;padding:5px 20px 5px 26px;margin-bottom:14px;clip-path:polygon(10% 0,100% 0,100% 100%,0% 100%)}

/* Scene 4 rapid AJ+ 01-03 switcher */
#s4w{position:relative;min-height:240px}
.s4i{position:absolute;right:0;bottom:0;left:0;opacity:0}

/* Scene 5 Signature AJ+ Gold Punch Card */
#s5{justify-content:center;padding-bottom:220px}
.gold-band{background:#E8A317;color:#0B192C;border-right:12px solid #FFFFFF;padding:30px 36px;transform-origin:right center;transform:scaleX(0)}
.gb-t{font-size:66px;font-weight:900;line-height:1.22;color:#0B192C}
.gb-s{font-size:46px;font-weight:900;color:#0B192C;margin-top:14px;line-height:1.35}

/* Scene 6 End Slate */
#s6{justify-content:center;align-items:center;text-align:center;padding:160px 56px 240px}
#r6{width:140px;height:10px;background:#E8A317;margin:0 auto 28px;transform:scaleX(0);clip-path:polygon(8% 0,100% 0,92% 100%,0% 100%)}
#oT{font-size:94px;font-weight:900;color:#FFFFFF;line-height:1.18}
#oS{font-size:34px;font-weight:900;color:#0B192C;background:#E8A317;padding:9px 30px;margin-top:26px;display:inline-block;clip-path:polygon(6% 0,100% 0,94% 100%,0% 100%)}
#oG{font-size:34px;font-weight:700;color:#F8FAFC;margin-top:22px}
</style></head><body>
<div id="stage" data-composition-id="safiya-aj" data-width="1080" data-height="1920" data-start="0" data-duration="36">
  <video id="bg-video" src="./assets/bg_master.mp4" data-start="0" data-duration="36" data-track-index="0" muted playsinline></video>
  <audio id="score" src="./assets/audio.wav" data-start="0" data-duration="36" data-volume="1"></audio>
  <div id="scrim"></div><div id="outro-dim"></div>

  <div id="hud">
    <div class="aj-ribbon"><span class="aj-gold-blk">تقرير ميداني</span><span class="aj-txt">الخرطوم بحري</span></div>
    <div class="aj-ribbon"><span class="aj-txt ltr">03 / 09 / 2026</span></div>
  </div>

  <div id="s-map">
    <img id="map-img" src="./assets/map_crop.jpg"/>
    <div id="m-sh"></div>
    <div id="reticle"><div id="ret-in"></div></div>
    <div id="mt">
      <div id="mk1" class="kicker">السودان · ملف العودة</div>
      <div id="mcard" class="aj-card">
        <span class="mk"><span id="mT" class="ln">حي الصافية</span></span>
        <span class="mk"><span id="ms" class="ln">على خريطة الخرطوم بحري.. شاهدٌ حي على زمنين</span></span>
      </div>
    </div>
  </div>

  <div id="s2" class="sc">
    <div id="gr2" class="gold-rule"></div>
    <div class="panel">
      <div class="kb"><span class="mk"><span id="s2a" class="ln">تغيّرت ملامح <span class="gold">الطريق</span></span></span></div>
      <div id="s2s" class="km">وبقيت الخطوة الأولى <span class="gold" style="font-weight:700">بدايةَ الحكاية</span> من جديد.</div>
    </div>
  </div>

  <div id="s3" class="sc">
    <div id="gr3" class="gold-rule"></div>
    <div class="panel">
      <div class="tag-sm">الذاكرة والمكان</div>
      <div class="kb"><span class="mk"><span id="s3a" class="ln">في <span class="gold">الزوايا نفسها</span> التي ألفت أصوات الناس</span></span></div>
      <div id="s3s" class="km">يمرّ الصمت اليوم محمّلاً بالذاكرة.</div>
    </div>
  </div>

  <div id="s4" class="sc"><div id="s4w">
    <div class="s4i" id="s4a"><div class="panel"><div class="tag-sm ltr">01 / 03</div><div class="kb"><span class="gold">طرقاتٌ تستعيد</span> إيقاع العبور اليومي</div></div></div>
    <div class="s4i" id="s4b"><div class="panel"><div class="tag-sm ltr">02 / 03</div><div class="kb"><span class="gold">خُضرةٌ صمدت</span> رغم طول الغياب</div></div></div>
    <div class="s4i" id="s4c"><div class="panel"><div class="tag-sm ltr">03 / 03</div><div class="kb"><span class="gold">وذاكرة حيّ</span> تأبى أن تنطفئ</div></div></div>
  </div></div>

  <div id="s5" class="sc">
    <div id="gb5" class="gold-band">
      <div class="gb-t"><span class="mk"><span id="s5a" class="ln">الأمكنة لا تُقاس بما فقدته..</span></span></div>
      <div id="s5s" class="gb-s">بل بمن يعودون إليها.</div>
    </div>
  </div>

  <div id="s6" class="sc">
    <div id="r6"></div>
    <div class="mk"><div id="oT" class="ln">الصافية... <span class="gold">نبضٌ يعود</span></div></div>
    <div id="oS">الخرطوم بحري · <span class="ltr">03 / 09 / 2026</span></div>
    <div id="oG">توثيق ميداني بصري</div>
  </div>

  <div id="pt"><div id="pf"></div></div>
</div>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script>
window.__timelines=window.__timelines||{};
(async()=>{await document.fonts.ready;const t=gsap.timeline({paused:true});
t.to("#pf",{scaleX:1,duration:36,ease:"none"},0);
t.fromTo("#bg-video",{scale:1},{scale:1.07,duration:36,ease:"power1.inOut"},0);

// Scene 1: Map
t.fromTo("#map-img",{scale:1},{scale:1.45,duration:5.0,ease:"power2.inOut"},0);
t.to("#reticle",{opacity:1,scale:1,rotation:90,duration:.7,ease:"expo.out"},.55);
t.to("#reticle",{scale:.86,duration:.9,ease:"power1.inOut"},1.8);
t.fromTo("#mk1",{x:65,opacity:0},{x:0,opacity:1,duration:.45,ease:"expo.out"},.55);
t.fromTo("#mcard",{opacity:0,x:80},{opacity:1,x:0,duration:.5,ease:"expo.out"},.7);
t.fromTo("#mT",{yPercent:115},{yPercent:0,duration:.6,ease:"expo.out"},.85);
t.fromTo("#ms",{yPercent:115},{yPercent:0,duration:.6,ease:"expo.out"},1.1);
t.to("#s-map",{opacity:0,duration:.6,ease:"power2.inOut"},4.7);t.set("#s-map",{display:"none"},5.35);
t.to("#hud",{opacity:1,duration:.45},5.15);

// Scene 2
t.set("#s2",{opacity:1},5.2);t.to("#gr2",{scaleX:1,duration:.45,ease:"expo.out"},5.25);
t.fromTo("#s2a",{yPercent:115},{yPercent:0,duration:.55,ease:"expo.out"},5.4);
t.fromTo("#s2s",{opacity:0,y:18},{opacity:1,y:0,duration:.5},5.95);
t.to("#s2",{opacity:0,x:-50,duration:.45,ease:"power2.in"},10.75);

// Scene 3
t.set("#s3",{opacity:1},11.2);t.to("#gr3",{scaleX:1,duration:.45,ease:"expo.out"},11.25);
t.fromTo("#s3a",{yPercent:115},{yPercent:0,duration:.55,ease:"expo.out"},11.4);
t.fromTo("#s3s",{opacity:0,y:18},{opacity:1,y:0,duration:.5},11.95);
t.to("#s3",{opacity:0,x:-50,duration:.45,ease:"power2.in"},16.95);

// Scene 4
t.set("#s4",{opacity:1},17.4);
t.fromTo("#s4a",{opacity:0,x:65},{opacity:1,x:0,duration:.30,ease:"expo.out"},17.42);t.to("#s4a",{opacity:0,x:-60,duration:.16,ease:"power2.in"},19.34);
t.fromTo("#s4b",{opacity:0,x:65},{opacity:1,x:0,duration:.30,ease:"expo.out"},19.50);t.to("#s4b",{opacity:0,x:-60,duration:.16,ease:"power2.in"},21.44);
t.fromTo("#s4c",{opacity:0,x:65},{opacity:1,x:0,duration:.32,ease:"expo.out"},21.60);t.to("#s4",{opacity:0,x:-55,duration:.20,ease:"power2.in"},23.54);

// Scene 5 (AJ+ Gold Punch Card)
t.to("#outro-dim",{opacity:.36,duration:.6},23.8);t.set("#s5",{opacity:1},23.8);
t.to("#gb5",{scaleX:1,duration:.55,ease:"expo.out"},23.9);
t.fromTo("#s5a",{yPercent:115},{yPercent:0,duration:.55,ease:"expo.out"},24.3);
t.fromTo("#s5s",{opacity:0,y:16},{opacity:1,y:0,duration:.5},24.75);
t.to("#s5",{opacity:0,duration:.45},29.7);

// Scene 6
t.to("#hud",{opacity:0,duration:.4},30.0);t.to("#outro-dim",{opacity:.84,duration:.8},30.1);t.set("#s6",{opacity:1},30.2);
t.to("#r6",{scaleX:1,duration:.55,ease:"expo.out"},30.35);
t.fromTo("#oT",{yPercent:115},{yPercent:0,duration:.65,ease:"expo.out"},30.55);
t.fromTo("#oS",{opacity:0,y:18},{opacity:1,y:0,duration:.45},30.85);
t.fromTo("#oG",{opacity:0,y:16},{opacity:1,y:0,duration:.45},31.10);
t.to("#outro-dim",{opacity:.97,duration:.9},35.0);
window.__timelines["safiya-aj"]=t;})();
</script></body></html>""", encoding="utf-8")

def verify():
    for f in [OUT/"index.html",ASSETS/"bg_master.mp4",ASSETS/"map_crop.jpg",ASSETS/"audio.wav",FONTS/"Tajawal-Black.ttf",FONTS/"Tajawal-Bold.ttf",FONTS/"Tajawal-Medium.ttf"]:
        assert f.exists() and f.stat().st_size > 1000, f"Missing: {f}"

def main():
    OUT.mkdir(parents=True, exist_ok=True); ASSETS.mkdir(parents=True, exist_ok=True)
    download_fonts(); prepare_map(); build_bg_video(); build_audio(); write_html(); verify()
    if TMP.exists(): shutil.rmtree(TMP, ignore_errors=True)
    print("OK AJ")

if __name__ == "__main__": main()
