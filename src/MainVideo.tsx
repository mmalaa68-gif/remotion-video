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
const GOLD_HI = "#E9D29B";
const MUTED = "#94A3B8";
const FONT = "'CairoLocal', 'Noto Sans Arabic', sans-serif";

/* Shared subtle architectural backdrop (no busy neon/UI clutter) */
const StudioStage: React.FC<{ goldIntensity?: number }> = ({ goldIntensity = 1 }) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 120) * 65;
  return (
    <AbsoluteFill style={{ backgroundColor: INK, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 80% 60% at 50% ${42 + Math.cos(frame / 140) * 6}%, rgba(16,32,64,0.85) 0%, ${INK} 72%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 760,
          height: 760,
          borderRadius: "50%",
          top: 120 + drift,
          left: 160 - drift * 0.5,
          background: `radial-gradient(circle, rgba(201,164,92,${0.12 * goldIntensity}) 0%, transparent 70%)`,
        }}
      />
      {/* Subtle architectural center hairline */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 540,
          width: 1,
          backgroundColor: "rgba(233,210,155,0.06)",
        }}
      />
    </AbsoluteFill>
  );
};

/* Minimal editorial crop frame + vignette */
const EditorialFrame: React.FC<{ progress: number }> = ({ progress }) => {
  const mark = "rgba(201,164,92,0.52)";
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse at center, transparent 60%, rgba(2,4,9,0.62) 100%)",
        }}
      />
      {[
        { top: 44, left: 44 },
        { top: 44, right: 44 },
        { bottom: 44, left: 44 },
        { bottom: 44, right: 44 },
      ].map((p, i) => (
        <svg key={i} width={22} height={22} style={{ position: "absolute", ...p }}>
          <line x1={11} y1={0} x2={11} y2={22} stroke={mark} strokeWidth={1.5} />
          <line x1={0} y1={11} x2={22} y2={11} stroke={mark} strokeWidth={1.5} />
        </svg>
      ))}
      <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: 5, backgroundColor: "rgba(255,255,255,0.06)" }}>
        <div style={{ width: `${progress}%`, height: "100%", background: `linear-gradient(90deg, ${GOLD}, ${GOLD_HI})` }} />
      </div>
    </AbsoluteFill>
  );
};

/* Reusable Pentagram-grade masked reveal line */
const RevealLine: React.FC<{
  delay: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay, children, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [delay, delay + 28], [0, 1], { ...CLAMP, easing: EASE_OUT });
  return (
    <div style={{ overflow: "hidden" }}>
      <div
        style={{
          transform: `translateY(${(1 - p) * 115}%)`,
          opacity: Math.min(1, p * 1.4),
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/* Smooth editorial shutter transition (ManvsMachine horizontal/diagonal slice) */
const ShutterWrap: React.FC<{
  duration: number;
  first?: boolean;
  last?: boolean;
  children: React.ReactNode;
}> = ({ duration, first = false, last = false, children }) => {
  const frame = useCurrentFrame();
  const enter = first ? 1 : interpolate(frame, [0, 22], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const exit = last ? 0 : interpolate(frame, [duration - 22, duration], [0, 1], { ...CLAMP, easing: EASE_IO });
  const yShift = (1 - enter) * 44 - exit * 44;
  const scale = interpolate(frame, [0, 24, duration - 22, duration], [first ? 1 : 1.06, 1, 1, last ? 1 : 0.96], CLAMP);

  const clip = first
    ? undefined
    : `inset(${(1 - enter) * 100}% 0% 0% 0%)`;

  return (
    <AbsoluteFill
      style={{
        clipPath: clip,
        opacity: last ? 1 : 1 - exit * 0.95,
        transform: `translateY(${yShift}px) scale(${scale})`,
      }}
    >
      {children}
      {!first && frame < 24 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${(1 - enter) * 100}%`,
            height: 4,
            background: `linear-gradient(90deg, transparent, ${GOLD_HI}, transparent)`,
            boxShadow: `0 0 24px ${GOLD_HI}`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/* =========================================================
 * SCENE 1 — 2001: THE FIRST DROP (0–12s | 360f)
 * Minimalist tactile paper + single gold drop → hairline → 2001
 * ========================================================= */
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const dropY = interpolate(frame, [0, 46], [-120, 960], { ...CLAMP, easing: Easing.in(Easing.cubic) });
  const dropOp = interpolate(frame, [45, 52], [1, 0], CLAMP);
  const expand = interpolate(frame, [46, 118], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const ruleW = interpolate(frame, [48, 128], [0, 920], { ...CLAMP, easing: EASE_OUT });
  const rot = frame * 0.55;

  return (
    <ShutterWrap duration={360} first>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", direction: "rtl", padding: "0 72px" }}>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g transform={`translate(540, ${dropY})`} opacity={dropOp}>
            <path d="M0 -40 C20 -8, 22 20, 0 32 C-22 20, -20 -8, 0 -40 Z" fill={GOLD_HI} />
          </g>
          {/* Single razor impact rings */}
          <circle cx={540} cy={960} r={18 + expand * 360} fill="none" stroke={GOLD} strokeWidth={2.5} opacity={(1 - expand) * 0.8} />
          <circle cx={540} cy={960} r={10 + expand * 230} fill="none" stroke={PAPER} strokeWidth={1} opacity={(1 - expand) * 0.45} />
          {/* Precision horizontal hairline */}
          <line x1={540 - ruleW / 2} y1={960} x2={540 + ruleW / 2} y2={960} stroke={GOLD_HI} strokeWidth={3} />
          {/* Architectural press cylinder aperture */}
          <g transform={`translate(540, 960) rotate(${rot})`} opacity={expand * 0.16}>
            <circle cx={0} cy={0} r={410} fill="none" stroke={GOLD_HI} strokeWidth={1.8} strokeDasharray="6 18" />
            <circle cx={0} cy={0} r={330} fill="none" stroke={PAPER} strokeWidth={1} strokeDasharray="110 42" />
          </g>
        </svg>

        <div style={{ textAlign: "center", width: "100%" }}>
          <RevealLine delay={72} style={{ marginBottom: 150 }}>
            <div style={{ fontSize: 252, fontWeight: 900, color: GOLD_HI, direction: "ltr", letterSpacing: 14, lineHeight: 0.95 }}>
              2001
            </div>
          </RevealLine>

          <RevealLine delay={104}>
            <div style={{ fontSize: 88, fontWeight: 900, color: PAPER, lineHeight: 1.25 }}>
              طارق لخدمات الطباعة
            </div>
          </RevealLine>

          <RevealLine delay={128}>
            <div style={{ fontSize: 44, fontWeight: 500, color: MUTED, marginTop: 28, letterSpacing: 2 }}>
              الخرطوم — البداية
            </div>
          </RevealLine>
        </div>
      </AbsoluteFill>
    </ShutterWrap>
  );
};

/* =========================================================
 * SCENE 2 — YEARS OF CRAFT (11–26s | 450f)
 * NO cards! Full-bleed editorial chapter beats with giant ghost numerals
 * ========================================================= */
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
  const lineW = interpolate(local, [14, 62], [0, 720], { ...CLAMP, easing: EASE_OUT });

  return (
    <ShutterWrap duration={450}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", direction: "rtl", padding: "0 80px" }}>
        {/* Giant background ghost numeral (ManvsMachine scale contrast) */}
        <div
          style={{
            position: "absolute",
            fontSize: 560,
            fontWeight: 900,
            color: "rgba(233,210,155,0.06)",
            direction: "ltr",
            top: 420,
            transform: `translateY(${(1 - enter) * 60 - exit * 40}px)`,
            opacity: enter * (1 - exit),
            lineHeight: 0.9,
          }}
        >
          {b.num}
        </div>

        {/* Small chapter indicator top */}
        <div
          style={{
            position: "absolute",
            top: 220,
            display: "flex",
            gap: 20,
            direction: "ltr",
          }}
        >
          {beats.map((_, i) => (
            <div
              key={i}
              style={{
                height: 4,
                width: i === idx ? 96 : 36,
                backgroundColor: i === idx ? GOLD_HI : "rgba(255,255,255,0.22)",
                borderRadius: 2,
              }}
            />
          ))}
        </div>

        <div style={{ textAlign: "center", opacity: enter * (1 - exit), transform: `translateY(${(1 - enter) * 50 - exit * 30}px)` }}>
          <div style={{ fontSize: 40, color: GOLD, fontWeight: 700, marginBottom: 24 }}>
            رحلة البناء والاستمرارية
          </div>
          <div style={{ fontSize: 112, fontWeight: 900, color: PAPER, lineHeight: 1.2 }}>
            {b.title}
          </div>
          <div style={{ height: 4, width: lineW, background: `linear-gradient(90deg, transparent, ${GOLD_HI}, transparent)`, margin: "40px auto" }} />
          <div style={{ fontSize: 46, color: MUTED, fontWeight: 500, lineHeight: 1.45 }}>
            {b.sub}
          </div>
        </div>
      </AbsoluteFill>
    </ShutterWrap>
  );
};

/* =========================================================
 * SCENE 3 — CHANGING CIRCUMSTANCES (25–38s | 390f)
 * Stark poetic chiaroscuro — single gold hairline never breaks
 * ========================================================= */
const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const beamX = interpolate(frame, [20, 355], [-400, 1400], { ...CLAMP, easing: Easing.inOut(Easing.sin) });
  const tremor = Math.sin(frame / 4.2) * interpolate(frame, [75, 130, 220], [0, 8, 0], CLAMP);
  const fadeTxt = interpolate(frame, [40, 85, 315, 365], [0, 1, 1, 0], CLAMP);

  return (
    <ShutterWrap duration={390}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", backgroundColor: "rgba(2,5,12,0.72)", direction: "rtl", padding: "0 80px" }}>
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: beamX,
            width: 300,
            background: "linear-gradient(90deg, transparent, rgba(247,245,240,0.12), transparent)",
            transform: "skewX(-15deg)",
          }}
        />
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <line x1={0} y1={960 + tremor} x2={1080} y2={960 - tremor} stroke={GOLD_HI} strokeWidth={3.5} opacity={0.85} />
        </svg>

        <div style={{ textAlign: "center", opacity: fadeTxt }}>
          <div style={{ fontSize: 96, fontWeight: 900, color: PAPER, lineHeight: 1.32, marginBottom: 150 }}>
            تتغيّر الظروف
          </div>
          <div style={{ fontSize: 96, fontWeight: 900, color: GOLD_HI, lineHeight: 1.32 }}>
            ويبقى الأثر
          </div>
          <div style={{ fontSize: 42, color: MUTED, marginTop: 48, fontWeight: 500 }}>
            ما يُبنى على خبرةٍ حقيقية لا يبدأ من الصفر
          </div>
        </div>
      </AbsoluteFill>
    </ShutterWrap>
  );
};

/* =========================================================
 * SCENE 4 — REAL SATELLITE MAP: KHARTOUM → 15.627336, 32.532690 (37–50s | 390f)
 * Precision crosshair reticle + real Nile confluence + zoom dive
 * ========================================================= */
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const kx = MAP_DATA.khartoum.x;
  const ky = MAP_DATA.khartoum.y;
  const rx = MAP_DATA.raqam.x;
  const ry = MAP_DATA.raqam.y;

  const wideScale = interpolate(frame, [0, 210], [1.0, 1.56], { ...CLAMP, easing: EASE_OUT });
  const cross = interpolate(frame, [172, 224], [0, 1], { ...CLAMP, easing: EASE_IO });
  const siteScale = interpolate(frame, [172, 390], [1.02, 1.24], { ...CLAMP, easing: EASE_OUT });

  const routeDraw = interpolate(frame, [38, 162], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const pulse = (frame % 46) / 46;
  const bottomIn = spring({ frame: Math.max(0, frame - 210), fps, config: { damping: 14 } });

  const cx = (kx + rx) / 2 - 46;
  const cy = (ky + ry) / 2;

  return (
    <ShutterWrap duration={390}>
      <AbsoluteFill style={{ backgroundColor: INK, overflow: "hidden" }}>
        <AbsoluteFill style={{ opacity: 1 - cross, transform: `scale(${wideScale})` }}>
          <Img src={staticFile("map_wide.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <path
              d={`M ${kx} ${ky} Q ${cx} ${cy} ${rx} ${ry}`}
              fill="none"
              stroke={GOLD_HI}
              strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray={900}
              strokeDashoffset={900 * (1 - routeDraw)}
            />
            <circle cx={kx} cy={ky} r={18} fill={NAVY} stroke={GOLD_HI} strokeWidth={5} />
            <circle cx={rx} cy={ry} r={20 + pulse * 58} fill="none" stroke={GOLD_HI} strokeWidth={4} opacity={routeDraw > 0.78 ? 1 - pulse : 0} />
            <circle cx={rx} cy={ry} r={20} fill={GOLD} stroke={PAPER} strokeWidth={4} opacity={routeDraw > 0.72 ? 1 : 0.3} />
          </svg>
        </AbsoluteFill>

        <AbsoluteFill style={{ opacity: cross, transform: `scale(${siteScale})` }}>
          <Img src={staticFile("map_zoom.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            {/* Precision architectural reticle */}
            <line x1={540 - 140} y1={960} x2={540 - 44} y2={960} stroke={GOLD_HI} strokeWidth={2.5} opacity={0.85} />
            <line x1={540 + 44} y1={960} x2={540 + 140} y2={960} stroke={GOLD_HI} strokeWidth={2.5} opacity={0.85} />
            <line x1={540} y1={960 - 140} x2={540} y2={960 - 44} stroke={GOLD_HI} strokeWidth={2.5} opacity={0.85} />
            <line x1={540} y1={960 + 44} x2={540} y2={960 + 140} stroke={GOLD_HI} strokeWidth={2.5} opacity={0.85} />
            <circle cx={540} cy={960} r={28 + pulse * 96} fill="none" stroke={GOLD_HI} strokeWidth={4.5} opacity={1 - pulse} />
            <circle cx={540} cy={960} r={20} fill={GOLD} stroke={PAPER} strokeWidth={5} />
          </svg>
        </AbsoluteFill>

        <AbsoluteFill
          style={{
            background: "linear-gradient(180deg, rgba(4,7,15,0.92) 0%, rgba(4,7,15,0.12) 34%, rgba(4,7,15,0.12) 66%, rgba(4,7,15,0.94) 100%)",
          }}
        />

        <div style={{ position: "absolute", top: 112, width: "100%", textAlign: "center", direction: "rtl", padding: "0 60px" }}>
          <div style={{ fontSize: 44, color: GOLD_HI, fontWeight: 700, marginBottom: 8 }}>
            {cross < 0.5 ? "من الخرطوم إلى الخرطوم بحري" : "الموقع الجديد — الخرطوم بحري"}
          </div>
          <div style={{ fontSize: 158, fontWeight: 900, color: PAPER, direction: "ltr", letterSpacing: 12, lineHeight: 1.0 }}>
            2026
          </div>
        </div>

        {/* Clean borderless typographic lock-up instead of heavy box */}
        <div
          style={{
            position: "absolute",
            bottom: 130,
            width: "100%",
            textAlign: "center",
            direction: "rtl",
            opacity: bottomIn,
            transform: `translateY(${(1 - bottomIn) * 32}px)`,
          }}
        >
          <div style={{ height: 2, width: 220, backgroundColor: GOLD_HI, margin: "0 auto 24px" }} />
          <div style={{ fontSize: 68, fontWeight: 900, color: PAPER, lineHeight: 1.2 }}>مطبعة رقم</div>
          <div style={{ fontSize: 38, color: GOLD_HI, fontWeight: 600, marginTop: 8 }}>الخرطوم بحري</div>
          <div style={{ fontSize: 28, color: MUTED, marginTop: 10, fontFamily: "monospace", direction: "ltr", letterSpacing: 2 }}>
            15.627336 , 32.532690
          </div>
        </div>
      </AbsoluteFill>
    </ShutterWrap>
  );
};

/* =========================================================
 * SCENE 5 — NEW ERA CAPABILITIES (49–63s | 420f)
 * Three full-bleed kinetic editorial beats (NO boxes!)
 * ========================================================= */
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
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", direction: "rtl", padding: "0 72px" }}>
        <div
          style={{
            position: "absolute",
            fontSize: 520,
            fontWeight: 900,
            color: "rgba(233,210,155,0.07)",
            direction: "ltr",
            top: 440,
            opacity: enter * (1 - exit),
            transform: `scale(${0.92 + enter * 0.08})`,
            lineHeight: 0.9,
          }}
        >
          {c.num}
        </div>

        <div style={{ position: "absolute", top: 210, fontSize: 38, color: GOLD_HI, fontWeight: 700, letterSpacing: 3 }}>
          مطبعة رقم — فصلٌ جديد
        </div>

        <div style={{ textAlign: "center", opacity: enter * (1 - exit), transform: `translateY(${(1 - enter) * 48 - exit * 28}px)` }}>
          <div style={{ fontSize: c.title.length > 10 ? 96 : 124, fontWeight: 900, color: PAPER, lineHeight: 1.2 }}>
            {c.title}
          </div>
          <div style={{ height: 5, width: barW, background: `linear-gradient(90deg, transparent, ${GOLD_HI}, transparent)`, margin: "38px auto" }} />
          <div style={{ fontSize: 44, color: MUTED, fontWeight: 500, lineHeight: 1.5 }}>
            {c.desc}
          </div>
        </div>
      </AbsoluteFill>
    </ShutterWrap>
  );
};

/* =========================================================
 * SCENE 6 — SCULPTURAL 3D LOGO REVEAL (62–75s | 390f)
 * ========================================================= */
const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const draw = interpolate(frame, [0, 72], [0, 1], { ...CLAMP, easing: EASE_OUT });
  const logoIn = spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 14, stiffness: 88 } });
  const sheen = interpolate(frame, [95, 195], [-160, 260], CLAMP);
  const fadeOut = interpolate(frame, [345, 388], [1, 0], CLAMP);

  return (
    <ShutterWrap duration={390} last>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: fadeOut, direction: "rtl", padding: "0 60px" }}>
        <svg width={940} height={640} viewBox="0 0 940 640" style={{ position: "absolute" }}>
          <g transform={`translate(470, 320) rotate(${45 + frame * 0.14})`} opacity={0.18 * draw}>
            <rect x={-230} y={-230} width={460} height={460} fill="none" stroke={GOLD_HI} strokeWidth={2} />
          </g>
          <rect
            x={42}
            y={72}
            width={856}
            height={496}
            rx={12}
            fill="none"
            stroke={GOLD}
            strokeWidth={3}
            strokeDasharray={2800}
            strokeDashoffset={2800 * (1 - draw)}
          />
        </svg>

        <div style={{ textAlign: "center", transform: `scale(${0.9 + logoIn * 0.1})`, opacity: logoIn, position: "relative", padding: "48px 56px", overflow: "hidden" }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(115deg, transparent ${sheen - 32}%, rgba(255,255,255,0.26) ${sheen}%, transparent ${sheen + 32}%)`,
            }}
          />
          <div style={{ fontSize: 154, fontWeight: 900, color: PAPER, lineHeight: 1.18 }}>
            مطبعة <span style={{ color: GOLD_HI }}>رقم</span>
          </div>
          <div style={{ height: 4, width: 340 * logoIn, background: `linear-gradient(90deg, transparent, ${GOLD_HI}, transparent)`, margin: "34px auto" }} />
          <RevealLine delay={96}>
            <div style={{ fontSize: 48, fontWeight: 700, color: PAPER }}>إرثُ خبرة… ورؤيةُ مستقبل</div>
          </RevealLine>
          <RevealLine delay={126}>
            <div style={{ fontSize: 38, color: GOLD_HI, marginTop: 22, fontWeight: 600 }}>
              خبرة منذ 2001 • الخرطوم بحري
            </div>
          </RevealLine>
        </div>
      </AbsoluteFill>
    </ShutterWrap>
  );
};

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = (frame / (durationInFrames - 1)) * 100;
  const goldIntensity = interpolate(frame, [0, 760, 1080, 1480, 2250], [1.1, 1.0, 0.35, 1.1, 1.4], CLAMP);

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
      <StudioStage goldIntensity={goldIntensity} />

      <Sequence from={0} durationInFrames={360}>
        <Scene1 />
      </Sequence>
      <Sequence from={330} durationInFrames={450}>
        <Scene2 />
      </Sequence>
      <Sequence from={750} durationInFrames={390}>
        <Scene3 />
      </Sequence>
      <Sequence from={1110} durationInFrames={390}>
        <Scene4 />
      </Sequence>
      <Sequence from={1470} durationInFrames={420}>
        <Scene5 />
      </Sequence>
      <Sequence from={1860} durationInFrames={390}>
        <Scene6 />
      </Sequence>

      <EditorialFrame progress={progress} />
    </AbsoluteFill>
  );
};
