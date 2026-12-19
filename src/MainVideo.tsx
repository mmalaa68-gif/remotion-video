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
import { AUDIO_ENERGY } from "./audioEnergy";

const CLAMP = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);

/* NEW Swiss Editorial Print Palette */
const PAPER = "#F5F2EB";
const PAPER_DIM = "#E7E2D6";
const INK = "#0A0C10";
const RED = "#C83E2B";     // Print registration vermilion
const GOLD = "#B8934A";    // Warm editorial brass
const GRAY = "#5A5F6B";
const FONT = "'CairoLocal', 'Noto Sans Arabic', sans-serif";

const getEnergy = (gf: number): number =>
  AUDIO_ENERGY[Math.max(0, Math.min(AUDIO_ENERGY.length - 1, Math.round(gf)))] ?? 0;

/* Crisp Swiss crop & color-bar overlay */
const SwissHUD: React.FC<{ globalFrame: number; total: number }> = ({ globalFrame, total }) => {
  const progress = (globalFrame / (total - 1)) * 100;
  const darkScene = (globalFrame >= 750 && globalFrame < 1470) || globalFrame >= 1860;
  const fg = darkScene ? PAPER : INK;
  const line = darkScene ? "rgba(245,242,235,0.28)" : "rgba(10,12,16,0.22)";

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 8, backgroundColor: line }}>
        <div style={{ width: `${progress}%`, height: "100%", backgroundColor: RED }} />
      </div>
      {/* Corner registration ticks */}
      {[
        { top: 44, left: 44 },
        { top: 44, right: 44 },
        { bottom: 44, left: 44 },
        { bottom: 44, right: 44 },
      ].map((p, i) => (
        <svg key={i} width={20} height={20} style={{ position: "absolute", ...p }}>
          <line x1={10} y1={0} x2={10} y2={20} stroke={line} strokeWidth={2} />
          <line x1={0} y1={10} x2={20} y2={10} stroke={line} strokeWidth={2} />
        </svg>
      ))}
      <div style={{ position: "absolute", top: 38, left: 82, right: 82, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 22, fontWeight: 700, color: fg, opacity: 0.72, direction: "rtl" }}>
        <span>مطبعة رقم • ملف تعريفي</span>
        <span style={{ fontFamily: "monospace", direction: "ltr" }}>2001 — 2026</span>
      </div>
    </AbsoluteFill>
  );
};

/* Horizontal hard editorial wipe (like turning a printed press sheet!) */
const SheetTurn: React.FC<{ duration: number; first?: boolean; last?: boolean; children: React.ReactNode }> = ({
  duration,
  first = false,
  last = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const enter = first ? 1 : interpolate(frame, [0, 20], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const exit = last ? 0 : interpolate(frame, [duration - 18, duration], [0, 1], { ...CLAMP, easing: EASE_IO });
  return (
    <AbsoluteFill
      style={{
        clipPath: first ? undefined : `inset(0% 0% 0% ${(1 - enter) * 100}%)`,
        transform: `translateX(${(1 - enter) * 60 - exit * 40}px)`,
        opacity: last ? 1 : 1 - exit * 0.9,
      }}
    >
      {children}
      {!first && frame < 22 && (
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${(1 - enter) * 100}%`, width: 8, backgroundColor: RED }} />
      )}
    </AbsoluteFill>
  );
};

/* SCENE 1 — BRIGHT COTTON PAPER POSTER (0–12s) */
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const y1 = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 14 } });
  const y2 = spring({ frame: Math.max(0, frame - 32), fps, config: { damping: 15 } });
  const barW = interpolate(frame, [20, 95], [0, 900], { ...CLAMP, easing: EASE_OUT });
  const photoSlide = interpolate(frame, [0, 360], [1.02, 1.12], CLAMP);

  return (
    <SheetTurn duration={360} first>
      <AbsoluteFill style={{ backgroundColor: PAPER, padding: "140px 80px 100px", direction: "rtl", justifyContent: "space-between" }}>
        <div>
          <div style={{ display: "inline-block", padding: "10px 26px", backgroundColor: RED, color: PAPER, fontSize: 30, fontWeight: 800, marginBottom: 42 }}>
            الفصل الأول • التأسيس
          </div>
          <div style={{ fontSize: 258, fontWeight: 900, color: INK, direction: "ltr", textAlign: "right", lineHeight: 0.9, letterSpacing: -6, opacity: y1, transform: `translateY(${(1 - y1) * 50}px)` }}>
            2001
          </div>
          <div style={{ height: 10, width: barW, backgroundColor: INK, margin: "38px 0" }} />
          <div style={{ fontSize: 92, fontWeight: 900, color: INK, lineHeight: 1.2, opacity: y2, transform: `translateY(${(1 - y2) * 38}px)` }}>
            طارق لخدمات الطباعة
          </div>
          <div style={{ fontSize: 46, fontWeight: 600, color: GRAY, marginTop: 18, opacity: y2 }}>
            الخرطوم — البداية الحقيقية
          </div>
        </div>

        {/* Sliced real print photo strip framed like a Swiss art poster */}
        <div style={{ width: "100%", height: 560, overflow: "hidden", border: `4px solid ${INK}`, position: "relative" }}>
          <Img src={staticFile("bg_press1.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${photoSlide})`, filter: "grayscale(25%) contrast(1.12)" }} />
          <div style={{ position: "absolute", bottom: 24, left: 24, display: "flex", gap: 10 }}>
            {["#00AEEF", "#EC008C", "#FFF200", INK].map((c, i) => (
              <div key={i} style={{ width: 28, height: 28, backgroundColor: c, border: "1.5px solid #fff" }} />
            ))}
          </div>
        </div>
      </AbsoluteFill>
    </SheetTurn>
  );
};

/* SCENE 2 — KINETIC 50/50 SPLIT PAPER & INK (11–26s) */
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
  const photoY = interpolate(frame, [0, 450], [-20, 20], CLAMP);

  return (
    <SheetTurn duration={450}>
      <AbsoluteFill style={{ flexDirection: "column" }}>
        {/* Top half: deep ink */}
        <div style={{ flex: 1, backgroundColor: INK, padding: "130px 80px 60px", direction: "rtl", justifyContent: "flex-end", display: "flex", flexDirection: "column", position: "relative" }}>
          <div style={{ position: "absolute", top: 120, left: 72, fontSize: 180, fontWeight: 900, color: RED, fontFamily: "monospace", direction: "ltr", opacity: enter * (1 - exit), lineHeight: 0.9 }}>
            {b.num}
          </div>
          <div style={{ fontSize: 112, fontWeight: 900, color: PAPER, lineHeight: 1.15, opacity: enter * (1 - exit), transform: `translateY(${(1 - enter) * 40 - exit * 26}px)` }}>
            {b.title}
          </div>
        </div>
        {/* Bottom half: warm paper + real offset press photo */}
        <div style={{ flex: 1, backgroundColor: PAPER, padding: "56px 80px 90px", direction: "rtl", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ fontSize: 46, color: INK, fontWeight: 600, lineHeight: 1.5, opacity: enter * (1 - exit), transform: `translateY(${(1 - enter) * 28}px)` }}>
            {b.sub}
          </div>
          <div style={{ width: "100%", height: 420, overflow: "hidden", border: `4px solid ${INK}` }}>
            <Img src={staticFile("bg_press2.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(1.1) translateY(${photoY}px)` }} />
          </div>
        </div>
      </AbsoluteFill>
    </SheetTurn>
  );
};

/* SCENE 3 — HARD INVERTED INK BLACK (25–38s) */
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const energy = getEnergy(750 + frame);
  const lineW = interpolate(frame, [20, 120], [0, 1080], { ...CLAMP, easing: EASE_OUT });
  const op = interpolate(frame, [25, 65, 320, 365], [0, 1, 1, 0], CLAMP);

  return (
    <SheetTurn duration={390}>
      <AbsoluteFill style={{ backgroundColor: INK, justifyContent: "center", padding: "0 86px", direction: "rtl" }}>
        <div style={{ opacity: op }}>
          <div style={{ fontSize: 38, color: RED, fontWeight: 800, marginBottom: 32 }}>نقطة التحوّل</div>
          <div style={{ fontSize: 108, fontWeight: 900, color: PAPER, lineHeight: 1.25 }}>تتغيّر الظروف</div>
          <div style={{ height: 8 + energy * 4, width: lineW, backgroundColor: RED, margin: "44px 0" }} />
          <div style={{ fontSize: 108, fontWeight: 900, color: GOLD, lineHeight: 1.25 }}>ويبقى الأثر</div>
          <div style={{ fontSize: 44, color: "#B8BDC7", marginTop: 44, lineHeight: 1.5 }}>
            ما يُبنى على خبرةٍ حقيقية لا يبدأ من الصفر
          </div>
        </div>
      </AbsoluteFill>
    </SheetTurn>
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
    <SheetTurn duration={390}>
      <AbsoluteFill style={{ backgroundColor: INK, overflow: "hidden" }}>
        <AbsoluteFill style={{ opacity: 1 - cross, transform: `scale(${wideScale})` }}>
          <Img src={staticFile("map_wide.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <path d={`M ${kx} ${ky} Q ${cx} ${cy} ${rx} ${ry}`} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeDasharray={900} strokeDashoffset={900 * (1 - routeDraw)} />
            <circle cx={kx} cy={ky} r={18} fill={PAPER} stroke={INK} strokeWidth={5} />
            <circle cx={rx} cy={ry} r={22 + pulse * 62} fill="none" stroke={RED} strokeWidth={5} opacity={routeDraw > 0.78 ? 1 - pulse : 0} />
            <circle cx={rx} cy={ry} r={20} fill={RED} stroke={PAPER} strokeWidth={5} />
          </svg>
        </AbsoluteFill>
        <AbsoluteFill style={{ opacity: cross, transform: `scale(${siteScale})` }}>
          <Img src={staticFile("map_zoom.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <circle cx={540} cy={960} r={30 + pulse * 98} fill="none" stroke={RED} strokeWidth={5} opacity={1 - pulse} />
            <circle cx={540} cy={960} r={22} fill={RED} stroke={PAPER} strokeWidth={6} />
          </svg>
        </AbsoluteFill>

        {/* Bold Editorial Stamp Top */}
        <div style={{ position: "absolute", top: 112, left: 68, right: 68, backgroundColor: PAPER, padding: "28px 42px", borderRight: `12px solid ${RED}`, direction: "rtl" }}>
          <div style={{ fontSize: 34, color: GRAY, fontWeight: 700 }}>{cross < 0.5 ? "من الخرطوم إلى الخرطوم بحري" : "الموقع الجديد"}</div>
          <div style={{ fontSize: 116, color: INK, fontWeight: 900, direction: "ltr", textAlign: "right", lineHeight: 0.95 }}>2026</div>
        </div>

        {/* Clean Bottom Site Strip */}
        <div style={{ position: "absolute", bottom: 96, left: 68, right: 68, backgroundColor: INK, padding: "34px 42px", direction: "rtl", opacity: cardIn, transform: `translateY(${(1 - cardIn) * 40}px)`, borderBottom: `10px solid ${RED}` }}>
          <div style={{ fontSize: 58, fontWeight: 900, color: PAPER }}>مطبعة رقم — الخرطوم بحري</div>
          <div style={{ fontSize: 28, color: GOLD, fontFamily: "monospace", direction: "ltr", textAlign: "right", marginTop: 10 }}>
            15.627336 , 32.532690
          </div>
        </div>
      </AbsoluteFill>
    </SheetTurn>
  );
};

/* SCENE 5 — SWISS MAGAZINE STRIPS (49–63s) */
const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rows = [
    { num: "01", title: "الطباعة", desc: "أوفست • ديجيتال • كتب ومطبوعات تجارية", bg: INK, fg: PAPER, acc: RED },
    { num: "02", title: "التصميم", desc: "إخراج فني وهوية بصرية دقيقة للطباعة", bg: PAPER_DIM, fg: INK, acc: INK },
    { num: "03", title: "التجهيزات الطباعية", desc: "قص • تجليد • تغليف وتشطيب احترافي", bg: RED, fg: PAPER, acc: PAPER },
  ];

  return (
    <SheetTurn duration={420}>
      <AbsoluteFill style={{ backgroundColor: PAPER, padding: "120px 64px 80px", direction: "rtl", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 34, color: RED, fontWeight: 800, marginBottom: 10 }}>المرحلة الجديدة • 2026</div>
          <div style={{ fontSize: 82, color: INK, fontWeight: 900, lineHeight: 1.15 }}>خدمات مطبعة رقم</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          {rows.map((r, i) => {
            const pop = spring({ frame: Math.max(0, frame - 20 - i * 24), fps, config: { damping: 14 } });
            return (
              <div
                key={i}
                style={{
                  backgroundColor: r.bg,
                  color: r.fg,
                  padding: "46px 46px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  transform: `translateX(${(1 - pop) * 100}px)`,
                  opacity: pop,
                }}
              >
                <div>
                  <div style={{ fontSize: 58, fontWeight: 900, lineHeight: 1.2 }}>{r.title}</div>
                  <div style={{ fontSize: 32, opacity: 0.88, marginTop: 10, fontWeight: 600 }}>{r.desc}</div>
                </div>
                <div style={{ fontSize: 78, fontWeight: 900, fontFamily: "monospace", direction: "ltr", color: r.acc, opacity: 0.9 }}>
                  {r.num}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ width: "100%", height: 320, overflow: "hidden", border: `4px solid ${INK}` }}>
          <Img src={staticFile("bg_press3.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${interpolate(frame, [0, 420], [1.02, 1.14], CLAMP)})` }} />
        </div>
      </AbsoluteFill>
    </SheetTurn>
  );
};

/* SCENE 6 — LUXURY END CARD WITH DUAL QR (WHATSAPP 0912431693 + MAPS) */
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headIn = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 14 } });
  const qrIn = spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 15 } });
  const fadeOut = interpolate(frame, [360, 388], [1, 0], CLAMP);

  return (
    <SheetTurn duration={390} last>
      <AbsoluteFill style={{ backgroundColor: INK, opacity: fadeOut, padding: "120px 68px 96px", direction: "rtl", display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ textAlign: "center", width: "100%", opacity: headIn, transform: `translateY(${(1 - headIn) * 32}px)` }}>
          <div style={{ fontSize: 34, color: RED, fontWeight: 800, letterSpacing: 1, marginBottom: 14 }}>
            خبرة منذ 2001 • الخرطوم بحري
          </div>
          <div style={{ fontSize: 148, fontWeight: 900, color: PAPER, lineHeight: 1.12 }}>
            مطبعة <span style={{ color: GOLD }}>رقم</span>
          </div>
          <div style={{ height: 8, width: 220, backgroundColor: RED, margin: "28px auto" }} />
          <div style={{ fontSize: 44, color: "#E2E8F0", fontWeight: 600 }}>إرثُ خبرة… ورؤيةُ مستقبل</div>
        </div>

        {/* DUAL HIGH-CONTRAST SCANNABLE QR CODES */}
        <div style={{ display: "flex", gap: 48, justifyContent: "center", width: "100%", opacity: qrIn, transform: `translateY(${(1 - qrIn) * 36}px)` }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <div style={{ padding: 14, backgroundColor: "#FFFFFF", border: `5px solid ${RED}` }}>
              <Img src={staticFile("qr_whatsapp.png")} style={{ width: 260, height: 260, display: "block" }} />
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: PAPER }}>واتساب مباشر</div>
            <div style={{ fontSize: 28, fontFamily: "monospace", direction: "ltr", color: GOLD }}>0912431693</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <div style={{ padding: 14, backgroundColor: "#FFFFFF", border: `5px solid ${GOLD}` }}>
              <Img src={staticFile("qr_maps.png")} style={{ width: 260, height: 260, display: "block" }} />
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: PAPER }}>الموقع على الخريطة</div>
            <div style={{ fontSize: 28, fontFamily: "monospace", direction: "ltr", color: GOLD }}>خرائط قوقل</div>
          </div>
        </div>

        {/* Contact Footer */}
        <div style={{ width: "100%", borderTop: `2px solid rgba(245,242,235,0.22)`, paddingTop: 30, textAlign: "center", opacity: qrIn }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: PAPER, direction: "rtl" }}>
            واتساب واتصال: <span style={{ fontFamily: "monospace", direction: "ltr", color: GOLD }}>0912431693</span>
          </div>
          <div style={{ fontSize: 36, fontWeight: 700, color: "#CBD5E1", marginTop: 10 }}>
            اتصال: <span style={{ fontFamily: "monospace", direction: "ltr" }}>0121212414</span>
          </div>
        </div>
      </AbsoluteFill>
    </SheetTurn>
  );
};

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ fontFamily: FONT, backgroundColor: PAPER }}>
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
      <SwissHUD globalFrame={frame} total={durationInFrames} />
    </AbsoluteFill>
  );
};
