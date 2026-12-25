import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadCairo } from "@remotion/google-fonts/Cairo";

const { fontFamily: cairo } = loadCairo("normal", {
  weights: ["600", "700", "800", "900"],
  subsets: ["arabic", "latin"],
});

const C = {
  bg: "#07111a",
  panel: "rgba(15, 29, 44, 0.78)",
  cyan: "#38bdf8",
  mint: "#34d399",
  amber: "#f59e0b",
  text: "#f1f5f9",
  muted: "#94a3b8",
  grid: "rgba(56, 189, 248, 0.07)",
  border: "rgba(56, 189, 248, 0.28)",
};

const Stage: React.FC<{
  duration: number;
  tag: string;
  sub: string;
  accent?: string;
  children: React.ReactNode;
}> = ({ duration, tag, sub, accent = C.cyan, children }) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  const exit = interpolate(frame, [duration - 14, duration], [1, 0], { extrapolateLeft: "clamp" });
  const progress = interpolate(frame, [0, duration], [0, 100], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        backgroundImage: `linear-gradient(${C.grid} 1px, transparent 1px), linear-gradient(90deg, ${C.grid} 1px, transparent 1px)`,
        backgroundSize: "54px 54px",
        fontFamily: cairo,
        direction: "rtl",
        color: C.text,
        opacity: enter * exit,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -100,
          background: `radial-gradient(circle at 22% 18%, ${accent}28 0%, transparent 48%), radial-gradient(circle at 80% 82%, rgba(245,158,11,0.12) 0%, transparent 45%)`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 58,
          right: 64,
          left: 64,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `1px solid ${C.border}`,
          paddingBottom: 16,
          zIndex: 10,
        }}
      >
        <div style={{ fontSize: 27, fontWeight: 800, color: accent }}>{tag}</div>
        <div style={{ fontSize: 23, fontWeight: 700, color: C.muted }}>{sub}</div>
      </div>

      <AbsoluteFill
        style={{
          padding: "145px 66px 125px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        {children}
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          bottom: 56,
          right: 64,
          left: 64,
          height: 5,
          background: "rgba(255,255,255,0.1)",
          borderRadius: 99,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: `linear-gradient(90deg, ${accent}, ${C.amber})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* True CSS 3D Rotating Prism (Cube or Cuboid) */
const Prism3D: React.FC<{
  w: number;
  h: number;
  d: number;
  color: string;
  frame: number;
  speed?: number;
}> = ({ w, h, d, color, frame, speed = 0.7 }) => {
  const rx = -22 + Math.sin(frame * 0.02) * 8;
  const ry = frame * speed;
  const face = (transform: string, fw: number, fh: number, alpha: number) => (
    <div
      style={{
        position: "absolute",
        width: fw,
        height: fh,
        left: (w - fw) / 2,
        top: (h - fh) / 2,
        transform,
        background: `${color}${Math.round(alpha * 255).toString(16).padStart(2, "0")}`,
        border: `3px solid ${color}`,
        boxShadow: `inset 0 0 28px ${color}33`,
        backfaceVisibility: "visible",
      }}
    />
  );

  return (
    <div style={{ width: w, height: h, perspective: 1100, margin: "0 auto" }}>
      <div
        style={{
          width: w,
          height: h,
          position: "relative",
          transformStyle: "preserve-3d",
          transform: `rotateX(${rx}deg) rotateY(${ry}deg)`,
        }}
      >
        {face(`translateZ(${d / 2}px)`, w, h, 0.22)}
        {face(`rotateY(180deg) translateZ(${d / 2}px)`, w, h, 0.14)}
        {face(`rotateY(90deg) translateZ(${w / 2}px)`, d, h, 0.28)}
        {face(`rotateY(-90deg) translateZ(${w / 2}px)`, d, h, 0.18)}
        {face(`rotateX(90deg) translateZ(${h / 2}px)`, w, d, 0.34)}
        {face(`rotateX(-90deg) translateZ(${h / 2}px)`, w, d, 0.12)}
      </div>
    </div>
  );
};

const rise = (frame: number, fps: number, delay = 0) => {
  const p = spring({ frame: frame - delay, fps, config: { damping: 16, stiffness: 120 } });
  return {
    opacity: interpolate(p, [0, 1], [0, 1], { extrapolateRight: "clamp" }),
    transform: `translateY(${interpolate(p, [0, 1], [36, 0])}px)`,
  };
};

/* Scene 0: Opening (0-180, 6s) */
const SceneOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Stage duration={180} tag="الرياضيات • الثاني متوسط" sub="الوحدة السابعة (ص 143–168)" accent={C.cyan}>
      <div style={{ textAlign: "center" }}>
        <div style={{ marginBottom: 48, height: 220, display: "flex", alignItems: "center" }}>
          <Prism3D w={175} h={175} d={175} color={C.cyan} frame={frame} speed={1.1} />
        </div>
        <div style={{ ...rise(frame, fps, 10), fontSize: 30, fontWeight: 800, color: C.amber, marginBottom: 14 }}>
          المنهج السوداني — الوحدة السابعة
        </div>
        <div style={{ ...rise(frame, fps, 22), fontSize: 78, fontWeight: 900, lineHeight: 1.25 }}>
          الأشكال ثلاثية الأبعاد
        </div>
        <div style={{ ...rise(frame, fps, 36), fontSize: 44, fontWeight: 700, color: C.mint, marginTop: 10 }}>
          المجسمات وقوانين المساحة
        </div>
      </div>
    </Stage>
  );
};

/* Scene 1: Definition & Types (180-480, 10s) */
const SceneDef: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items = ["المكعب", "متوازي المستطيلات", "الأسطوانة", "المنشور الثلاثي", "المخروط", "الهرم", "الكرة"];
  return (
    <Stage duration={300} tag="1 • مفهوم المجسم" sub="الدرس 7-1 (ص 144)" accent={C.mint}>
      <div style={{ ...rise(frame, fps, 0), fontSize: 54, fontWeight: 900, color: C.cyan, marginBottom: 24 }}>
        ما هو المجسم؟
      </div>
      <div
        style={{
          ...rise(frame, fps, 16),
          borderRight: `6px solid ${C.amber}`,
          padding: "20px 28px",
          background: C.panel,
          borderRadius: 16,
          fontSize: 36,
          fontWeight: 700,
          lineHeight: 1.5,
          marginBottom: 40,
        }}
      >
        كل ما يشغل حيزاً من الفراغ، وله <span style={{ color: C.amber }}>طول وعرض وعمق (أو ارتفاع)</span>.
      </div>
      <div style={{ ...rise(frame, fps, 34), fontSize: 34, fontWeight: 800, color: C.mint, marginBottom: 22 }}>
        مجسمات لها شكل هندسي:
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        {items.map((name, i) => (
          <div
            key={name}
            style={{
              ...rise(frame, fps, 44 + i * 10),
              background: C.panel,
              border: `1px solid ${C.border}`,
              borderRadius: 14,
              padding: "18px 22px",
              fontSize: 32,
              fontWeight: 800,
              textAlign: "center",
            }}
          >
            {name}
          </div>
        ))}
      </div>
    </Stage>
  );
};

/* Scene 2: Cuboid (480-840, 12s) */
const SceneCuboid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Stage duration={360} tag="2 • متوازي المستطيلات" sub="الأبعاد والعناصر" accent={C.cyan}>
      <div style={{ marginBottom: 44, height: 220, display: "flex", alignItems: "center" }}>
        <Prism3D w={260} h={150} d={125} color={C.cyan} frame={frame} speed={0.85} />
      </div>
      <div style={{ ...rise(frame, fps, 8), fontSize: 54, fontWeight: 900, color: C.cyan, marginBottom: 24 }}>
        متوازي المستطيلات
      </div>
      <div style={{ ...rise(frame, fps, 26), display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 32 }}>
        {[
          { n: "8", l: "رؤوس" },
          { n: "12", l: "حرفاً" },
          { n: "6", l: "أوجه مستطيلة" },
        ].map((k) => (
          <div key={k.l} style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 16, padding: 20, textAlign: "center" }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: C.amber }}>{k.n}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: C.muted }}>{k.l}</div>
          </div>
        ))}
      </div>
      <div style={{ ...rise(frame, fps, 56), borderRight: `5px solid ${C.mint}`, paddingRight: 26, fontSize: 33, lineHeight: 1.6 }}>
        <div style={{ fontWeight: 900, color: C.mint }}>مثال من الكتاب:</div>
        طوله <b>5 سم</b> • عرضه <b>3 سم</b> • ارتفاعه <b>9 سم</b>
        <div style={{ fontSize: 28, color: C.muted, marginTop: 6 }}>
          الجانبية = محيط القاعدة × الارتفاع = (2×(5+3)) × 9 = <b style={{ color: C.amber }}>144 سم²</b>
        </div>
      </div>
    </Stage>
  );
};

/* Scene 3: Cube + Two Textbook Examples (840-1290, 15s) */
const SceneCube: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Stage duration={450} tag="3 • المكعب" sub="أبعاده الثلاثة متساوية" accent={C.amber}>
      <div style={{ marginBottom: 38, height: 210, display: "flex", alignItems: "center" }}>
        <Prism3D w={175} h={175} d={175} color={C.amber} frame={frame} speed={0.95} />
      </div>
      <div style={{ ...rise(frame, fps, 8), fontSize: 52, fontWeight: 900, color: C.amber, marginBottom: 22 }}>
        قوانين المكعب
      </div>
      <div style={{ ...rise(frame, fps, 24), display: "grid", gap: 16, marginBottom: 34 }}>
        <div style={{ background: C.panel, borderRight: `6px solid ${C.cyan}`, borderRadius: 14, padding: "18px 24px", fontSize: 33, fontWeight: 800 }}>
          المساحة الجانبية = مساحة الوجه الواحد × 4
        </div>
        <div style={{ background: C.panel, borderRight: `6px solid ${C.mint}`, borderRadius: 14, padding: "18px 24px", fontSize: 33, fontWeight: 800 }}>
          المساحة الكلية = مساحة الوجه الواحد × 6
        </div>
      </div>
      <div style={{ ...rise(frame, fps, 68), borderRight: `5px solid ${C.amber}`, paddingRight: 24, fontSize: 30, lineHeight: 1.65 }}>
        <div><b>مثال 1 (الضلع 5 سم):</b> الوجه = 25 سم² ← الكلية = <b>150 سم²</b></div>
        <div style={{ marginTop: 12 }}><b>مثال 2 (الجانبية 196 سم²):</b> الوجه = 49 سم² ← الضلع <b>7 سم</b> ← الكلية = <b>294 سم²</b></div>
      </div>
    </Stage>
  );
};

/* Scene 4: Cylinder (1290-1680, 13s) */
const SceneCylinder: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const float = Math.sin(frame * 0.06) * 8;
  return (
    <Stage duration={390} tag="4 • الأسطوانة" sub="فرد السطح الجانبي" accent={C.mint}>
      <div style={{ textAlign: "center", marginBottom: 28, transform: `translateY(${float}px)` }}>
        <svg viewBox="0 0 360 220" style={{ width: 320, height: 200 }}>
          <ellipse cx="180" cy="48" rx="95" ry="28" fill="rgba(52,211,153,0.22)" stroke={C.mint} strokeWidth="4" />
          <path d="M 85 48 L 85 168 A 95 28 0 0 0 275 168 L 275 48" fill="rgba(52,211,153,0.14)" stroke={C.mint} strokeWidth="4" />
          <ellipse cx="180" cy="168" rx="95" ry="28" fill="none" stroke={C.mint} strokeWidth="3" strokeDasharray="8 6" />
          <line x1="180" y1="48" x2="275" y2="48" stroke={C.amber} strokeWidth="4" />
          <text x="228" y="38" fill={C.amber} fontSize="22" fontWeight="800" textAnchor="middle" fontFamily={cairo}>نق = 7</text>
          <text x="52" y="114" fill={C.cyan} fontSize="22" fontWeight="800" textAnchor="middle" fontFamily={cairo}>ع = 10</text>
        </svg>
      </div>
      <div style={{ ...rise(frame, fps, 10), fontSize: 52, fontWeight: 900, color: C.mint, marginBottom: 20 }}>
        مساحة الأسطوانة
      </div>
      <div style={{ ...rise(frame, fps, 28), background: C.panel, borderRadius: 16, padding: "20px 26px", fontSize: 32, lineHeight: 1.65, marginBottom: 24 }}>
        <div>الجانبية = محيط القاعدة × الارتفاع = <b>2 π نق ع</b></div>
        <div>الكلية = الجانبية + مساحة القاعدتين (<b>2 π نق²</b>)</div>
      </div>
      <div style={{ ...rise(frame, fps, 64), borderRight: `5px solid ${C.amber}`, paddingRight: 24, fontSize: 31, lineHeight: 1.6 }}>
        <b>مثال الكتاب (نق = 7 سم، ع = 10 سم):</b><br />
        الجانبية = <b style={{ color: C.cyan }}>440 سم²</b> • الكلية = <b style={{ color: C.amber }}>748 سم²</b>
      </div>
    </Stage>
  );
};

/* Scene 5: Cone & Square Pyramid (1680-2100, 14s) */
const SceneConePyramid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Stage duration={420} tag="5 • المخروط والهرم الرباعي" sub="المجسمات ذات القمة" accent={C.cyan}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, marginBottom: 38, textAlign: "center" }}>
        <svg viewBox="0 0 220 200" style={{ width: "100%", height: 190 }}>
          <polygon points="110,20 35,155 185,155" fill="rgba(56,189,248,0.18)" stroke={C.cyan} strokeWidth="4" />
          <ellipse cx="110" cy="155" rx="75" ry="20" fill="rgba(56,189,248,0.25)" stroke={C.cyan} strokeWidth="4" />
          <text x="110" y="195" fill={C.cyan} fontSize="24" fontWeight="900" textAnchor="middle" fontFamily={cairo}>المخروط</text>
        </svg>
        <svg viewBox="0 0 220 200" style={{ width: "100%", height: 190 }}>
          <polygon points="110,20 30,145 130,165 190,130" fill="rgba(245,158,11,0.16)" stroke={C.amber} strokeWidth="4" />
          <line x1="110" y1="20" x2="130" y2="165" stroke={C.amber} strokeWidth="3.5" />
          <line x1="30" y1="145" x2="190" y2="130" stroke={C.amber} strokeWidth="2.5" strokeDasharray="6 6" />
          <text x="110" y="195" fill={C.amber} fontSize="24" fontWeight="900" textAnchor="middle" fontFamily={cairo}>الهرم الرباعي</text>
        </svg>
      </div>
      <div style={{ ...rise(frame, fps, 20), borderRight: `5px solid ${C.cyan}`, paddingRight: 24, marginBottom: 30, fontSize: 32, lineHeight: 1.55 }}>
        <div style={{ fontWeight: 900, color: C.cyan }}>المخروط (مثال: الارتفاع المائل 3، نق = 4):</div>
        المساحة الكلية = المساحة الجانبية + مساحة القاعدة.
      </div>
      <div style={{ ...rise(frame, fps, 60), borderRight: `5px solid ${C.amber}`, paddingRight: 24, fontSize: 32, lineHeight: 1.55 }}>
        <div style={{ fontWeight: 900, color: C.amber }}>الهرم الرباعي:</div>
        المساحة الجانبية = <b>2 × طول ضلع القاعدة × الارتفاع الجانبي</b>
        <div style={{ fontSize: 27, color: C.muted, marginTop: 6 }}>
          (لأنها مجموع مساحات 4 مثلثات متطابقة حول القاعدة)
        </div>
      </div>
    </Stage>
  );
};

/* Scene 6: Summary Quiz (2100-2400, 10s) */
const SceneWrap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const show = frame > 130;
  return (
    <Stage duration={300} tag="خلاصة الوحدة السابعة" sub="اختبار سريع" accent={C.amber}>
      <div style={{ ...rise(frame, fps, 0), fontSize: 54, fontWeight: 900, color: C.amber, marginBottom: 36 }}>
        ثبّت القوانين الأساسية
      </div>
      {[
        { q: "1. مكعب ضلعه 5 سم — ما مساحته الكلية؟", a: "6 × 25 = 150 سم²" },
        { q: "2. أسطوانة نق=7 وع=10 — ما جانبيتها؟", a: "440 سم²" },
        { q: "3. قانون الجانبية للهرم الرباعي؟", a: "2 × طول الضلع × الارتفاع الجانبي" },
      ].map((it, i) => (
        <div key={it.q} style={{ ...rise(frame, fps, 16 + i * 24), paddingBottom: 24, marginBottom: 24, borderBottom: `1px solid ${C.border}` }}>
          <div style={{ fontSize: 34, fontWeight: 800 }}>{it.q}</div>
          <div style={{ fontSize: 32, fontWeight: 900, color: C.mint, marginTop: 8, opacity: show ? 1 : 0 }}>
            ✓ {it.a}
          </div>
        </div>
      ))}
    </Stage>
  );
};

export const MathUnit7: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Audio src={staticFile("math-unit7/soundtrack.mp3")} volume={0.9} />
    <Sequence from={0} durationInFrames={180}><SceneOpen /></Sequence>
    <Sequence from={180} durationInFrames={300}><SceneDef /></Sequence>
    <Sequence from={480} durationInFrames={360}><SceneCuboid /></Sequence>
    <Sequence from={840} durationInFrames={450}><SceneCube /></Sequence>
    <Sequence from={1290} durationInFrames={390}><SceneCylinder /></Sequence>
    <Sequence from={1680} durationInFrames={420}><SceneConePyramid /></Sequence>
    <Sequence from={2100} durationInFrames={300}><SceneWrap /></Sequence>
  </AbsoluteFill>
);
