import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadCairo } from "@remotion/google-fonts/Cairo";

const { fontFamily: cairo } = loadCairo("normal", {
  weights: ["600", "700", "800", "900"],
  subsets: ["arabic", "latin"],
});

const CH = {
  board: "#162b22",
  boardDark: "#0f1e17",
  white: "#f3f1e7",
  yellow: "#f7d774",
  mint: "#7ee8b7",
  coral: "#ff9b8f",
  dim: "rgba(243,241,231,0.58)",
  line: "rgba(243,241,231,0.22)",
  wood: "#5a3a22",
  woodLight: "#7c5231",
};

const Eq: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span dir="ltr" style={{ unicodeBidi: "isolate", display: "inline-block" }}>
    {children}
  </span>
);

/* Chalkboard shell with subtle dust texture & wooden chalk tray */
const Chalkboard: React.FC<{
  duration: number;
  slideNo: string;
  title: string;
  sub: string;
  children: React.ReactNode;
}> = ({ duration, slideNo, title, sub, children }) => {
  const f = useCurrentFrame();
  const enter = interpolate(f, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  const exit = interpolate(f, [duration - 14, duration], [1, 0], { extrapolateLeft: "clamp" });
  const prog = interpolate(f, [0, duration], [0, 100], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 30% 25%, #1d382c 0%, ${CH.board} 58%, ${CH.boardDark} 100%)`,
        fontFamily: cairo,
        direction: "rtl",
        color: CH.white,
        opacity: enter * exit,
        overflow: "hidden",
      }}
    >
      {/* Subtle chalk dust clouds */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 20% 45%, rgba(255,255,255,0.035) 0%, transparent 50%), radial-gradient(ellipse at 78% 28%, rgba(255,255,255,0.03) 0%, transparent 45%), radial-gradient(ellipse at 50% 80%, rgba(255,255,255,0.025) 0%, transparent 40%)",
          pointerEvents: "none",
        }}
      />

      {/* Top chalk underline header */}
      <div
        style={{
          position: "absolute",
          top: 56,
          right: 60,
          left: 60,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `2px dashed ${CH.line}`,
          paddingBottom: 14,
          zIndex: 10,
        }}
      >
        <div style={{ fontSize: 28, fontWeight: 800, color: CH.yellow }}>
          {slideNo} — {title}
        </div>
        <div style={{ fontSize: 23, fontWeight: 700, color: CH.dim }}>{sub}</div>
      </div>

      {/* Main writing surface (NO UI boxes!) */}
      <AbsoluteFill
        style={{
          padding: "138px 66px 140px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Wooden chalk tray along bottom */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 54,
          background: `linear-gradient(180deg, ${CH.woodLight} 0%, ${CH.wood} 100%)`,
          borderTop: "4px solid #3c2414",
          boxShadow: "0 -8px 20px rgba(0,0,0,0.45)",
          display: "flex",
          alignItems: "center",
          padding: "0 72px",
          gap: 28,
        }}
      >
        {/* Eraser */}
        <div style={{ width: 96, height: 22, borderRadius: 4, background: "#2d2a26", borderBottom: "6px solid #b5a998" }} />
        {/* White & Yellow chalk sticks */}
        <div style={{ width: 58, height: 10, borderRadius: 5, background: CH.white }} />
        <div style={{ width: 46, height: 10, borderRadius: 5, background: CH.yellow }} />
        {/* Thin chalk progress indicator */}
        <div style={{ flex: 1, height: 5, background: "rgba(0,0,0,0.35)", borderRadius: 99, overflow: "hidden", marginRight: 20 }}>
          <div style={{ width: `${prog}%`, height: "100%", background: CH.yellow }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* Vector hand holding a chalk stick — tip sits at (0,0) */
const ChalkHand: React.FC<{ color: string; writing: boolean; frame: number }> = ({ color, writing, frame }) => {
  const wiggleY = writing ? Math.sin(frame * 0.85) * 4.5 : 0;
  const wiggleR = writing ? Math.sin(frame * 0.55) * 2.2 : 0;
  return (
    <div
      style={{
        position: "absolute",
        top: 12 + wiggleY,
        left: 0,
        width: 140,
        height: 120,
        pointerEvents: "none",
        transform: `translate(-18px, -10px) rotate(${wiggleR}deg)`,
        transformOrigin: "18px 10px",
        zIndex: 50,
        filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.45))",
      }}
    >
      <svg viewBox="0 0 150 130" width="140" height="120">
        {/* Chalk stick angled into writing point (18,10) */}
        <line x1="18" y1="10" x2="62" y2="54" stroke={color} strokeWidth="11" strokeLinecap="round" />
        <circle cx="18" cy="10" r="5" fill={color} opacity="0.9" />
        {/* Hand fingers & thumb */}
        <ellipse cx="64" cy="46" rx="16" ry="11" fill="#e6b690" stroke="#9e6d4b" strokeWidth="2.5" transform="rotate(-35 64 46)" />
        <ellipse cx="78" cy="60" rx="22" ry="14" fill="#d9a57c" stroke="#9e6d4b" strokeWidth="2.5" transform="rotate(35 78 60)" />
        {/* Palm & wrist */}
        <path d="M 60 56 Q 82 40, 108 62 L 146 116 L 106 130 L 66 84 Z" fill="#e2b088" stroke="#9e6d4b" strokeWidth="2.5" />
        {/* Sleeve cuff */}
        <path d="M 102 106 L 144 84 L 154 128 L 116 140 Z" fill="#1e3a5f" stroke="#0f1f33" strokeWidth="2.5" />
      </svg>
    </div>
  );
};

/* Chalk handwriting line — reveals letter-by-letter RTL with animated hand holding chalk! */
const ChalkLine: React.FC<{
  delay: number;
  label?: string;
  text: React.ReactNode;
  color?: string;
  size?: number;
  writeDur?: number;
}> = ({ delay, label, text, color = CH.white, size = 35, writeDur = 58 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [delay, delay + writeDur], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const labelOp = interpolate(f, [delay - 6, delay + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const active = f >= delay && f <= delay + writeDur + 8;

  return (
    <div style={{ marginBottom: 24, position: "relative" }}>
      {label && (
        <div style={{ opacity: labelOp, fontSize: 27, fontWeight: 700, color: CH.dim, marginBottom: 4 }}>
          {label}
        </div>
      )}
      <div
        style={{
          position: "relative",
          borderRight: `4px solid ${p > 0 ? color : "transparent"}`,
          paddingRight: 20,
        }}
      >
        {/* Progressive RTL letter-by-letter chalk reveal */}
        <div
          style={{
            fontSize: size,
            fontWeight: 800,
            color,
            lineHeight: 1.5,
            clipPath: `inset(0 0 0 ${100 - p}%)`,
          }}
        >
          {text}
        </div>

        {/* Hand tracks directly along the moving writing edge from right to left */}
        {active && (
          <div
            style={{
              position: "absolute",
              top: 0,
              right: `${p}%`,
              width: 0,
              height: 0,
            }}
          >
            <ChalkHand color={color} writing={f <= delay + writeDur} frame={f} />
          </div>
        )}
      </div>
    </div>
  );
};

/* Chalk SVG draw helper */
const drawOffset = (f: number, start: number, dur = 45, len = 1000) =>
  interpolate(f, [start, start + dur], [len, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/* 1/14: Opening (0-10s, 300f) */
const S0Open: React.FC = () => {
  const f = useCurrentFrame();
  const off = drawOffset(f, 10, 65, 1200);
  return (
    <Chalkboard duration={300} slideNo="1/14" title="حصة الرياضيات" sub="الثاني متوسط • الوحدة السابعة">
      <div style={{ textAlign: "center" }}>
        <svg viewBox="0 0 420 260" style={{ width: 390, height: 240, margin: "0 auto 30px" }}>
          <polygon points="120,65 270,65 320,105 170,105" fill="rgba(247,215,116,0.1)" stroke={CH.yellow} strokeWidth="4" strokeDasharray="1200" strokeDashoffset={off} />
          <polygon points="170,105 320,105 320,215 170,215" fill="rgba(243,241,231,0.06)" stroke={CH.white} strokeWidth="4" strokeDasharray="1200" strokeDashoffset={off} />
          <polygon points="120,65 170,105 170,215 120,175" fill="rgba(126,232,183,0.1)" stroke={CH.mint} strokeWidth="4" strokeDasharray="1200" strokeDashoffset={off} />
        </svg>
        <div style={{ fontSize: 32, fontWeight: 700, color: CH.mint, marginBottom: 12 }}>
          المنهج السوداني — درس على السبورة
        </div>
        <div style={{ fontSize: 78, fontWeight: 900, color: CH.yellow, lineHeight: 1.25 }}>
          الأشكال ثلاثية الأبعاد
        </div>
        <div style={{ fontSize: 44, fontWeight: 700, color: CH.white, marginTop: 14 }}>
          المجسمات وقوانين المساحة
        </div>
      </div>
    </Chalkboard>
  );
};

/* 2/14: Flat vs Solid (10-24s, 420f) */
const S1FlatVsSolid: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Chalkboard duration={420} slideNo="2/14" title="مستوٍ أم مجسّم؟" sub="ص 144">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 36, marginBottom: 42, textAlign: "center" }}>
        <svg viewBox="0 0 240 200" style={{ width: "100%", height: 180 }}>
          <rect x="45" y="45" width="150" height="105" fill="rgba(243,241,231,0.06)" stroke={CH.white} strokeWidth="4" strokeDasharray="600" strokeDashoffset={drawOffset(f, 10, 45, 600)} />
          <text x="120" y="184" fill={CH.white} fontSize="24" fontWeight="800" textAnchor="middle" fontFamily={cairo}>مستطيل (بُعدان)</text>
        </svg>
        <svg viewBox="0 0 240 200" style={{ width: "100%", height: 180 }}>
          <polygon points="55,60 155,60 195,90 95,90" fill="rgba(247,215,116,0.14)" stroke={CH.yellow} strokeWidth="4" />
          <polygon points="95,90 195,90 195,155 95,155" fill="rgba(126,232,183,0.1)" stroke={CH.mint} strokeWidth="4" />
          <polygon points="55,60 95,90 95,155 55,125" fill="rgba(243,241,231,0.08)" stroke={CH.white} strokeWidth="4" />
          <text x="120" y="184" fill={CH.yellow} fontSize="24" fontWeight="800" textAnchor="middle" fontFamily={cairo}>مجسّم (3 أبعاد)</text>
        </svg>
      </div>
      <ChalkLine delay={30} label="الشكل المستوي:" text="يُرسم على سطح واحد كالورقة — طول وعرض فقط." color={CH.white} />
      <ChalkLine delay={110} label="المجسّم (تعريف الكتاب):" text="كل ما يشغل حيزاً من الفراغ، وله طول وعرض وعمق (أو ارتفاع)." color={CH.yellow} size={38} />
    </Chalkboard>
  );
};

/* 3/14: Solids around us (24-38s, 420f) */
const S2Examples: React.FC = () => (
  <Chalkboard duration={420} slideNo="3/14" title="المجسمات من حولنا" sub="ص 144">
    <ChalkLine delay={12} label="أمثلة من حياتنا:" text="علبة الكبريت • حافظة المياه • الكرة • مكعب الألعاب • قطعة الحجر." color={CH.yellow} size={34} />
    <div style={{ height: 22 }} />
    <ChalkLine delay={65} label="المجسمات الهندسية التي سندرسها:" text="1) متوازي المستطيلات   •   2) المكعب" color={CH.white} size={38} />
    <ChalkLine delay={120} text="3) الأسطوانة   •   4) المنشور الثلاثي" color={CH.mint} size={38} />
    <ChalkLine delay={175} text="5) المخروط   •   6) الهرم   •   7) الكرة" color={CH.yellow} size={38} />
  </Chalkboard>
);

/* 4/14: Cuboid anatomy — HAND-DRAWN FULLY LABELED CHALK DIAGRAM */
const S3CuboidParts: React.FC = () => {
  const f = useCurrentFrame();
  const vActive = f > 60 && f < 190;
  const eActive = f >= 190 && f < 310;
  const fActive = f >= 310;
  const pulse = 1 + 0.22 * Math.sin(f * 0.2);
  const pts = [
    { x: 255, y: 120, n: "هـ", dx: -24, dy: -8 },
    { x: 545, y: 120, n: "و", dx: 22, dy: -8 },
    { x: 645, y: 190, n: "ح", dx: 24, dy: -4 },
    { x: 355, y: 190, n: "خ", dx: -24, dy: -4 },
    { x: 255, y: 315, n: "أ", dx: -24, dy: 14 },
    { x: 545, y: 315, n: "ب", dx: 22, dy: 16 },
    { x: 645, y: 385, n: "جـ", dx: 26, dy: 12 },
    { x: 355, y: 385, n: "د", dx: -22, dy: 20 },
  ];
  return (
    <Chalkboard duration={480} slideNo="4/14" title="تشريح متوازي المستطيلات" sub="محدّد على الرسم">
      <svg viewBox="0 0 900 450" style={{ width: "100%", height: 430, overflow: "visible", marginBottom: 22 }}>
        {/* Shaded chalk faces */}
        <polygon points="255,120 545,120 645,190 355,190" fill={fActive ? "rgba(126,232,183,0.34)" : "rgba(126,232,183,0.08)"} stroke={CH.white} strokeWidth="4" />
        <polygon points="355,190 645,190 645,385 355,385" fill={fActive ? "rgba(243,241,231,0.18)" : "rgba(243,241,231,0.04)"} stroke={CH.white} strokeWidth="4" />
        <polygon points="255,120 355,190 355,385 255,315" fill={fActive ? "rgba(247,215,116,0.28)" : "rgba(247,215,116,0.06)"} stroke={CH.white} strokeWidth="4" />
        {/* Dashed back edges */}
        <line x1="255" y1="315" x2="545" y2="315" stroke={CH.dim} strokeWidth="2.5" strokeDasharray="8 8" />
        <line x1="545" y1="120" x2="545" y2="315" stroke={CH.dim} strokeWidth="2.5" strokeDasharray="8 8" />
        <line x1="545" y1="315" x2="645" y2="385" stroke={CH.dim} strokeWidth="2.5" strokeDasharray="8 8" />
        {/* Highlighted edge */}
        <line x1="355" y1="190" x2="645" y2="190" stroke={eActive ? CH.yellow : CH.mint} strokeWidth={eActive ? 9 : 4} />
        {/* 8 vertices */}
        {pts.map((pt) => (
          <g key={pt.n}>
            <circle cx={pt.x} cy={pt.y} r={vActive ? 12 * pulse : 7} fill={CH.yellow} />
            <text x={pt.x + pt.dx} y={pt.y + pt.dy} fill={CH.white} fontSize="22" fontWeight="900" textAnchor="middle" fontFamily={cairo}>{pt.n}</text>
          </g>
        ))}
        {/* Callouts */}
        <line x1="450" y1="145" x2="450" y2="62" stroke={CH.mint} strokeWidth="3" />
        <text x="450" y="42" fill={CH.mint} fontSize="27" fontWeight="900" textAnchor="middle" fontFamily={cairo}>قاعدة علوية</text>
        <line x1="600" y1="190" x2="765" y2="112" stroke={CH.yellow} strokeWidth="3" />
        <text x="795" y="96" fill={CH.yellow} fontSize="27" fontWeight="900" textAnchor="middle" fontFamily={cairo}>حرف (12)</text>
        <line x1="255" y1="120" x2="115" y2="85" stroke={CH.yellow} strokeWidth="3" />
        <text x="95" y="66" fill={CH.yellow} fontSize="27" fontWeight="900" textAnchor="middle" fontFamily={cairo}>رأس (8)</text>
        <line x1="305" y1="255" x2="120" y2="275" stroke={CH.mint} strokeWidth="3" />
        <text x="95" y="256" fill={CH.mint} fontSize="26" fontWeight="900" textAnchor="middle" fontFamily={cairo}>وجه جانبي</text>
        <line x1="500" y1="365" x2="500" y2="425" stroke={CH.mint} strokeWidth="3" />
        <text x="500" y="446" fill={CH.mint} fontSize="27" fontWeight="900" textAnchor="middle" fontFamily={cairo}>قاعدة سفلية</text>
      </svg>
      <ChalkLine delay={45} text="• الرؤوس: 8 نقاط (أ، ب، جـ، د، هـ، و، ح، خ)" color={CH.yellow} size={33} />
      <ChalkLine delay={145} text="• الأحرف: 12 ضلعاً تصل بين الرؤوس" color={CH.white} size={33} />
      <ChalkLine delay={250} text="• الأوجه: 6 مستطيلات (قاعدتان + 4 جانبية)" color={CH.mint} size={33} />
    </Chalkboard>
  );
};

/* 5/14: Cuboid worked example — LABELED CHALK DRAWING + LTR EQUATIONS */
const S4CuboidExample: React.FC = () => (
  <Chalkboard duration={540} slideNo="5/14" title="مثال: متوازي المستطيلات" sub="خطوة بخطوة على السبورة">
    <svg viewBox="0 0 820 290" style={{ width: "100%", height: 265, overflow: "visible", marginBottom: 18 }}>
      <polygon points="240,50 510,50 595,110 325,110" fill="rgba(126,232,183,0.16)" stroke={CH.mint} strokeWidth="4" />
      <polygon points="325,110 595,110 595,240 325,240" fill="rgba(243,241,231,0.08)" stroke={CH.white} strokeWidth="4" />
      <polygon points="240,50 325,110 325,240 240,180" fill="rgba(247,215,116,0.14)" stroke={CH.yellow} strokeWidth="4" />
      <text x="460" y="278" fill={CH.white} fontSize="28" fontWeight="900" textAnchor="middle" fontFamily={cairo}>الطول = 5 سم</text>
      <text x="195" y="230" fill={CH.yellow} fontSize="27" fontWeight="900" textAnchor="middle" fontFamily={cairo}>العرض = 3 سم</text>
      <line x1="628" y1="110" x2="628" y2="240" stroke={CH.coral} strokeWidth="4" />
      <text x="722" y="185" fill={CH.coral} fontSize="27" fontWeight="900" textAnchor="middle" fontFamily={cairo}>الارتفاع = 9 سم</text>
    </svg>
    <ChalkLine delay={40} label="1) محيط القاعدة:" text={<><Eq>2 × (5 + 3) = 16</Eq> سم</>} color={CH.white} />
    <ChalkLine delay={135} label="2) المساحة الجانبية (محيط × ارتفاع):" text={<><Eq>16 × 9 = 144</Eq> سم²</>} color={CH.mint} />
    <ChalkLine delay={235} label="3) مساحة القاعدة الواحدة:" text={<><Eq>5 × 3 = 15</Eq> سم²</>} color={CH.yellow} />
    <ChalkLine delay={325} label="4) الكلية (الجانبية + قاعدتان):" text={<><Eq>144 + (2 × 15) = 174</Eq> سم²</>} color={CH.coral} size={37} />
  </Chalkboard>
);

/* 6/14: Cube intro (72-86s, 420f) */
const S5CubeIntro: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Chalkboard duration={420} slideNo="6/14" title="المكعب: حالة خاصة" sub="تساوي الأبعاد">
      <svg viewBox="0 0 420 260" style={{ width: 390, height: 240, margin: "0 auto 30px" }}>
        <polygon points="120,60 250,60 300,100 170,100" fill="rgba(247,215,116,0.18)" stroke={CH.yellow} strokeWidth="4" strokeDasharray="900" strokeDashoffset={drawOffset(f, 10, 50, 900)} />
        <polygon points="170,100 300,100 300,230 170,230" fill="rgba(243,241,231,0.1)" stroke={CH.white} strokeWidth="4" strokeDasharray="900" strokeDashoffset={drawOffset(f, 20, 50, 900)} />
        <polygon points="120,60 170,100 170,230 120,190" fill="rgba(126,232,183,0.14)" stroke={CH.mint} strokeWidth="4" strokeDasharray="900" strokeDashoffset={drawOffset(f, 30, 50, 900)} />
        <text x="235" y="254" fill={CH.yellow} fontSize="24" fontWeight="900" textAnchor="middle" fontFamily={cairo}>ل = ض = ع</text>
      </svg>
      <ChalkLine delay={35} label="متى يصبح متوازي المستطيلات مكعباً؟" text="عندما تتساوى أبعاده الثلاثة: الطول = العرض = الارتفاع." color={CH.yellow} size={37} />
      <ChalkLine delay={120} text="فتصبح أوجهه الستة مربعات متطابقة تماماً." color={CH.mint} size={35} />
    </Chalkboard>
  );
};

/* 7/14: Cube formulas (86-102s, 480f) */
const S6CubeFormulas: React.FC = () => (
  <Chalkboard duration={480} slideNo="7/14" title="قوانين المكعب" sub="افهم قبل أن تحفظ">
    <ChalkLine delay={25} label="مساحة الوجه المربع الواحد:" text="طول الضلع × طول الضلع" color={CH.white} size={40} />
    <ChalkLine delay={120} label="له 4 أوجه جانبية فقط:" text="المساحة الجانبية = 4 × مساحة الوجه الواحد" color={CH.yellow} size={38} />
    <ChalkLine delay={220} label="نضيف القاعدتين (4 + 2 = 6):" text="المساحة الكلية = 6 × مساحة الوجه الواحد" color={CH.mint} size={38} />
  </Chalkboard>
);

/* 8/14: Cube example 1 (102-120s, 540f) */
const S7CubeEx1: React.FC = () => (
  <Chalkboard duration={540} slideNo="8/14" title="مثال 1: المكعب" sub="طول الضلع = 5 سم">
    <ChalkLine delay={15} text="مكعب طول ضلعه 5 سم — جد جانبيته وكليته:" color={CH.yellow} size={38} />
    <ChalkLine delay={70} label="1) مساحة الوجه الواحد:" text={<><Eq>5 × 5 = 25</Eq> سم²</>} color={CH.white} size={40} />
    <ChalkLine delay={165} label="2) المساحة الجانبية (4 أوجه):" text={<><Eq>4 × 25 = 100</Eq> سم²</>} color={CH.mint} size={40} />
    <ChalkLine delay={265} label="3) المساحة الكلية (6 أوجه):" text={<><Eq>6 × 25 = 150</Eq> سم²</>} color={CH.coral} size={40} />
  </Chalkboard>
);

/* 9/14: Cube example 2 reverse (120-138s, 540f) */
const S8CubeEx2: React.FC = () => (
  <Chalkboard duration={540} slideNo="9/14" title="مثال 2 (عكسي): المكعب" sub="الجانبية = 196 سم²">
    <ChalkLine delay={15} text="مكعب مساحته الجانبية 196 سم² — جد ضلعه وكليته:" color={CH.yellow} size={36} />
    <ChalkLine delay={70} label="1) نقسم على 4 لمساحة الوجه الواحد:" text={<><Eq>196 ÷ 4 = 49</Eq> سم²</>} color={CH.white} size={40} />
    <ChalkLine delay={170} label="2) جذر 49:" text={<>طول الضلع = <Eq>7</Eq> سم</>} color={CH.mint} size={40} />
    <ChalkLine delay={270} label="3) المساحة الكلية (6 أوجه):" text={<><Eq>6 × 49 = 294</Eq> سم²</>} color={CH.coral} size={40} />
  </Chalkboard>
);

/* 10/14: Cylinder unfolding (138-154s, 480f) */
const S9CylinderConcept: React.FC = () => {
  const f = useCurrentFrame();
  const open = interpolate(f, [70, 220], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Chalkboard duration={480} slideNo="10/14" title="فكرة الأسطوانة" sub="فرد السطح الجانبي">
      <svg viewBox="0 0 640 230" style={{ width: "100%", height: 230, marginBottom: 28 }}>
        <ellipse cx="135" cy="52" rx="68" ry="20" fill="rgba(126,232,183,0.2)" stroke={CH.mint} strokeWidth="4" />
        <path d="M 67 52 L 67 168 A 68 20 0 0 0 203 168 L 203 52" fill="rgba(126,232,183,0.1)" stroke={CH.mint} strokeWidth="4" />
        <text x="260" y="118" fill={CH.yellow} fontSize="42" fontWeight="900" opacity={open}>←</text>
        <rect x="315" y="52" width={250 * open} height="116" fill="rgba(247,215,116,0.16)" stroke={CH.yellow} strokeWidth="4" opacity={open} />
        <text x="440" y="118" fill={CH.white} fontSize="28" fontWeight="900" textAnchor="middle" fontFamily={cairo} opacity={open}>مستطيل!</text>
        <text x="440" y="205" fill={CH.yellow} fontSize="24" fontWeight="800" textAnchor="middle" fontFamily={cairo} opacity={open}>الطول = محيط الدائرة</text>
      </svg>
      <ChalkLine delay={55} label="المساحة الجانبية:" text="محيط القاعدة × الارتفاع = 2 π نق ع" color={CH.yellow} size={36} />
      <ChalkLine delay={160} label="المساحة الكلية:" text="الجانبية + مساحة القاعدتين (2 π نق²)" color={CH.mint} size={36} />
    </Chalkboard>
  );
};

/* 11/14: Cylinder example (154-172s, 540f) */
const S10CylinderEx: React.FC = () => (
  <Chalkboard duration={540} slideNo="11/14" title="مثال: الأسطوانة" sub="نق = 7 • ع = 10">
    <ChalkLine delay={15} text={<>نختار <Eq>π = 22/7</Eq> لتسهيل الاختصار مع 7:</>} color={CH.yellow} size={36} />
    <ChalkLine delay={75} label="1) الجانبية:" text={<><Eq>2 × (22/7) × 7 × 10 = 440</Eq> سم²</>} color={CH.white} size={36} />
    <ChalkLine delay={185} label="2) القاعدتان:" text={<><Eq>2 × (22/7) × 49 = 308</Eq> سم²</>} color={CH.mint} size={36} />
    <ChalkLine delay={295} label="3) الكلية:" text={<><Eq>440 + 308 = 748</Eq> سم²</>} color={CH.coral} size={40} />
  </Chalkboard>
);

/* 12/14: Cone & Pyramid (172-186s, 420f) */
const S11ConePyr: React.FC = () => (
  <Chalkboard duration={420} slideNo="12/14" title="المخروط والهرم الرباعي" sub="ذوات القمة">
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, marginBottom: 32 }}>
      <svg viewBox="0 0 220 190" style={{ width: "100%", height: 185 }}>
        <polygon points="110,18 35,148 185,148" fill="rgba(243,241,231,0.1)" stroke={CH.white} strokeWidth="4" />
        <ellipse cx="110" cy="148" rx="75" ry="18" fill="rgba(126,232,183,0.2)" stroke={CH.mint} strokeWidth="4" />
        <text x="110" y="185" fill={CH.mint} fontSize="25" fontWeight="900" textAnchor="middle" fontFamily={cairo}>المخروط</text>
      </svg>
      <svg viewBox="0 0 220 190" style={{ width: "100%", height: 185 }}>
        <polygon points="110,18 28,138 130,158 192,124" fill="rgba(247,215,116,0.14)" stroke={CH.yellow} strokeWidth="4" />
        <line x1="110" y1="18" x2="130" y2="158" stroke={CH.yellow} strokeWidth="3.5" />
        <text x="110" y="185" fill={CH.yellow} fontSize="25" fontWeight="900" textAnchor="middle" fontFamily={cairo}>الهرم الرباعي</text>
      </svg>
    </div>
    <ChalkLine delay={35} label="المخروط:" text="الكلية = الجانبية + مساحة القاعدة الدائرية." color={CH.mint} size={34} />
    <ChalkLine delay={130} label="الهرم الرباعي (4 مثلثات متطابقة):" text="الجانبية = 2 × طول الضلع × الارتفاع الجانبي" color={CH.yellow} size={34} />
  </Chalkboard>
);

/* 13/14: Golden Rule Map (186-200s, 420f) */
const S12Map: React.FC = () => (
  <Chalkboard duration={420} slideNo="13/14" title="القاعدة الذهبية" sub="ملخص الفهم">
    <ChalkLine delay={20} label="المكعب:" text="6 مربعات متطابقة ← اضرب الوجه في 4 أو 6" color={CH.yellow} size={36} />
    <ChalkLine delay={95} label="متوازي المستطيلات والأسطوانة:" text="الجانبية = محيط القاعدة × الارتفاع" color={CH.mint} size={36} />
    <ChalkLine delay={170} label="الهرم الرباعي:" text="4 مثلثات ← 2 × الضلع × الارتفاع الجانبي" color={CH.coral} size={36} />
  </Chalkboard>
);

/* 14/14: Closing Quiz (200-210s, 300f) */
const S13Quiz: React.FC = () => {
  const f = useCurrentFrame();
  const show = f > 155;
  return (
    <Chalkboard duration={300} slideNo="14/14" title="اختبر نفسك" sub="نهاية الحصة">
      {[
        { q: "1. كم وجهاً للمكعب؟", a: "6 أوجه مربعة متطابقة" },
        { q: "2. مكعب جانبيته 196 سم² — ما ضلعه؟", a: "7 سم (196 ÷ 4 = 49)" },
        { q: "3. ماذا ينتج عند فرد جانبية الأسطوانة؟", a: "مستطيل" },
      ].map((it, i) => (
        <div key={it.q} style={{ paddingBottom: 24, marginBottom: 24, borderBottom: `1px dashed ${CH.line}` }}>
          <div style={{ fontSize: 35, fontWeight: 800, color: CH.white }}>{it.q}</div>
          <div style={{ fontSize: 32, fontWeight: 900, color: CH.yellow, marginTop: 8, opacity: show ? 1 : 0 }}>
            ✓ {it.a}
          </div>
        </div>
      ))}
    </Chalkboard>
  );
};

export const MathUnit7: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: CH.boardDark }}>
    <Audio src={staticFile("math-unit7/soundtrack.mp3")} volume={1} />
    <Sequence from={0} durationInFrames={300}><S0Open /></Sequence>
    <Sequence from={300} durationInFrames={420}><S1FlatVsSolid /></Sequence>
    <Sequence from={720} durationInFrames={420}><S2Examples /></Sequence>
    <Sequence from={1140} durationInFrames={480}><S3CuboidParts /></Sequence>
    <Sequence from={1620} durationInFrames={540}><S4CuboidExample /></Sequence>
    <Sequence from={2160} durationInFrames={420}><S5CubeIntro /></Sequence>
    <Sequence from={2580} durationInFrames={480}><S6CubeFormulas /></Sequence>
    <Sequence from={3060} durationInFrames={540}><S7CubeEx1 /></Sequence>
    <Sequence from={3600} durationInFrames={540}><S8CubeEx2 /></Sequence>
    <Sequence from={4140} durationInFrames={480}><S9CylinderConcept /></Sequence>
    <Sequence from={4620} durationInFrames={540}><S10CylinderEx /></Sequence>
    <Sequence from={5160} durationInFrames={420}><S11ConePyr /></Sequence>
    <Sequence from={5580} durationInFrames={420}><S12Map /></Sequence>
    <Sequence from={6000} durationInFrames={300}><S13Quiz /></Sequence>
  </AbsoluteFill>
);
