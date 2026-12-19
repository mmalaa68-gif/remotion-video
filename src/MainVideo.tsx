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

/* Contemporary Khartoum Craft Palette */
const SAND = "#E8DEC8";
const LINEN = "#F5EFE2";
const CHARCOAL = "#121210";
const COPPER = "#B86B3B";
const BRASS = "#C8A15A";
const NILE = "#1E3A4C";
const STONE = "#5C564C";
const FONT = "'CairoLocal', 'Noto Sans Arabic', sans-serif";

/* Ultra-clean minimalist Sudanese/Nubian geometric frieze strip */
const GeometricFrieze: React.FC<{ color: string; top?: boolean; opacity?: number }> = ({
  color,
  top = true,
  opacity = 0.55,
}) => {
  const frame = useCurrentFrame();
  const shift = (frame * 0.45) % 48;
  return (
    <svg
      width={1080}
      height={28}
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        ...(top ? { top: 28 } : { bottom: 28 }),
        opacity,
        pointerEvents: "none",
      }}
    >
      {Array.from({ length: 26 }).map((_, i) => {
        const cx = i * 48 - shift;
        return (
          <g key={i}>
            <polygon points={`${cx},14 ${cx + 12},3 ${cx + 24},14 ${cx + 12},25`} fill="none" stroke={color} strokeWidth={1.6} />
            <circle cx={cx + 12} cy={14} r={2.2} fill={color} />
            <line x1={cx + 24} y1={14} x2={cx + 48} y2={14} stroke={color} strokeWidth={1.2} />
          </g>
        );
      })}
    </svg>
  );
};

/* Smooth architectural vertical reveal transition */
const CraftPanel: React.FC<{
  duration: number;
  first?: boolean;
  last?: boolean;
  children: React.ReactNode;
}> = ({ duration, first = false, last = false, children }) => {
  const frame = useCurrentFrame();
  const enter = first ? 1 : interpolate(frame, [0, 24], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const exit = last ? 0 : interpolate(frame, [duration - 22, duration], [0, 1], { ...CLAMP, easing: EASE_IO });
  return (
    <AbsoluteFill
      style={{
        clipPath: first ? undefined : `inset(${(1 - enter) * 100}% 0% 0% 0%)`,
        transform: `translateY(${(1 - enter) * 32 - exit * 28}px)`,
        opacity: last ? 1 : 1 - exit * 0.92,
      }}
    >
      {children}
      {!first && frame < 26 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${(1 - enter) * 100}%`,
            height: 6,
            background: `linear-gradient(90deg, ${COPPER}, ${BRASS}, ${COPPER})`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/* SCENE 1 — 2001 ON WARM LINEN & SAND */
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 14 } });
  const barW = interpolate(frame, [20, 96], [0, 900], { ...CLAMP, easing: EASE_OUT });

  return (
    <CraftPanel duration={360} first>
      <AbsoluteFill style={{ backgroundColor: LINEN, padding: "120px 76px 96px", direction: "rtl", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <GeometricFrieze color={COPPER} top opacity={0.65} />
        <div>
          <div style={{ display: "inline-block", padding: "10px 26px", backgroundColor: CHARCOAL, color: BRASS, fontSize: 28, fontWeight: 800, marginBottom: 42 }}>
            الخرطوم • منذ عام 2001
          </div>
          <div style={{ fontSize: 244, fontWeight: 900, color: CHARCOAL, direction: "ltr", textAlign: "right", lineHeight: 0.9, letterSpacing: -5, opacity: pop, transform: `translateY(${(1 - pop) * 40}px)` }}>
            2001
          </div>
          <div style={{ height: 9, width: barW, background: `linear-gradient(90deg, ${COPPER}, ${BRASS})`, margin: "32px 0" }} />
          <div style={{ fontSize: 88, fontWeight: 900, color: CHARCOAL, lineHeight: 1.2, opacity: pop }}>
            طارق لخدمات الطباعة
          </div>
          <div style={{ fontSize: 44, fontWeight: 600, color: STONE, marginTop: 18 }}>
            بدايةٌ راسخة من قلب الخرطوم
          </div>
        </div>

        <div style={{ width: "100%", height: 560, overflow: "hidden", border: `4px solid ${CHARCOAL}`, position: "relative", borderRadius: 6 }}>
          <Img
            src={staticFile("bg_press1.jpg")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "sepia(28%) contrast(1.08)",
              transform: `scale(${interpolate(frame, [0, 360], [1.03, 1.15], CLAMP)})`,
            }}
          />
          <div style={{ position: "absolute", inset: 0, border: `10px solid rgba(200,161,90,0.28)` }} />
        </div>
        <GeometricFrieze color={COPPER} top={false} opacity={0.55} />
      </AbsoluteFill>
    </CraftPanel>
  );
};

/* SCENE 2 — SAND & CHARCOAL SPLIT */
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
    <CraftPanel duration={450}>
      <AbsoluteFill style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ flex: 1, backgroundColor: CHARCOAL, padding: "120px 76px 56px", direction: "rtl", display: "flex", flexDirection: "column", justifyContent: "flex-end", position: "relative" }}>
          <GeometricFrieze color={BRASS} top opacity={0.45} />
          <div style={{ position: "absolute", top: 120, left: 72, fontSize: 180, fontWeight: 900, color: COPPER, fontFamily: "monospace", direction: "ltr", opacity: enter * (1 - exit), lineHeight: 0.9 }}>
            {b.num}
          </div>
          <div style={{ fontSize: 112, fontWeight: 900, color: LINEN, lineHeight: 1.15, opacity: enter * (1 - exit), transform: `translateY(${(1 - enter) * 40 - exit * 24}px)` }}>
            {b.title}
          </div>
        </div>
        <div style={{ flex: 1, backgroundColor: SAND, padding: "54px 76px 104px", direction: "rtl", display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative" }}>
          <div style={{ fontSize: 46, color: CHARCOAL, fontWeight: 600, lineHeight: 1.5, opacity: enter * (1 - exit) }}>
            {b.sub}
          </div>
          <div style={{ width: "100%", height: 410, overflow: "hidden", border: `4px solid ${CHARCOAL}`, borderRadius: 6 }}>
            <Img src={staticFile("bg_press2.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "sepia(24%) contrast(1.06)", transform: `scale(${interpolate(frame, [0, 450], [1.04, 1.16], CLAMP)})` }} />
          </div>
          <GeometricFrieze color={CHARCOAL} top={false} opacity={0.35} />
        </div>
      </AbsoluteFill>
    </CraftPanel>
  );
};

/* SCENE 3 — QUIET CHARCOAL & COPPER */
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const lineW = interpolate(frame, [20, 120], [0, 920], { ...CLAMP, easing: EASE_OUT });
  const op = interpolate(frame, [22, 62, 320, 365], [0, 1, 1, 0], CLAMP);

  return (
    <CraftPanel duration={390}>
      <AbsoluteFill style={{ backgroundColor: CHARCOAL, justifyContent: "center", padding: "0 82px", direction: "rtl" }}>
        <GeometricFrieze color={BRASS} top opacity={0.32} />
        <div style={{ opacity: op }}>
          <div style={{ fontSize: 38, color: COPPER, fontWeight: 800, marginBottom: 30 }}>نقطة التحوّل</div>
          <div style={{ fontSize: 108, fontWeight: 900, color: LINEN, lineHeight: 1.25 }}>تتغيّر الظروف</div>
          <div style={{ height: 8, width: lineW, background: `linear-gradient(90deg, ${COPPER}, ${BRASS})`, margin: "44px 0" }} />
          <div style={{ fontSize: 108, fontWeight: 900, color: BRASS, lineHeight: 1.25 }}>ويبقى الأثر</div>
          <div style={{ fontSize: 44, color: "#CFC6B6", marginTop: 42, lineHeight: 1.5 }}>
            ما يُبنى على خبرةٍ حقيقية لا يبدأ من الصفر
          </div>
        </div>
        <GeometricFrieze color={BRASS} top={false} opacity={0.32} />
      </AbsoluteFill>
    </CraftPanel>
  );
};

/* SCENE 4 — REAL SATELLITE MAP WITH NILE & COPPER GRADE */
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
    <CraftPanel duration={390}>
      <AbsoluteFill style={{ backgroundColor: NILE, overflow: "hidden" }}>
        <AbsoluteFill style={{ opacity: 1 - cross, transform: `scale(${wideScale})` }}>
          <Img src={staticFile("map_wide.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "sepia(22%) saturate(1.1)" }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <path d={`M ${kx} ${ky} Q ${cx} ${cy} ${rx} ${ry}`} fill="none" stroke={BRASS} strokeWidth={10} strokeLinecap="round" strokeDasharray={900} strokeDashoffset={900 * (1 - routeDraw)} />
            <circle cx={kx} cy={ky} r={18} fill={LINEN} stroke={CHARCOAL} strokeWidth={5} />
            <circle cx={rx} cy={ry} r={22 + pulse * 62} fill="none" stroke={COPPER} strokeWidth={5} opacity={routeDraw > 0.78 ? 1 - pulse : 0} />
            <circle cx={rx} cy={ry} r={20} fill={COPPER} stroke={LINEN} strokeWidth={5} />
          </svg>
        </AbsoluteFill>
        <AbsoluteFill style={{ opacity: cross, transform: `scale(${siteScale})` }}>
          <Img src={staticFile("map_zoom.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "sepia(18%)" }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <circle cx={540} cy={960} r={30 + pulse * 98} fill="none" stroke={BRASS} strokeWidth={5} opacity={1 - pulse} />
            <circle cx={540} cy={960} r={22} fill={COPPER} stroke={LINEN} strokeWidth={6} />
          </svg>
        </AbsoluteFill>
        <div style={{ position: "absolute", top: 96, left: 68, right: 68, backgroundColor: LINEN, padding: "26px 40px", borderRight: `12px solid ${COPPER}`, direction: "rtl" }}>
          <div style={{ fontSize: 34, color: STONE, fontWeight: 700 }}>{cross < 0.5 ? "من الخرطوم إلى الخرطوم بحري" : "الموقع الجديد"}</div>
          <div style={{ fontSize: 112, color: CHARCOAL, fontWeight: 900, direction: "ltr", textAlign: "right", lineHeight: 0.95 }}>2026</div>
        </div>
        <div style={{ position: "absolute", bottom: 108, left: 68, right: 68, backgroundColor: CHARCOAL, padding: "32px 40px", direction: "rtl", opacity: cardIn, transform: `translateY(${(1 - cardIn) * 38}px)`, borderBottom: `10px solid ${BRASS}` }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: LINEN }}>مطبعة رقم — الخرطوم بحري</div>
          <div style={{ fontSize: 28, color: BRASS, fontFamily: "monospace", direction: "ltr", textAlign: "right", marginTop: 10 }}>15.627336 , 32.532690</div>
        </div>
      </AbsoluteFill>
    </CraftPanel>
  );
};

/* SCENE 5 — WARM SAND & COPPER CAPABILITIES */
const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rows = [
    { num: "01", title: "الطباعة", desc: "أوفست • ديجيتال • كتب ومطبوعات تجارية", bg: CHARCOAL, fg: LINEN, acc: BRASS },
    { num: "02", title: "التصميم", desc: "إخراج فني وهوية بصرية دقيقة للطباعة", bg: SAND, fg: CHARCOAL, acc: COPPER },
    { num: "03", title: "التجهيزات الطباعية", desc: "قص • تجليد • تغليف وتشطيب احترافي", bg: COPPER, fg: LINEN, acc: LINEN },
  ];

  return (
    <CraftPanel duration={420}>
      <AbsoluteFill style={{ backgroundColor: LINEN, padding: "120px 64px 96px", direction: "rtl", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <GeometricFrieze color={COPPER} top opacity={0.55} />
        <div>
          <div style={{ fontSize: 34, color: COPPER, fontWeight: 800, marginBottom: 10 }}>المرحلة الجديدة • 2026</div>
          <div style={{ fontSize: 82, color: CHARCOAL, fontWeight: 900, lineHeight: 1.15 }}>خدمات مطبعة رقم</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          {rows.map((r, i) => {
            const pop = spring({ frame: Math.max(0, frame - 20 - i * 24), fps, config: { damping: 14 } });
            return (
              <div key={i} style={{ backgroundColor: r.bg, color: r.fg, padding: "44px 44px", display: "flex", justifyContent: "space-between", alignItems: "center", borderRadius: 6, transform: `translateX(${(1 - pop) * 90}px)`, opacity: pop }}>
                <div>
                  <div style={{ fontSize: 58, fontWeight: 900, lineHeight: 1.2 }}>{r.title}</div>
                  <div style={{ fontSize: 32, opacity: 0.9, marginTop: 10, fontWeight: 600 }}>{r.desc}</div>
                </div>
                <div style={{ fontSize: 78, fontWeight: 900, fontFamily: "monospace", direction: "ltr", color: r.acc }}>{r.num}</div>
              </div>
            );
          })}
        </div>
        <div style={{ width: "100%", height: 320, overflow: "hidden", border: `4px solid ${CHARCOAL}`, borderRadius: 6 }}>
          <Img src={staticFile("bg_press3.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "sepia(24%)", transform: `scale(${interpolate(frame, [0, 420], [1.02, 1.14], CLAMP)})` }} />
        </div>
        <GeometricFrieze color={COPPER} top={false} opacity={0.5} />
      </AbsoluteFill>
    </CraftPanel>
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
    <CraftPanel duration={390} last>
      <AbsoluteFill style={{ backgroundColor: CHARCOAL, opacity: fadeOut, padding: "120px 68px 104px", direction: "rtl", display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "center" }}>
        <GeometricFrieze color={BRASS} top opacity={0.5} />
        <div style={{ textAlign: "center", width: "100%", opacity: headIn, transform: `translateY(${(1 - headIn) * 32}px)` }}>
          <div style={{ fontSize: 34, color: COPPER, fontWeight: 800, marginBottom: 14 }}>خبرة منذ 2001 • الخرطوم بحري</div>
          <div style={{ fontSize: 148, fontWeight: 900, color: LINEN, lineHeight: 1.12 }}>مطبعة <span style={{ color: BRASS }}>رقم</span></div>
          <div style={{ height: 8, width: 220, background: `linear-gradient(90deg, ${COPPER}, ${BRASS})`, margin: "28px auto" }} />
          <div style={{ fontSize: 44, color: SAND, fontWeight: 600 }}>إرثُ خبرة… ورؤيةُ مستقبل</div>
        </div>

        <div style={{ display: "flex", gap: 48, justifyContent: "center", width: "100%", opacity: qrIn, transform: `translateY(${(1 - qrIn) * 36}px)` }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <div style={{ padding: 14, backgroundColor: "#FFFFFF", border: `5px solid ${COPPER}`, borderRadius: 8 }}>
              <Img src={staticFile("qr_whatsapp.png")} style={{ width: 256, height: 256, display: "block" }} />
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: LINEN }}>واتساب مباشر</div>
            <div style={{ fontSize: 28, fontFamily: "monospace", direction: "ltr", color: BRASS }}>0912431693</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <div style={{ padding: 14, backgroundColor: "#FFFFFF", border: `5px solid ${BRASS}`, borderRadius: 8 }}>
              <Img src={staticFile("qr_maps.png")} style={{ width: 256, height: 256, display: "block" }} />
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: LINEN }}>الموقع على الخريطة</div>
            <div style={{ fontSize: 28, color: BRASS }}>خرائط قوقل</div>
          </div>
        </div>

        <div style={{ width: "100%", borderTop: "2px solid rgba(232,222,200,0.22)", paddingTop: 28, textAlign: "center", opacity: qrIn }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: LINEN }}>
            واتساب واتصال: <span style={{ fontFamily: "monospace", direction: "ltr", color: BRASS }}>0912431693</span>
          </div>
          <div style={{ fontSize: 36, fontWeight: 700, color: SAND, marginTop: 10 }}>
            اتصال: <span style={{ fontFamily: "monospace", direction: "ltr" }}>0121212414</span>
          </div>
        </div>
        <GeometricFrieze color={BRASS} top={false} opacity={0.5} />
      </AbsoluteFill>
    </CraftPanel>
  );
};

export const MainVideo: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: FONT, backgroundColor: CHARCOAL }}>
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
  </AbsoluteFill>
);
