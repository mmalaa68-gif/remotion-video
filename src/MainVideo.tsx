import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { MAP_DATA } from "./mapData";

const CLAMP = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);

/* NEW Emerald × Ivory × Obsidian Palette */
const EMERALD = "#0D2E26";
const EMERALD_HI = "#2E9E7A";
const IVORY = "#FAF7F0";
const IVORY_ALT = "#ECE7DA";
const INK = "#0A0F0E";
const CHAMPAGNE = "#D8B872";
const SLATE = "#4E5B57";
const FONT = "'CairoLocal', 'Noto Sans Arabic', sans-serif";

/* Multi-slice CMYK / Emerald transition wipe */
const ColorSliceWrap: React.FC<{
  duration: number;
  first?: boolean;
  last?: boolean;
  children: React.ReactNode;
}> = ({ duration, first = false, last = false, children }) => {
  const frame = useCurrentFrame();
  const enter = first ? 1 : interpolate(frame, [0, 22], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const exit = last ? 0 : interpolate(frame, [duration - 18, duration], [0, 1], { ...CLAMP, easing: EASE_IO });

  const s1 = interpolate(frame, [0, 16], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const s2 = interpolate(frame, [3, 19], [0, 1], { ...CLAMP, easing: EASE_OUT });

  return (
    <AbsoluteFill
      style={{
        clipPath: first ? undefined : `inset(0% ${(1 - enter) * 100}% 0% 0%)`,
        opacity: last ? 1 : 1 - exit * 0.92,
        transform: `translateX(${(1 - enter) * -36 + exit * 28}px)`,
      }}
    >
      {children}
      {!first && frame < 20 && (
        <>
          <div style={{ position: "absolute", top: 0, bottom: 0, right: `${s1 * 100}%`, width: 28, backgroundColor: EMERALD_HI, opacity: 1 - s1 }} />
          <div style={{ position: "absolute", top: 0, bottom: 0, right: `${s2 * 100}%`, width: 16, backgroundColor: CHAMPAGNE, opacity: 1 - s2 }} />
        </>
      )}
    </AbsoluteFill>
  );
};

/* Kinetic bottom marquee ticker */
const KineticTicker: React.FC<{ globalFrame: number; total: number }> = ({ globalFrame, total }) => {
  const progress = (globalFrame / (total - 1)) * 100;
  const xShift = (globalFrame * 2.4) % 1080;
  const txt = "مطبعة رقم  •  خبرة منذ 2001  •  الخرطوم بحري  •  الطباعة  •  التصميم  •  التجهيزات الطباعية  •  ";

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 8, backgroundColor: "rgba(255,255,255,0.12)" }}>
        <div style={{ width: `${progress}%`, height: "100%", background: `linear-gradient(90deg, ${EMERALD_HI}, ${CHAMPAGNE})` }} />
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 54,
          backgroundColor: INK,
          borderTop: `2px solid ${CHAMPAGNE}`,
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
        }}
      >
        <div
          style={{
            whiteSpace: "nowrap",
            fontSize: 24,
            fontWeight: 700,
            color: CHAMPAGNE,
            direction: "rtl",
            transform: `translateX(${xShift}px)`,
          }}
        >
          {txt.repeat(4)}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* SCENE 1 — EMERALD POSTER COVER (0–12s) */
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 14 } });
  const barW = interpolate(frame, [20, 95], [0, 880], { ...CLAMP, easing: EASE_OUT });

  return (
    <ColorSliceWrap duration={360} first>
      <AbsoluteFill style={{ backgroundColor: EMERALD, padding: "110px 76px 90px", direction: "rtl", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div>
          <div style={{ display: "inline-block", padding: "10px 26px", backgroundColor: CHAMPAGNE, color: INK, fontSize: 28, fontWeight: 900, marginBottom: 40, borderRadius: 4 }}>
            الخرطوم • الفصل الأول
          </div>
          <div style={{ fontSize: 252, fontWeight: 900, color: IVORY, direction: "ltr", textAlign: "right", lineHeight: 0.9, letterSpacing: -6, opacity: pop, transform: `translateY(${(1 - pop) * 44}px)` }}>
            2001
          </div>
          <div style={{ height: 10, width: barW, background: `linear-gradient(90deg, ${CHAMPAGNE}, ${EMERALD_HI})`, margin: "32px 0" }} />
          <div style={{ fontSize: 88, fontWeight: 900, color: IVORY, lineHeight: 1.2, opacity: pop }}>
            طارق لخدمات الطباعة
          </div>
          <div style={{ fontSize: 44, fontWeight: 600, color: CHAMPAGNE, marginTop: 18 }}>
            البداية التي صنعت الخبرة
          </div>
        </div>

        <div style={{ width: "100%", height: 550, overflow: "hidden", border: `4px solid ${CHAMPAGNE}`, borderRadius: 8, position: "relative" }}>
          <Img src={staticFile("bg_press1.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(frame, [0, 360], [1.03, 1.15], CLAMP)})` }} />
          <div style={{ position: "absolute", bottom: 20, left: 20, display: "flex", gap: 10 }}>
            {[EMERALD_HI, CHAMPAGNE, IVORY, INK].map((c, i) => (
              <div key={i} style={{ width: 26, height: 26, backgroundColor: c, border: "1.5px solid #fff" }} />
            ))}
          </div>
        </div>
      </AbsoluteFill>
    </ColorSliceWrap>
  );
};

/* SCENE 2 — IVORY & EMERALD SPLIT (11–26s) */
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const beats = [
    { num: "01", title: "إتقان الحرفة", sub: "جودة صُنعت بالممارسة اليومية وتفاصيل الطباعة الدقيقة." },
    { num: "02", title: "بناء الخبرة", sub: "استمرارية راسخة عبر السنوات تصنع مرجعية حقيقية." },
    { num: "03", title: "ثقة العملاء", sub: "شراكات طويلة ومخرجات يُعتمد عليها في كل عمل." },
  ];
  const idx = frame < 150 ? 0 : frame < 300 ? 1 : 2;
  const local = frame - idx * 150;
  const b = beats[idx];
  const enter = interpolate(local, [0, 22], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const exit = interpolate(local, [126, 148], [0, 1], { ...CLAMP, easing: EASE_IO });

  return (
    <ColorSliceWrap duration={450}>
      <AbsoluteFill style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ flex: 1, backgroundColor: IVORY, padding: "110px 76px 52px", direction: "rtl", display: "flex", flexDirection: "column", justifyContent: "flex-end", position: "relative" }}>
          <div style={{ position: "absolute", top: 96, left: 72, fontSize: 184, fontWeight: 900, color: EMERALD_HI, fontFamily: "monospace", direction: "ltr", opacity: enter * (1 - exit), lineHeight: 0.9 }}>
            {b.num}
          </div>
          <div style={{ fontSize: 112, fontWeight: 900, color: EMERALD, lineHeight: 1.15, opacity: enter * (1 - exit), transform: `translateY(${(1 - enter) * 40 - exit * 24}px)` }}>
            {b.title}
          </div>
        </div>
        <div style={{ flex: 1, backgroundColor: EMERALD, padding: "52px 76px 96px", direction: "rtl", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ fontSize: 46, color: IVORY, fontWeight: 600, lineHeight: 1.5, opacity: enter * (1 - exit) }}>{b.sub}</div>
          <div style={{ width: "100%", height: 400, overflow: "hidden", border: `4px solid ${CHAMPAGNE}`, borderRadius: 8 }}>
            <Img src={staticFile("bg_press2.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(frame, [0, 450], [1.04, 1.16], CLAMP)})` }} />
          </div>
        </div>
      </AbsoluteFill>
    </ColorSliceWrap>
  );
};

/* SCENE 3 — OBSIDIAN & EMERALD LINE (25–38s) */
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const lineW = interpolate(frame, [20, 120], [0, 920], { ...CLAMP, easing: EASE_OUT });
  const op = interpolate(frame, [22, 62, 320, 365], [0, 1, 1, 0], CLAMP);

  return (
    <ColorSliceWrap duration={390}>
      <AbsoluteFill style={{ backgroundColor: INK, justifyContent: "center", padding: "0 82px", direction: "rtl" }}>
        <div style={{ opacity: op }}>
          <div style={{ fontSize: 38, color: EMERALD_HI, fontWeight: 800, marginBottom: 30 }}>نقطة التحوّل</div>
          <div style={{ fontSize: 108, fontWeight: 900, color: IVORY, lineHeight: 1.25 }}>تتغيّر الظروف</div>
          <div style={{ height: 9, width: lineW, background: `linear-gradient(90deg, ${EMERALD_HI}, ${CHAMPAGNE})`, margin: "44px 0" }} />
          <div style={{ fontSize: 108, fontWeight: 900, color: CHAMPAGNE, lineHeight: 1.25 }}>ويبقى الأثر</div>
          <div style={{ fontSize: 44, color: "#B5C2BE", marginTop: 42, lineHeight: 1.5 }}>
            ما يُبنى على خبرةٍ حقيقية لا يبدأ من الصفر
          </div>
        </div>
      </AbsoluteFill>
    </ColorSliceWrap>
  );
};

/* SCENE 4 — REAL SATELLITE MAP (37–50s) */
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { x: kx, y: ky } = MAP_DATA.khartoum;
  const { x: rx, y: ry } = MAP_DATA.raqam;
  const cx = (kx + rx) / 2 - 48;
  const cy = (ky + ry) / 2;

  const wideScale = interpolate(frame, [0, 210], [1.0, 1.56], { ...CLAMP, easing: EASE_OUT });
  const cross = interpolate(frame, [172, 224], [0, 1], { ...CLAMP, easing: EASE_IO });
  const siteScale = interpolate(frame, [172, 390], [1.02, 1.26], { ...CLAMP, easing: EASE_OUT });
  const routeDraw = interpolate(frame, [38, 162], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const pulse = (frame % 44) / 44;
  const cardIn = spring({ frame: Math.max(0, frame - 205), fps, config: { damping: 14 } });

  return (
    <ColorSliceWrap duration={390}>
      <AbsoluteFill style={{ backgroundColor: INK, overflow: "hidden" }}>
        <AbsoluteFill style={{ opacity: 1 - cross, transform: `scale(${wideScale})` }}>
          <Img src={staticFile("map_wide.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <path d={`M ${kx} ${ky} Q ${cx} ${cy} ${rx} ${ry}`} fill="none" stroke={EMERALD_HI} strokeWidth={10} strokeLinecap="round" strokeDasharray={900} strokeDashoffset={900 * (1 - routeDraw)} />
            <circle cx={kx} cy={ky} r={18} fill={IVORY} stroke={EMERALD} strokeWidth={5} />
            <circle cx={rx} cy={ry} r={22 + pulse * 62} fill="none" stroke={EMERALD_HI} strokeWidth={5} opacity={routeDraw > 0.78 ? 1 - pulse : 0} />
            <circle cx={rx} cy={ry} r={20} fill={CHAMPAGNE} stroke={INK} strokeWidth={5} />
          </svg>
        </AbsoluteFill>
        <AbsoluteFill style={{ opacity: cross, transform: `scale(${siteScale})` }}>
          <Img src={staticFile("map_zoom.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <circle cx={540} cy={960} r={30 + pulse * 98} fill="none" stroke={EMERALD_HI} strokeWidth={5} opacity={1 - pulse} />
            <circle cx={540} cy={960} r={22} fill={CHAMPAGNE} stroke={IVORY} strokeWidth={6} />
          </svg>
        </AbsoluteFill>
        <div style={{ position: "absolute", top: 76, left: 68, right: 68, backgroundColor: IVORY, padding: "26px 40px", borderRight: `12px solid ${EMERALD_HI}`, direction: "rtl" }}>
          <div style={{ fontSize: 34, color: SLATE, fontWeight: 700 }}>{cross < 0.5 ? "من الخرطوم إلى الخرطوم بحري" : "الموقع الجديد"}</div>
          <div style={{ fontSize: 112, color: EMERALD, fontWeight: 900, direction: "ltr", textAlign: "right", lineHeight: 0.95 }}>2026</div>
        </div>
        <div style={{ position: "absolute", bottom: 96, left: 68, right: 68, backgroundColor: EMERALD, padding: "32px 40px", direction: "rtl", opacity: cardIn, transform: `translateY(${(1 - cardIn) * 38}px)`, borderBottom: `10px solid ${CHAMPAGNE}` }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: IVORY }}>مطبعة رقم — الخرطوم بحري</div>
          <div style={{ fontSize: 28, color: CHAMPAGNE, fontFamily: "monospace", direction: "ltr", textAlign: "right", marginTop: 10 }}>15.627336 , 32.532690</div>
        </div>
      </AbsoluteFill>
    </ColorSliceWrap>
  );
};

/* SCENE 5 — CAPABILITIES BANDS (49–63s) */
const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rows = [
    { num: "01", title: "الطباعة", desc: "أوفست • ديجيتال • كتب ومطبوعات تجارية", bg: EMERALD, fg: IVORY, acc: CHAMPAGNE },
    { num: "02", title: "التصميم", desc: "إخراج فني وهوية بصرية دقيقة للطباعة", bg: IVORY_ALT, fg: INK, acc: EMERALD },
    { num: "03", title: "التجهيزات الطباعية", desc: "قص • تجليد • تغليف وتشطيب احترافي", bg: EMERALD_HI, fg: IVORY, acc: IVORY },
  ];

  return (
    <ColorSliceWrap duration={420}>
      <AbsoluteFill style={{ backgroundColor: IVORY, padding: "100px 64px 96px", direction: "rtl", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 34, color: EMERALD_HI, fontWeight: 800, marginBottom: 10 }}>المرحلة الجديدة • 2026</div>
          <div style={{ fontSize: 82, color: INK, fontWeight: 900, lineHeight: 1.15 }}>خدمات مطبعة رقم</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          {rows.map((r, i) => {
            const pop = spring({ frame: Math.max(0, frame - 20 - i * 24), fps, config: { damping: 14 } });
            return (
              <div key={i} style={{ backgroundColor: r.bg, color: r.fg, padding: "44px 44px", display: "flex", justifyContent: "space-between", alignItems: "center", borderRadius: 8, transform: `translateX(${(1 - pop) * 90}px)`, opacity: pop }}>
                <div>
                  <div style={{ fontSize: 58, fontWeight: 900, lineHeight: 1.2 }}>{r.title}</div>
                  <div style={{ fontSize: 32, opacity: 0.9, marginTop: 10, fontWeight: 600 }}>{r.desc}</div>
                </div>
                <div style={{ fontSize: 78, fontWeight: 900, fontFamily: "monospace", direction: "ltr", color: r.acc }}>{r.num}</div>
              </div>
            );
          })}
        </div>
        <div style={{ width: "100%", height: 320, overflow: "hidden", border: `4px solid ${EMERALD}`, borderRadius: 8 }}>
          <Img src={staticFile("bg_press3.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(frame, [0, 420], [1.02, 1.14], CLAMP)})` }} />
        </div>
      </AbsoluteFill>
    </ColorSliceWrap>
  );
};

/* SCENE 6 — FINALE WITH DUAL QR */
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headIn = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 14 } });
  const qrIn = spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 15 } });
  const fadeOut = interpolate(frame, [360, 388], [1, 0], CLAMP);

  return (
    <ColorSliceWrap duration={390} last>
      <AbsoluteFill style={{ backgroundColor: EMERALD, opacity: fadeOut, padding: "110px 68px 110px", direction: "rtl", display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ textAlign: "center", width: "100%", opacity: headIn, transform: `translateY(${(1 - headIn) * 32}px)` }}>
          <div style={{ fontSize: 34, color: CHAMPAGNE, fontWeight: 800, marginBottom: 14 }}>خبرة منذ 2001 • الخرطوم بحري</div>
          <div style={{ fontSize: 148, fontWeight: 900, color: IVORY, lineHeight: 1.12 }}>مطبعة <span style={{ color: CHAMPAGNE }}>رقم</span></div>
          <div style={{ height: 8, width: 220, backgroundColor: EMERALD_HI, margin: "28px auto" }} />
          <div style={{ fontSize: 44, color: IVORY_ALT, fontWeight: 600 }}>إرثُ خبرة… ورؤيةُ مستقبل</div>
        </div>

        <div style={{ display: "flex", gap: 48, justifyContent: "center", width: "100%", opacity: qrIn, transform: `translateY(${(1 - qrIn) * 36}px)` }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <div style={{ padding: 14, backgroundColor: "#FFFFFF", border: `5px solid ${EMERALD_HI}`, borderRadius: 10 }}>
              <Img src={staticFile("qr_whatsapp.png")} style={{ width: 256, height: 256, display: "block" }} />
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: IVORY }}>واتساب مباشر</div>
            <div style={{ fontSize: 28, fontFamily: "monospace", direction: "ltr", color: CHAMPAGNE }}>0912431693</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <div style={{ padding: 14, backgroundColor: "#FFFFFF", border: `5px solid ${CHAMPAGNE}`, borderRadius: 10 }}>
              <Img src={staticFile("qr_maps.png")} style={{ width: 256, height: 256, display: "block" }} />
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: IVORY }}>الموقع على الخريطة</div>
            <div style={{ fontSize: 28, color: CHAMPAGNE }}>خرائط قوقل</div>
          </div>
        </div>

        <div style={{ width: "100%", borderTop: "2px solid rgba(250,247,240,0.22)", paddingTop: 28, textAlign: "center", opacity: qrIn }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: IVORY }}>
            واتساب واتصال: <span style={{ fontFamily: "monospace", direction: "ltr", color: CHAMPAGNE }}>0912431693</span>
          </div>
          <div style={{ fontSize: 36, fontWeight: 700, color: IVORY_ALT, marginTop: 10 }}>
            اتصال: <span style={{ fontFamily: "monospace", direction: "ltr" }}>0121212414</span>
          </div>
        </div>
      </AbsoluteFill>
    </ColorSliceWrap>
  );
};

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ fontFamily: FONT, backgroundColor: EMERALD }}>
      <style>{`
        @font-face {
          font-family: 'CairoLocal';
          src: url('${staticFile("fonts/Cairo-Bold.ttf")}') format('truetype');
          font-weight: 100 900;
          font-display: block;
        }
      `}</style>
      <Sequence from={0} durationInFrames={360}><Scene1 /></Sequence>
      <Sequence from={330} durationInFrames={450}><Scene2 /></Sequence>
      <Sequence from={750} durationInFrames={390}><Scene3 /></Sequence>
      <Sequence from={1110} durationInFrames={390}><Scene4 /></Sequence>
      <Sequence from={1470} durationInFrames={420}><Scene5 /></Sequence>
      <Sequence from={1860} durationInFrames={390}><Scene6 /></Sequence>
      <KineticTicker globalFrame={frame} total={durationInFrames} />
    </AbsoluteFill>
  );
};
