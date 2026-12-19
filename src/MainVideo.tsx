import React from "react";
import {
  AbsoluteFill,
  Audio,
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

const CLAMP = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const EASE_CINE = Easing.bezier(0.22, 1, 0.36, 1);

const NAVY_DEEP = "#040812";
const NAVY = "#0B162C";
const GOLD = "#C9A45C";
const GOLD_LIGHT = "#EAD196";
const WHITE = "#F8FAFC";
const SLATE = "#CBD5E1";

const FONT_STACK = "'CairoLocal', 'Noto Sans Arabic', sans-serif";

const DUST = Array.from({ length: 30 }, (_, i) => ({
  x: (i * 193 + 59) % 1080,
  y: (i * 271 + 41) % 1920,
  r: 1.6 + (i % 4) * 1.1,
  speed: 0.3 + (i % 5) * 0.18,
  phase: i * 0.85,
}));

/* Cinematic gold diagonal curtain wipe transition wrapper */
const CineScene: React.FC<{
  duration: number;
  wipeIn?: boolean;
  wipeOut?: boolean;
  children: React.ReactNode;
}> = ({ duration, wipeIn = true, wipeOut = true, children }) => {
  const frame = useCurrentFrame();
  const inProg = wipeIn
    ? interpolate(frame, [0, 26], [0, 1], { ...CLAMP, easing: EASE_CINE })
    : 1;
  const outProg = wipeOut
    ? interpolate(frame, [duration - 22, duration], [0, 1], { ...CLAMP, easing: EASE_CINE })
    : 0;

  const leftEdge = (1 - inProg) * 115;
  const rightEdge = (1 - outProg) * 115;
  const zoom = interpolate(frame, [0, 26, duration - 22, duration], [wipeIn ? 1.07 : 1, 1, 1, wipeOut ? 1.04 : 1], CLAMP);

  const clipPath = wipeIn
    ? `polygon(${leftEdge}% 0%, 100% 0%, 100% 100%, ${Math.max(0, leftEdge - 14)}% 100%)`
    : undefined;

  return (
    <AbsoluteFill
      style={{
        clipPath,
        opacity: wipeOut ? 1 - outProg * 0.85 : 1,
        transform: `scale(${zoom})`,
      }}
    >
      {children}
      {/* Glowing gold wipe edge */}
      {wipeIn && frame < 28 && (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${leftEdge - 6}%`,
            width: 8,
            background: `linear-gradient(180deg, transparent, ${GOLD_LIGHT}, ${GOLD}, transparent)`,
            transform: "skewX(-10deg)",
            boxShadow: `0 0 28px ${GOLD_LIGHT}`,
            opacity: 1 - frame / 28,
          }}
        />
      )}
      {/* Subtle dark fade bar right at exit */}
      {wipeOut && outProg > 0 && (
        <AbsoluteFill style={{ backgroundColor: NAVY_DEEP, opacity: (1 - rightEdge / 115) * 0.45 }} />
      )}
    </AbsoluteFill>
  );
};

const FilmBackground: React.FC<{ warmness: number; dim: number }> = ({ warmness, dim }) => {
  const frame = useCurrentFrame();
  const ox = Math.sin(frame / 95) * 100;
  const oy = Math.cos(frame / 115) * 80;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(165deg, ${NAVY_DEEP} 0%, ${NAVY} 54%, #060C18 100%)`, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          width: 860,
          height: 860,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(201,164,92,${0.20 * warmness * dim}) 0%, transparent 70%)`,
          top: 90 + oy,
          right: -190 + ox,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 780,
          height: 780,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(44,98,170,${0.22 * dim}) 0%, transparent 70%)`,
          bottom: 110 - oy,
          left: -190 - ox,
        }}
      />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {DUST.map((d, i) => {
          const py = (d.y - frame * d.speed * 1.6 + 1920 * 4) % 1920;
          const op = (0.12 + 0.36 * (0.5 + 0.5 * Math.sin(frame / 22 + d.phase))) * dim;
          return <circle key={i} cx={d.x} cy={py} r={d.r} fill={i % 2 === 0 ? GOLD_LIGHT : WHITE} opacity={op} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

const PrintHUD: React.FC<{ progress: number }> = ({ progress }) => {
  const c = "rgba(201,164,92,0.5)";
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Soft cinema vignette */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at center, transparent 58%, rgba(2,5,12,0.58) 100%)",
        }}
      />
      <div style={{ position: "absolute", inset: 28, border: "1.5px solid rgba(201,164,92,0.22)" }} />
      {[
        { top: 40, left: 40 },
        { top: 40, right: 40 },
        { bottom: 40, left: 40 },
        { bottom: 40, right: 40 },
      ].map((pos, i) => (
        <svg key={i} width={28} height={28} style={{ position: "absolute", ...pos }}>
          <line x1={14} y1={0} x2={14} y2={28} stroke={c} strokeWidth={2} />
          <line x1={0} y1={14} x2={28} y2={14} stroke={c} strokeWidth={2} />
        </svg>
      ))}
      <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: 7, backgroundColor: "rgba(255,255,255,0.08)" }}>
        <div style={{ width: `${progress}%`, height: "100%", background: `linear-gradient(90deg, ${GOLD}, ${GOLD_LIGHT})` }} />
      </div>
    </AbsoluteFill>
  );
};

/* Vector icons */
const IconPrint: React.FC<{ color: string }> = ({ color }) => (
  <svg width={58} height={58} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 9V2h12v7" />
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <rect x={6} y={14} width={12} height={8} rx={1} />
  </svg>
);
const IconDesign: React.FC<{ color: string }> = ({ color }) => (
  <svg width={58} height={58} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 19l7-7 3 3-7 7-3-3z" />
    <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
    <circle cx={11} cy={11} r={2} />
  </svg>
);
const IconFinish: React.FC<{ color: string }> = ({ color }) => (
  <svg width={58} height={58} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 2 7 12 12 22 7 12 2" />
    <polyline points="2 17 12 22 22 17" />
    <polyline points="2 12 12 17 22 12" />
  </svg>
);

/* المشهد 1: التأسيس — 2001 */
const Scene1Founding: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const dropY = interpolate(frame, [0, 50], [-140, 930], { ...CLAMP, easing: Easing.in(Easing.cubic) });
  const dropOp = interpolate(frame, [48, 56], [1, 0], CLAMP);
  const ripple = interpolate(frame, [50, 125], [0, 1], { ...CLAMP, easing: EASE_CINE });
  const lineW = interpolate(frame, [50, 130], [0, 900], { ...CLAMP, easing: EASE_CINE });
  const yearIn = spring({ frame: Math.max(0, frame - 74), fps, config: { damping: 14, stiffness: 100 } });
  const titleIn = spring({ frame: Math.max(0, frame - 102), fps, config: { damping: 15 } });
  const subIn = spring({ frame: Math.max(0, frame - 128), fps, config: { damping: 16 } });

  return (
    <CineScene duration={360} wipeIn={false} wipeOut={true}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", direction: "rtl", padding: "0 60px" }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g transform={`translate(540, ${dropY})`} opacity={dropOp}>
            <path d="M0 -42 C24 -6, 26 24, 0 38 C-26 24, -24 -6, 0 -42 Z" fill={GOLD_LIGHT} />
          </g>
          <circle cx={540} cy={930} r={24 + ripple * 310} fill="none" stroke={GOLD_LIGHT} strokeWidth={3} opacity={(1 - ripple) * 0.85} />
          <circle cx={540} cy={930} r={14 + ripple * 200} fill="none" stroke={WHITE} strokeWidth={1.5} opacity={(1 - ripple) * 0.5} />
          <line x1={540 - lineW / 2} y1={930} x2={540 + lineW / 2} y2={930} stroke={GOLD} strokeWidth={4} />
          <g transform={`translate(540, 930) rotate(${frame * 0.85})`} opacity={0.2 * yearIn}>
            <circle cx={0} cy={0} r={370} fill="none" stroke={GOLD_LIGHT} strokeWidth={2.5} strokeDasharray="28 18" />
            <circle cx={0} cy={0} r={290} fill="none" stroke={WHITE} strokeWidth={1.5} strokeDasharray="100 36" />
          </g>
        </svg>

        <div style={{ textAlign: "center" }}>
          <div style={{ overflow: "hidden", marginBottom: 118 }}>
            <div
              style={{
                fontSize: 224,
                fontWeight: 900,
                color: GOLD_LIGHT,
                direction: "ltr",
                letterSpacing: 12,
                transform: `translateY(${(1 - yearIn) * 190}px)`,
                lineHeight: 1.0,
              }}
            >
              2001
            </div>
          </div>
          <div style={{ overflow: "hidden" }}>
            <div
              style={{
                fontSize: 84,
                fontWeight: 900,
                color: WHITE,
                transform: `translateY(${(1 - titleIn) * 110}px)`,
                lineHeight: 1.3,
              }}
            >
              طارق لخدمات الطباعة
            </div>
          </div>
          <div style={{ fontSize: 48, fontWeight: 600, color: SLATE, marginTop: 26, opacity: subIn, transform: `translateY(${(1 - subIn) * 20}px)` }}>
            البداية — الخرطوم
          </div>
        </div>
      </AbsoluteFill>
    </CineScene>
  );
};

/* المشهد 2: سنوات البناء والخبرة */
const Scene2Legacy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headIn = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 14 } });

  const pillars = [
    { num: "01", title: "إتقان الحرفة", sub: "جودة تأسست على الممارسة اليومية" },
    { num: "02", title: "بناء الخبرة", sub: "استمرارية راسخة عبر السنوات" },
    { num: "03", title: "ثقة العملاء", sub: "شراكات طويلة ومخرجات دقيقة" },
  ];

  return (
    <CineScene duration={450}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", direction: "rtl", padding: "0 70px" }}>
        <div style={{ textAlign: "center", marginBottom: 82, opacity: headIn, transform: `translateY(${(1 - headIn) * 40}px)` }}>
          <div style={{ fontSize: 42, color: GOLD_LIGHT, fontWeight: 700, marginBottom: 24 }}>
            رحلة البناء والاستمرارية
          </div>
          <div style={{ fontSize: 80, fontWeight: 900, color: WHITE, lineHeight: 1.28 }}>
            خبرةٌ تتراكم
            <br />
            عاماً بعد عام
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 38, width: "100%" }}>
          {pillars.map((p, idx) => {
            const cardIn = spring({ frame: Math.max(0, frame - 42 - idx * 24), fps, config: { damping: 14 } });
            const drift = Math.sin((frame + idx * 35) / 42) * 5;
            return (
              <div
                key={idx}
                style={{
                  width: "100%",
                  padding: "46px 48px",
                  borderRadius: 28,
                  background: "linear-gradient(135deg, rgba(11,22,44,0.92), rgba(7,15,30,0.88))",
                  border: `2px solid rgba(201,164,92,0.58)`,
                  opacity: cardIn,
                  transform: `translateX(${(1 - cardIn) * 90}px) translateY(${drift}px)`,
                  boxShadow: "0 26px 64px rgba(0,0,0,0.5)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 14 }}>
                  <span style={{ fontSize: 38, fontWeight: 900, color: GOLD_LIGHT, fontFamily: "monospace", direction: "ltr" }}>
                    {p.num}
                  </span>
                  <div style={{ height: 3, flex: 1, background: `linear-gradient(90deg, ${GOLD}, transparent)` }} />
                </div>
                <div style={{ fontSize: 60, fontWeight: 900, color: WHITE, marginBottom: 14 }}>{p.title}</div>
                <div style={{ fontSize: 39, color: SLATE, lineHeight: 1.45, fontWeight: 500 }}>{p.sub}</div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </CineScene>
  );
};

/* المشهد 3: تغير الظروف */
const Scene3Transition: React.FC = () => {
  const frame = useCurrentFrame();
  const beamX = interpolate(frame, [25, 345], [-340, 1340], { ...CLAMP, easing: Easing.inOut(Easing.sin) });
  const tremor = Math.sin(frame / 4.2) * interpolate(frame, [75, 135, 225], [0, 7, 0], CLAMP);
  const txtOp = interpolate(frame, [52, 105, 305, 355], [0, 1, 1, 0], CLAMP);
  const txtY = interpolate(frame, [52, 115], [32, 0], { ...CLAMP, easing: EASE_CINE });

  return (
    <CineScene duration={390}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", backgroundColor: "rgba(3,7,16,0.64)", direction: "rtl", padding: "0 72px" }}>
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: beamX,
            width: 280,
            background: "linear-gradient(90deg, transparent, rgba(226,232,240,0.14), transparent)",
            transform: "skewX(-16deg)",
          }}
        />
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <line x1={0} y1={960 + tremor} x2={1080} y2={960 - tremor} stroke={GOLD_LIGHT} strokeWidth={4} opacity={0.85} />
        </svg>
        <div style={{ textAlign: "center", opacity: txtOp, transform: `translateY(${txtY}px)` }}>
          <div style={{ fontSize: 86, fontWeight: 900, color: WHITE, lineHeight: 1.38 }}>
            تتغيّر الظروف
            <br />
            <span style={{ color: GOLD_LIGHT }}>ويبقى الأثر</span>
          </div>
          <div style={{ fontSize: 44, color: SLATE, marginTop: 44, lineHeight: 1.55, fontWeight: 500 }}>
            ما يُبنى على خبرةٍ حقيقية
            <br />
            لا يبدأ من الصفر
          </div>
        </div>
      </AbsoluteFill>
    </CineScene>
  );
};

/* المشهد 4: الخريطة الحقيقية بإحداثيات محسوبة آلياً */
const Scene4RealMap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const kx = MAP_DATA.khartoum.x;
  const ky = MAP_DATA.khartoum.y;
  const rx = MAP_DATA.raqam.x;
  const ry = MAP_DATA.raqam.y;

  const wideScale = interpolate(frame, [0, 210], [1.0, 1.58], { ...CLAMP, easing: EASE_CINE });
  const zoomCross = interpolate(frame, [170, 224], [0, 1], { ...CLAMP, easing: EASE_CINE });
  const siteScale = interpolate(frame, [170, 390], [1.02, 1.24], { ...CLAMP, easing: EASE_CINE });

  const pulse = (frame % 48) / 48;
  const routeDraw = interpolate(frame, [42, 165], [0, 1], { ...CLAMP, easing: EASE_CINE });
  const badgeIn = spring({ frame: Math.max(0, frame - 215), fps, config: { damping: 14 } });

  const cx = (kx + rx) / 2 - 42;
  const cy = (ky + ry) / 2;

  return (
    <CineScene duration={390}>
      <AbsoluteFill style={{ backgroundColor: NAVY_DEEP, overflow: "hidden" }}>
        <AbsoluteFill style={{ opacity: 1 - zoomCross, transform: `scale(${wideScale})` }}>
          <Img src={staticFile("map_wide.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <path
              d={`M ${kx} ${ky} Q ${cx} ${cy} ${rx} ${ry}`}
              fill="none"
              stroke={GOLD_LIGHT}
              strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray={900}
              strokeDashoffset={900 * (1 - routeDraw)}
            />
            <circle cx={kx} cy={ky} r={18} fill={NAVY} stroke={GOLD_LIGHT} strokeWidth={5} />
            <circle cx={rx} cy={ry} r={20 + pulse * 58} fill="none" stroke={GOLD_LIGHT} strokeWidth={4} opacity={routeDraw > 0.78 ? 1 - pulse : 0} />
            <circle cx={rx} cy={ry} r={20} fill={GOLD} stroke={WHITE} strokeWidth={4} opacity={routeDraw > 0.72 ? 1 : 0.3} />
          </svg>
        </AbsoluteFill>

        <AbsoluteFill style={{ opacity: zoomCross, transform: `scale(${siteScale})` }}>
          <Img src={staticFile("map_zoom.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <circle cx={540} cy={960} r={26 + pulse * 105} fill="none" stroke={GOLD_LIGHT} strokeWidth={5} opacity={(1 - pulse) * 0.9} />
            <circle cx={540} cy={960} r={26 + ((pulse + 0.5) % 1) * 105} fill="none" stroke={GOLD} strokeWidth={3} opacity={(1 - ((pulse + 0.5) % 1)) * 0.7} />
            <circle cx={540} cy={960} r={24} fill={GOLD} stroke={WHITE} strokeWidth={6} />
          </svg>
        </AbsoluteFill>

        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, rgba(4,8,18,0.92) 0%, rgba(4,8,18,0.16) 35%, rgba(4,8,18,0.16) 65%, rgba(4,8,18,0.94) 100%)",
          }}
        />

        <div style={{ position: "absolute", top: 108, width: "100%", textAlign: "center", direction: "rtl", padding: "0 60px" }}>
          <div style={{ fontSize: 46, color: GOLD_LIGHT, fontWeight: 700, marginBottom: 14 }}>
            {zoomCross < 0.5 ? "من الخرطوم إلى الخرطوم بحري" : "الموقع الجديد — الخرطوم بحري"}
          </div>
          <div style={{ fontSize: 138, fontWeight: 900, color: WHITE, direction: "ltr", letterSpacing: 10, lineHeight: 1.0 }}>
            2026
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 128,
            left: 60,
            right: 60,
            padding: "40px 44px",
            borderRadius: 26,
            backgroundColor: "rgba(4,8,18,0.90)",
            border: `2px solid ${GOLD}`,
            textAlign: "center",
            direction: "rtl",
            opacity: badgeIn,
            transform: `translateY(${(1 - badgeIn) * 44}px)`,
          }}
        >
          <div style={{ fontSize: 62, fontWeight: 900, color: WHITE, marginBottom: 12 }}>مطبعة رقم</div>
          <div style={{ fontSize: 40, color: GOLD_LIGHT, fontWeight: 600 }}>الخرطوم بحري — فصلٌ جديد</div>
          <div style={{ fontSize: 28, color: SLATE, marginTop: 12, fontFamily: "monospace", direction: "ltr" }}>
            15.627336, 32.532690
          </div>
        </div>
      </AbsoluteFill>
    </CineScene>
  );
};

/* المشهد 5: خدمات مطبعة رقم بأيقونات SVG احترافية */
const Scene5Capabilities: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const headIn = spring({ frame, fps, config: { damping: 14 } });

  const services = [
    { num: "01", title: "الطباعة", desc: "أوفست • ديجيتال • كتب ومطبوعات تجارية", icon: <IconPrint color={GOLD_LIGHT} /> },
    { num: "02", title: "التصميم", desc: "إخراج فني وهوية بصرية دقيقة للطباعة", icon: <IconDesign color={GOLD_LIGHT} /> },
    { num: "03", title: "التجهيزات الطباعية", desc: "قص • تجليد • تغليف وتشطيب احترافي", icon: <IconFinish color={GOLD_LIGHT} /> },
  ];

  return (
    <CineScene duration={420}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", direction: "rtl", padding: "0 70px" }}>
        <div style={{ textAlign: "center", marginBottom: 78, opacity: headIn, transform: `translateY(${(1 - headIn) * 32}px)` }}>
          <div style={{ fontSize: 42, color: GOLD_LIGHT, fontWeight: 700, marginBottom: 20 }}>فصل جديد</div>
          <div style={{ fontSize: 78, fontWeight: 900, color: WHITE, lineHeight: 1.25 }}>خدمات مطبعة رقم</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 38, width: "100%" }}>
          {services.map((s, idx) => {
            const cardIn = spring({ frame: Math.max(0, frame - 35 - idx * 22), fps, config: { damping: 13 } });
            const sheenX = interpolate(frame, [70 + idx * 28, 170 + idx * 28], [-100, 180], CLAMP);
            return (
              <div
                key={idx}
                style={{
                  width: "100%",
                  padding: "44px 48px",
                  borderRadius: 28,
                  background: "linear-gradient(135deg, rgba(11,22,44,0.94), rgba(7,15,30,0.90))",
                  border: `2px solid rgba(201,164,92,0.62)`,
                  opacity: cardIn,
                  transform: `translateY(${(1 - cardIn) * 62}px)`,
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: `linear-gradient(120deg, transparent ${sheenX - 25}%, rgba(234,209,150,0.18) ${sheenX}%, transparent ${sheenX + 25}%)`,
                  }}
                />
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                    {s.icon}
                    <div style={{ fontSize: 60, fontWeight: 900, color: WHITE }}>{s.title}</div>
                  </div>
                  <div style={{ fontSize: 38, fontWeight: 900, color: GOLD, fontFamily: "monospace", direction: "ltr" }}>
                    {s.num}
                  </div>
                </div>
                <div style={{ fontSize: 38, color: SLATE, lineHeight: 1.48 }}>{s.desc}</div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </CineScene>
  );
};

/* المشهد 6: الكشف النهائي عن الشعار */
const Scene6LogoReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const drawFrame = interpolate(frame, [0, 75], [0, 1], { ...CLAMP, easing: EASE_CINE });
  const logoIn = spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 14, stiffness: 90 } });
  const sheen = interpolate(frame, [95, 200], [-160, 260], CLAMP);
  const tagIn = spring({ frame: Math.max(0, frame - 98), fps, config: { damping: 16 } });
  const infoIn = spring({ frame: Math.max(0, frame - 128), fps, config: { damping: 16 } });
  const fadeOut = interpolate(frame, [345, 388], [1, 0], CLAMP);

  return (
    <CineScene duration={390} wipeIn={true} wipeOut={false}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: fadeOut, direction: "rtl", padding: "0 60px" }}>
        <svg width={920} height={620} viewBox="0 0 920 620" style={{ position: "absolute" }}>
          <g transform={`translate(460, 310) rotate(${frame * 0.25})`} opacity={0.14 * logoIn}>
            <rect x={-230} y={-230} width={460} height={460} fill="none" stroke={GOLD_LIGHT} strokeWidth={2} />
          </g>
          <rect
            x={36}
            y={56}
            width={848}
            height={508}
            rx={22}
            fill="none"
            stroke={GOLD}
            strokeWidth={3.5}
            strokeDasharray={2800}
            strokeDashoffset={2800 * (1 - drawFrame)}
          />
        </svg>

        <div style={{ textAlign: "center", transform: `scale(${0.86 + logoIn * 0.14})`, opacity: logoIn, position: "relative", padding: "44px 56px", overflow: "hidden" }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(115deg, transparent ${sheen - 35}%, rgba(255,255,255,0.26) ${sheen}%, transparent ${sheen + 35}%)`,
            }}
          />
          <div style={{ fontSize: 146, fontWeight: 900, color: WHITE, lineHeight: 1.2 }}>
            مطبعة <span style={{ color: GOLD_LIGHT }}>رقم</span>
          </div>
          <div style={{ height: 5, width: 360 * logoIn, background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`, margin: "34px auto" }} />
          <div style={{ fontSize: 48, fontWeight: 700, color: "#E2E8F0", opacity: tagIn }}>
            إرثُ خبرة… ورؤيةُ مستقبل
          </div>
          <div style={{ fontSize: 38, color: GOLD_LIGHT, marginTop: 28, opacity: infoIn, fontWeight: 600 }}>
            خبرة منذ 2001 • الخرطوم بحري
          </div>
        </div>
      </AbsoluteFill>
    </CineScene>
  );
};

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = (frame / (durationInFrames - 1)) * 100;

  const warmness = interpolate(frame, [0, 760, 1080, 1480, 2250], [1.1, 1.0, 0.35, 1.1, 1.4], CLAMP);
  const dim = interpolate(frame, [0, 760, 1080, 1480, 2250], [1.0, 1.0, 0.48, 1.0, 1.15], CLAMP);

  return (
    <AbsoluteFill style={{ fontFamily: FONT_STACK, backgroundColor: NAVY_DEEP }}>
      <style>{`
        @font-face {
          font-family: 'CairoLocal';
          src: url('${staticFile("fonts/Cairo-Bold.ttf")}') format('truetype');
          font-weight: 100 900;
          font-display: block;
        }
      `}</style>
      <Audio src={staticFile("soundtrack.wav")} volume={0.95} />
      <FilmBackground warmness={warmness} dim={dim} />

      <Sequence from={0} durationInFrames={360}>
        <Scene1Founding />
      </Sequence>
      <Sequence from={330} durationInFrames={450}>
        <Scene2Legacy />
      </Sequence>
      <Sequence from={750} durationInFrames={390}>
        <Scene3Transition />
      </Sequence>
      <Sequence from={1110} durationInFrames={390}>
        <Scene4RealMap />
      </Sequence>
      <Sequence from={1470} durationInFrames={420}>
        <Scene5Capabilities />
      </Sequence>
      <Sequence from={1860} durationInFrames={390}>
        <Scene6LogoReveal />
      </Sequence>

      <PrintHUD progress={progress} />
    </AbsoluteFill>
  );
};
