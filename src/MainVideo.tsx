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

const CLAMP = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);

const INK = "#04070F";
const NAVY = "#081226";
const PAPER = "#F7F5F0";
const GOLD = "#C9A45C";
const GOLD_HI = "#EBD49E";
const MUTED = "#CBD5E1";
const FONT = "'CairoLocal', 'Noto Sans Arabic', sans-serif";

const DUST = Array.from({ length: 24 }, (_, i) => ({
  x: (i * 181 + 67) % 1080,
  y: (i * 263 + 53) % 1920,
  r: 1.4 + (i % 3) * 0.9,
  spd: 0.35 + (i % 4) * 0.2,
  ph: i * 1.05,
}));

/* Subtle procedural cinema film grain + vignette + anamorphic flare */
const CinemaPolishOverlay: React.FC<{ globalFrame: number; total: number }> = ({
  globalFrame,
  total,
}) => {
  const progress = (globalFrame / (total - 1)) * 100;
  const cuts = [330, 750, 1110, 1470, 1860];
  let flare = 0;
  for (const c of cuts) {
    const d = Math.abs(globalFrame - c);
    if (d < 26) {
      flare = Math.max(flare, 1 - d / 26);
    }
  }

  const chapter =
    globalFrame < 340
      ? "01 / 06  •  التأسيس"
      : globalFrame < 760
      ? "02 / 06  •  المسيرة"
      : globalFrame < 1120
      ? "03 / 06  •  التحوّل"
      : globalFrame < 1480
      ? "04 / 06  •  الموقع"
      : globalFrame < 1870
      ? "05 / 06  •  الخدمات"
      : "06 / 06  •  مطبعة رقم";

  const secs = Math.floor(globalFrame / 30);
  const mm = String(Math.floor(secs / 60)).padStart(2, "0");
  const ss = String(secs % 60).padStart(2, "0");

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 54%, rgba(2,4,9,0.68) 100%)",
        }}
      />

      {/* Film grain texture */}
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.048 }}>
        <filter id="cinemaGrain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves={2}
            seed={globalFrame % 12}
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#cinemaGrain)" />
      </svg>

      {/* Anamorphic golden light leak on chapter cuts */}
      {flare > 0.01 && (
        <AbsoluteFill
          style={{
            background: `linear-gradient(125deg, transparent 20%, rgba(235,212,158,${0.32 * flare}) 48%, rgba(201,164,92,${0.22 * flare}) 54%, transparent 80%)`,
          }}
        />
      )}

      {/* Corner registration marks */}
      {[
        { top: 44, left: 44 },
        { top: 44, right: 44 },
        { bottom: 44, left: 44 },
        { bottom: 44, right: 44 },
      ].map((p, i) => (
        <svg key={i} width={22} height={22} style={{ position: "absolute", ...p }}>
          <line x1={11} y1={0} x2={11} y2={22} stroke="rgba(201,164,92,0.55)" strokeWidth={1.5} />
          <line x1={0} y1={11} x2={22} y2={11} stroke="rgba(201,164,92,0.55)" strokeWidth={1.5} />
        </svg>
      ))}

      {/* Top broadcast chapter bar */}
      <div
        style={{
          position: "absolute",
          top: 40,
          left: 86,
          right: 86,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 22,
          color: "rgba(235,212,158,0.82)",
          fontWeight: 700,
          direction: "rtl",
          letterSpacing: 0.5,
        }}
      >
        <span>{chapter}</span>
        <span style={{ fontFamily: "monospace", direction: "ltr", color: "rgba(247,245,240,0.65)" }}>
          {mm}:{ss} / 01:15
        </span>
      </div>

      {/* Top hairline progress */}
      <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: 6, backgroundColor: "rgba(255,255,255,0.08)" }}>
        <div style={{ width: `${progress}%`, height: "100%", background: `linear-gradient(90deg, ${GOLD}, ${GOLD_HI})` }} />
      </div>
    </AbsoluteFill>
  );
};

/* Ken Burns real photography backdrop + floating ambient motes */
const PhotoStage: React.FC<{
  file: string;
  duration: number;
  opacity?: number;
  startScale?: number;
  endScale?: number;
}> = ({ file, duration, opacity = 0.62, startScale = 1.04, endScale = 1.20 }) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, duration], [startScale, endScale], CLAMP);
  const panY = interpolate(frame, [0, duration], [-22, 22], CLAMP);
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: INK }}>
      <Img
        src={staticFile(file)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity,
          transform: `scale(${s}) translateY(${panY}px)`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(4,7,15,0.88) 0%, rgba(4,7,15,0.40) 48%, rgba(4,7,15,0.92) 100%)",
        }}
      />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {DUST.map((d, i) => {
          const py = (d.y - frame * d.spd * 1.5 + 1920 * 4) % 1920;
          const op = 0.12 + 0.34 * (0.5 + 0.5 * Math.sin(frame / 22 + d.ph));
          return <circle key={i} cx={d.x} cy={py} r={d.r} fill={i % 2 === 0 ? GOLD_HI : PAPER} opacity={op} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* Diagonal optical shutter wrapper */
const ShutterWrap: React.FC<{
  duration: number;
  first?: boolean;
  last?: boolean;
  children: React.ReactNode;
}> = ({ duration, first = false, last = false, children }) => {
  const frame = useCurrentFrame();
  const enter = first ? 1 : interpolate(frame, [0, 24], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const exit = last ? 0 : interpolate(frame, [duration - 24, duration], [0, 1], { ...CLAMP, easing: EASE_IO });
  const clip = first ? undefined : `inset(${(1 - enter) * 100}% 0% 0% 0%)`;
  return (
    <AbsoluteFill
      style={{
        clipPath: clip,
        opacity: last ? 1 : 1 - exit * 0.96,
        transform: `translateY(${(1 - enter) * 44 - exit * 38}px) scale(${interpolate(frame, [0, 24, duration - 24, duration], [first ? 1 : 1.07, 1, 1, last ? 1 : 0.95], CLAMP)})`,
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
            height: 5,
            background: `linear-gradient(90deg, transparent, ${GOLD_HI}, transparent)`,
            boxShadow: `0 0 26px ${GOLD_HI}`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

const RevealLine: React.FC<{
  delay: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay, children, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [delay, delay + 28], [0, 1], { ...CLAMP, easing: EASE_OUT });
  return (
    <div style={{ overflow: "hidden" }}>
      <div style={{ transform: `translateY(${(1 - p) * 115}%)`, opacity: Math.min(1, p * 1.4), ...style }}>
        {children}
      </div>
    </div>
  );
};

/* SCENE 1 — 2001: THE FIRST DROP */
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const dropY = interpolate(frame, [0, 46], [-120, 960], { ...CLAMP, easing: Easing.in(Easing.cubic) });
  const dropOp = interpolate(frame, [45, 52], [1, 0], CLAMP);
  const expand = interpolate(frame, [46, 122], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const ruleW = interpolate(frame, [48, 128], [0, 920], { ...CLAMP, easing: EASE_OUT });

  return (
    <ShutterWrap duration={360} first>
      <PhotoStage file="bg_press1.jpg" duration={360} opacity={0.66} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", direction: "rtl", padding: "0 72px" }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g transform={`translate(540, ${dropY})`} opacity={dropOp}>
            <path d="M0 -42 C22 -8, 24 22, 0 34 C-24 22, -22 -8, 0 -42 Z" fill={GOLD_HI} />
          </g>
          <circle cx={540} cy={960} r={20 + expand * 380} fill="none" stroke={GOLD_HI} strokeWidth={2.5} opacity={(1 - expand) * 0.85} />
          <circle cx={540} cy={960} r={10 + expand * 250} fill="none" stroke={PAPER} strokeWidth={1.2} opacity={(1 - expand) * 0.5} />
          <line x1={540 - ruleW / 2} y1={960} x2={540 + ruleW / 2} y2={960} stroke={GOLD_HI} strokeWidth={3.5} />
          <g transform={`translate(540, 960) rotate(${frame * 0.45})`} opacity={0.18 * expand}>
            <circle cx={0} cy={0} r={420} fill="none" stroke={GOLD_HI} strokeWidth={1.5} strokeDasharray="8 18" />
          </g>
        </svg>

        <div style={{ textAlign: "center", width: "100%" }}>
          <RevealLine delay={68} style={{ marginBottom: 152 }}>
            <div style={{ fontSize: 256, fontWeight: 900, color: GOLD_HI, direction: "ltr", letterSpacing: 14, lineHeight: 0.95 }}>
              2001
            </div>
          </RevealLine>
          <RevealLine delay={98}>
            <div style={{ fontSize: 90, fontWeight: 900, color: PAPER, lineHeight: 1.25 }}>
              طارق لخدمات الطباعة
            </div>
          </RevealLine>
          <RevealLine delay={124}>
            <div style={{ fontSize: 44, fontWeight: 600, color: MUTED, marginTop: 26 }}>
              الخرطوم — البداية
            </div>
          </RevealLine>
        </div>
      </AbsoluteFill>
    </ShutterWrap>
  );
};

/* SCENE 2 — YEARS OF CRAFT (alternating parallax beats + CMYK markers) */
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const beats = [
    { num: "01", title: "إتقان الحرفة", sub: "جودة صُنعت بالممارسة اليومية" },
    { num: "02", title: "بناء الخبرة", sub: "استمرارية راسخة عبر السنوات" },
    { num: "03", title: "ثقة العملاء", sub: "دقةٌ يعتمد عليها كل عمل" },
  ];
  const idx = frame < 150 ? 0 : frame < 300 ? 1 : 2;
  const local = frame - idx * 150;
  const b = beats[idx];
  const enter = interpolate(local, [0, 26], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const exit = interpolate(local, [122, 148], [0, 1], { ...CLAMP, easing: EASE_IO });
  const lineW = interpolate(local, [14, 62], [0, 740], { ...CLAMP, easing: EASE_OUT });
  const cmyk = ["#00AEEF", "#EC008C", "#FFF200", "#E2E8F0"];

  return (
    <ShutterWrap duration={450}>
      <PhotoStage file="bg_press2.jpg" duration={450} opacity={0.62} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", direction: "rtl", padding: "0 80px" }}>
        <div
          style={{
            position: "absolute",
            fontSize: 560,
            fontWeight: 900,
            color: "rgba(235,212,158,0.09)",
            direction: "ltr",
            top: 410,
            transform: `translateY(${(1 - enter) * 70 - exit * 45}px)`,
            opacity: enter * (1 - exit),
            lineHeight: 0.9,
          }}
        >
          {b.num}
        </div>

        {/* Subtle CMYK print registration strip */}
        <div style={{ position: "absolute", top: 206, display: "flex", gap: 18, alignItems: "center", direction: "ltr" }}>
          {cmyk.map((col, i) => (
            <div key={i} style={{ width: 14, height: 14, borderRadius: "50%", backgroundColor: col, opacity: 0.78 }} />
          ))}
        </div>

        <div style={{ position: "absolute", top: 254, display: "flex", gap: 20, direction: "ltr" }}>
          {beats.map((_, i) => (
            <div key={i} style={{ height: 4, width: i === idx ? 104 : 36, backgroundColor: i === idx ? GOLD_HI : "rgba(255,255,255,0.28)", borderRadius: 2 }} />
          ))}
        </div>

        <div style={{ textAlign: "center", opacity: enter * (1 - exit), transform: `translateY(${(1 - enter) * 48 - exit * 28}px)` }}>
          <div style={{ fontSize: 42, color: GOLD_HI, fontWeight: 700, marginBottom: 24 }}>رحلة البناء والاستمرارية</div>
          <div style={{ fontSize: 116, fontWeight: 900, color: PAPER, lineHeight: 1.2 }}>{b.title}</div>
          <div style={{ height: 4, width: lineW, background: `linear-gradient(90deg, transparent, ${GOLD_HI}, transparent)`, margin: "40px auto" }} />
          <div style={{ fontSize: 46, color: MUTED, fontWeight: 600, lineHeight: 1.45 }}>{b.sub}</div>
        </div>
      </AbsoluteFill>
    </ShutterWrap>
  );
};

/* SCENE 3 — CHANGING CIRCUMSTANCES */
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const beamX = interpolate(frame, [20, 355], [-400, 1400], { ...CLAMP, easing: Easing.inOut(Easing.sin) });
  const tremor = Math.sin(frame / 4.2) * interpolate(frame, [75, 130, 220], [0, 8, 0], CLAMP);
  const fadeTxt = interpolate(frame, [38, 84, 315, 365], [0, 1, 1, 0], CLAMP);

  return (
    <ShutterWrap duration={390}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", backgroundColor: "#03060E", direction: "rtl", padding: "0 80px" }}>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: beamX, width: 320, background: "linear-gradient(90deg, transparent, rgba(247,245,240,0.12), transparent)", transform: "skewX(-15deg)" }} />
        <div style={{ position: "absolute", top: 0, bottom: 0, left: 1080 - beamX * 0.85, width: 160, background: "linear-gradient(90deg, transparent, rgba(201,164,92,0.08), transparent)", transform: "skewX(-15deg)" }} />
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <line x1={0} y1={960 + tremor} x2={1080} y2={960 - tremor} stroke={GOLD_HI} strokeWidth={3.5} opacity={0.88} />
        </svg>
        <div style={{ textAlign: "center", opacity: fadeTxt }}>
          <div style={{ fontSize: 96, fontWeight: 900, color: PAPER, lineHeight: 1.32, marginBottom: 150 }}>تتغيّر الظروف</div>
          <div style={{ fontSize: 96, fontWeight: 900, color: GOLD_HI, lineHeight: 1.32 }}>ويبقى الأثر</div>
          <div style={{ fontSize: 42, color: MUTED, marginTop: 48, fontWeight: 500 }}>ما يُبنى على خبرةٍ حقيقية لا يبدأ من الصفر</div>
        </div>
      </AbsoluteFill>
    </ShutterWrap>
  );
};

/* SCENE 4 — REAL SATELLITE MAP WITH ANIMATED TRAVEL BEACON */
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
  const bottomIn = spring({ frame: Math.max(0, frame - 210), fps, config: { damping: 14 } });

  // Quadratic Bezier point for traveling golden beacon
  const u = routeDraw;
  const bx = (1 - u) * (1 - u) * kx + 2 * (1 - u) * u * cx + u * u * rx;
  const by = (1 - u) * (1 - u) * ky + 2 * (1 - u) * u * cy + u * u * ry;

  return (
    <ShutterWrap duration={390}>
      <AbsoluteFill style={{ backgroundColor: INK, overflow: "hidden" }}>
        <AbsoluteFill style={{ opacity: 1 - cross, transform: `scale(${wideScale})` }}>
          <Img src={staticFile("map_wide.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <path d={`M ${kx} ${ky} Q ${cx} ${cy} ${rx} ${ry}`} fill="none" stroke={GOLD_HI} strokeWidth={8} strokeLinecap="round" strokeDasharray={900} strokeDashoffset={900 * (1 - routeDraw)} />
            <circle cx={kx} cy={ky} r={18} fill={NAVY} stroke={GOLD_HI} strokeWidth={5} />
            <circle cx={bx} cy={by} r={22} fill={GOLD_HI} opacity={routeDraw > 0.02 && routeDraw < 0.99 ? 0.35 : 0} />
            <circle cx={bx} cy={by} r={10} fill={PAPER} opacity={routeDraw > 0.02 && routeDraw < 0.99 ? 1 : 0} />
            <circle cx={rx} cy={ry} r={20 + pulse * 62} fill="none" stroke={GOLD_HI} strokeWidth={4} opacity={routeDraw > 0.78 ? 1 - pulse : 0} />
            <circle cx={rx} cy={ry} r={20} fill={GOLD} stroke={PAPER} strokeWidth={4} opacity={routeDraw > 0.72 ? 1 : 0.3} />
          </svg>
        </AbsoluteFill>
        <AbsoluteFill style={{ opacity: cross, transform: `scale(${siteScale})` }}>
          <Img src={staticFile("map_zoom.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <g transform={`translate(540, 960) rotate(${frame * 0.6})`} opacity={0.55}>
              <circle cx={0} cy={0} r={118} fill="none" stroke={GOLD_HI} strokeWidth={1.8} strokeDasharray="10 14" />
            </g>
            <line x1={392} y1={960} x2={496} y2={960} stroke={GOLD_HI} strokeWidth={2.5} />
            <line x1={584} y1={960} x2={688} y2={960} stroke={GOLD_HI} strokeWidth={2.5} />
            <line x1={540} y1={812} x2={540} y2={916} stroke={GOLD_HI} strokeWidth={2.5} />
            <line x1={540} y1={1004} x2={540} y2={1108} stroke={GOLD_HI} strokeWidth={2.5} />
            <circle cx={540} cy={960} r={28 + pulse * 96} fill="none" stroke={GOLD_HI} strokeWidth={4.5} opacity={1 - pulse} />
            <circle cx={540} cy={960} r={20} fill={GOLD} stroke={PAPER} strokeWidth={5} />
          </svg>
        </AbsoluteFill>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,15,0.92) 0%, rgba(4,7,15,0.12) 34%, rgba(4,7,15,0.12) 66%, rgba(4,7,15,0.95) 100%)" }} />
        <div style={{ position: "absolute", top: 122, width: "100%", textAlign: "center", direction: "rtl", padding: "0 60px" }}>
          <div style={{ fontSize: 44, color: GOLD_HI, fontWeight: 700, marginBottom: 8 }}>
            {cross < 0.5 ? "من الخرطوم إلى الخرطوم بحري" : "الموقع الجديد — الخرطوم بحري"}
          </div>
          <div style={{ fontSize: 158, fontWeight: 900, color: PAPER, direction: "ltr", letterSpacing: 12, lineHeight: 1.0 }}>2026</div>
        </div>
        <div style={{ position: "absolute", bottom: 132, width: "100%", textAlign: "center", direction: "rtl", opacity: bottomIn, transform: `translateY(${(1 - bottomIn) * 32}px)` }}>
          <div style={{ height: 2, width: 220, backgroundColor: GOLD_HI, margin: "0 auto 24px" }} />
          <div style={{ fontSize: 70, fontWeight: 900, color: PAPER, lineHeight: 1.2 }}>مطبعة رقم</div>
          <div style={{ fontSize: 38, color: GOLD_HI, fontWeight: 600, marginTop: 8 }}>الخرطوم بحري</div>
          <div style={{ fontSize: 28, color: MUTED, marginTop: 10, fontFamily: "monospace", direction: "ltr", letterSpacing: 2 }}>
            15.627336 , 32.532690
          </div>
        </div>
      </AbsoluteFill>
    </ShutterWrap>
  );
};

/* Minimal bespoke geometric icons */
const ServiceEmblem: React.FC<{ idx: number }> = ({ idx }) => (
  <svg width={88} height={88} viewBox="0 0 24 24" fill="none" stroke={GOLD_HI} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    {idx === 0 && (
      <>
        <path d="M6 9V2h12v7" />
        <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
        <rect x={6} y={14} width={12} height={8} rx={1} />
      </>
    )}
    {idx === 1 && (
      <>
        <path d="M12 19l7-7 3 3-7 7-3-3z" />
        <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
        <circle cx={11} cy={11} r={2} />
      </>
    )}
    {idx === 2 && (
      <>
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
      </>
    )}
  </svg>
);

/* SCENE 5 — CAPABILITIES */
const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const chapters = [
    { num: "01", title: "الطباعة", desc: "أوفست • ديجيتال • كتب ومطبوعات تجارية" },
    { num: "02", title: "التصميم", desc: "إخراج فني وهوية بصرية دقيقة" },
    { num: "03", title: "التجهيزات الطباعية", desc: "قص • تجليد • تغليف وتشطيب" },
  ];
  const idx = frame < 140 ? 0 : frame < 280 ? 1 : 2;
  const local = frame - idx * 140;
  const c = chapters[idx];
  const enter = interpolate(local, [0, 22], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const exit = interpolate(local, [114, 138], [0, 1], { ...CLAMP, easing: EASE_IO });
  const barW = interpolate(local, [10, 56], [0, 820], { ...CLAMP, easing: EASE_OUT });

  return (
    <ShutterWrap duration={420}>
      <PhotoStage file="bg_press3.jpg" duration={420} opacity={0.62} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", direction: "rtl", padding: "0 72px" }}>
        <div style={{ position: "absolute", fontSize: 540, fontWeight: 900, color: "rgba(235,212,158,0.09)", direction: "ltr", top: 410, opacity: enter * (1 - exit), lineHeight: 0.9 }}>
          {c.num}
        </div>
        <div style={{ position: "absolute", top: 214, fontSize: 40, color: GOLD_HI, fontWeight: 700, letterSpacing: 2 }}>مطبعة رقم — فصلٌ جديد</div>
        <div style={{ textAlign: "center", opacity: enter * (1 - exit), transform: `translateY(${(1 - enter) * 48 - exit * 28}px)` }}>
          <div style={{ marginBottom: 30, display: "flex", justifyContent: "center" }}>
            <ServiceEmblem idx={idx} />
          </div>
          <div style={{ fontSize: c.title.length > 10 ? 96 : 124, fontWeight: 900, color: PAPER, lineHeight: 1.2 }}>{c.title}</div>
          <div style={{ height: 5, width: barW, background: `linear-gradient(90deg, transparent, ${GOLD_HI}, transparent)`, margin: "38px auto" }} />
          <div style={{ fontSize: 44, color: MUTED, fontWeight: 600, lineHeight: 1.5 }}>{c.desc}</div>
        </div>
      </AbsoluteFill>
    </ShutterWrap>
  );
};

/* SCENE 6 — SCULPTURAL DOUBLE-FRAME LOGO REVEAL */
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const draw = interpolate(frame, [0, 74], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const logoIn = spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 14, stiffness: 88 } });
  const sheen = interpolate(frame, [95, 195], [-160, 260], CLAMP);
  const fadeOut = interpolate(frame, [345, 388], [1, 0], CLAMP);

  return (
    <ShutterWrap duration={390} last>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", backgroundColor: INK, opacity: fadeOut, direction: "rtl", padding: "0 60px" }}>
        <svg width={940} height={660} viewBox="0 0 940 660" style={{ position: "absolute" }}>
          <g transform={`translate(470, 330) rotate(${45 + frame * 0.14})`} opacity={0.18 * draw}>
            <rect x={-236} y={-236} width={472} height={472} fill="none" stroke={GOLD_HI} strokeWidth={2} />
          </g>
          <g transform={`translate(470, 330) rotate(${-45 - frame * 0.10})`} opacity={0.12 * draw}>
            <rect x={-196} y={-196} width={392} height={392} fill="none" stroke={PAPER} strokeWidth={1.2} />
          </g>
          <rect x={42} y={76} width={856} height={508} rx={12} fill="none" stroke={GOLD} strokeWidth={3} strokeDasharray={2800} strokeDashoffset={2800 * (1 - draw)} />
        </svg>

        <div style={{ textAlign: "center", transform: `scale(${0.9 + logoIn * 0.1})`, opacity: logoIn, position: "relative", padding: "48px 56px", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(115deg, transparent ${sheen - 32}%, rgba(255,255,255,0.28) ${sheen}%, transparent ${sheen + 32}%)` }} />
          <div style={{ fontSize: 158, fontWeight: 900, color: PAPER, lineHeight: 1.18 }}>
            مطبعة <span style={{ color: GOLD_HI }}>رقم</span>
          </div>
          <div style={{ height: 4, width: 340 * logoIn, background: `linear-gradient(90deg, transparent, ${GOLD_HI}, transparent)`, margin: "34px auto" }} />
          <RevealLine delay={96}>
            <div style={{ fontSize: 48, fontWeight: 700, color: PAPER }}>إرثُ خبرة… ورؤيةُ مستقبل</div>
          </RevealLine>
          <RevealLine delay={126}>
            <div style={{ fontSize: 38, color: GOLD_HI, marginTop: 22, fontWeight: 600 }}>خبرة منذ 2001 • الخرطوم بحري</div>
          </RevealLine>
        </div>
      </AbsoluteFill>
    </ShutterWrap>
  );
};

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ fontFamily: FONT, backgroundColor: INK }}>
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
      <CinemaPolishOverlay globalFrame={frame} total={durationInFrames} />
    </AbsoluteFill>
  );
};
