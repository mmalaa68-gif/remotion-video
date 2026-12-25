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
  panel: "rgba(15, 29, 44, 0.82)",
  cyan: "#38bdf8",
  mint: "#34d399",
  amber: "#f59e0b",
  rose: "#fb7185",
  text: "#f1f5f9",
  muted: "#94a3b8",
  grid: "rgba(56, 189, 248, 0.065)",
  border: "rgba(56, 189, 248, 0.28)",
};

const Stage: React.FC<{
  duration: number;
  slideNo: string;
  tag: string;
  sub: string;
  accent?: string;
  children: React.ReactNode;
}> = ({ duration, slideNo, tag, sub, accent = C.cyan, children }) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
  const exit = interpolate(frame, [duration - 18, duration], [1, 0], { extrapolateLeft: "clamp" });
  const progress = interpolate(frame, [0, duration], [0, 100], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        backgroundImage: `linear-gradient(${C.grid} 1px, transparent 1px), linear-gradient(90deg, ${C.grid} 1px, transparent 1px)`,
        backgroundSize: "56px 56px",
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
          inset: -120,
          background: `radial-gradient(circle at 20% 18%, ${accent}24 0%, transparent 48%), radial-gradient(circle at 82% 84%, rgba(245,158,11,0.1) 0%, transparent 45%)`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 56,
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
        <div style={{ fontSize: 27, fontWeight: 800, color: accent }}>
          {slideNo} • {tag}
        </div>
        <div style={{ fontSize: 23, fontWeight: 700, color: C.muted }}>{sub}</div>
      </div>

      <AbsoluteFill
        style={{
          padding: "145px 68px 128px",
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
          bottom: 54,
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

const Prism3D: React.FC<{
  w: number;
  h: number;
  d: number;
  color: string;
  frame: number;
  speed?: number;
}> = ({ w, h, d, color, frame, speed = 0.55 }) => {
  const rx = -22 + Math.sin(frame * 0.015) * 6;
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
        boxShadow: `inset 0 0 26px ${color}33`,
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
        {face(`translateZ(${d / 2}px)`, w, h, 0.24)}
        {face(`rotateY(180deg) translateZ(${d / 2}px)`, w, h, 0.14)}
        {face(`rotateY(90deg) translateZ(${w / 2}px)`, d, h, 0.30)}
        {face(`rotateY(-90deg) translateZ(${w / 2}px)`, d, h, 0.18)}
        {face(`rotateX(90deg) translateZ(${h / 2}px)`, w, d, 0.36)}
        {face(`rotateX(-90deg) translateZ(${h / 2}px)`, w, d, 0.12)}
      </div>
    </div>
  );
};

const rise = (frame: number, fps: number, delay = 0) => {
  const p = spring({ frame: frame - delay, fps, config: { damping: 20, stiffness: 105 } });
  return {
    opacity: interpolate(p, [0, 1], [0, 1], { extrapolateRight: "clamp" }),
    transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)`,
  };
};

const Step: React.FC<{ delay: number; label: string; eq: string; color?: string }> = ({
  delay,
  label,
  eq,
  color = C.cyan,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        ...rise(frame, fps, delay),
        background: C.panel,
        borderRight: `6px solid ${color}`,
        borderRadius: 16,
        padding: "20px 26px",
        marginBottom: 20,
      }}
    >
      <div style={{ fontSize: 27, fontWeight: 700, color: C.muted, marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 36, fontWeight: 900, color }}>{eq}</div>
    </div>
  );
};

/* 0: Opening (0-10s, 300f) */
const S0Open: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Stage duration={300} slideNo="1/14" tag="الرياضيات • الثاني متوسط" sub="الوحدة السابعة" accent={C.cyan}>
      <div style={{ textAlign: "center" }}>
        <div style={{ marginBottom: 56, height: 220, display: "flex", alignItems: "center" }}>
          <Prism3D w={170} h={170} d={170} color={C.cyan} frame={f} speed={0.75} />
        </div>
        <div style={{ ...rise(f, fps, 14), fontSize: 30, fontWeight: 800, color: C.amber, marginBottom: 18 }}>
          شرح مبسّط وعميق خطوة بخطوة
        </div>
        <div style={{ ...rise(f, fps, 30), fontSize: 78, fontWeight: 900, lineHeight: 1.28 }}>
          الأشكال ثلاثية الأبعاد
        </div>
        <div style={{ ...rise(f, fps, 48), fontSize: 44, fontWeight: 700, color: C.mint, marginTop: 14 }}>
          المجسمات وقوانين المساحة
        </div>
      </div>
    </Stage>
  );
};

/* 1: 2D vs 3D (10-24s, 420f) */
const S1FlatVsSolid: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Stage duration={420} slideNo="2/14" tag="أشكال مستوية أم مجسمات؟" sub="ص 144" accent={C.mint}>
      <div style={{ ...rise(f, fps, 0), fontSize: 52, fontWeight: 900, color: C.cyan, marginBottom: 32 }}>
        ما الفرق بين الشكل المستوي والمجسم؟
      </div>
      <div style={{ ...rise(f, fps, 24), background: C.panel, borderRight: `6px solid ${C.muted}`, borderRadius: 18, padding: "26px 30px", marginBottom: 28 }}>
        <div style={{ fontSize: 34, fontWeight: 900, color: C.text, marginBottom: 8 }}>الأشكال المستوية (بُعدان فقط)</div>
        <div style={{ fontSize: 31, color: C.muted, lineHeight: 1.55 }}>
          مثل المثلث والمربع والمستطيل والدائرة — تُرسم على سطح واحد مثل الورقة أو السبورة (طول وعرض فقط).
        </div>
      </div>
      <div style={{ ...rise(f, fps, 100), background: C.panel, borderRight: `6px solid ${C.amber}`, borderRadius: 18, padding: "28px 30px" }}>
        <div style={{ fontSize: 36, fontWeight: 900, color: C.amber, marginBottom: 10 }}>المجسمات (ثلاثة أبعاد)</div>
        <div style={{ fontSize: 33, color: C.text, lineHeight: 1.55 }}>
          كل ما يشغل حيزاً من الفراغ، وله <b>طول وعرض وعمق (أو ارتفاع)</b>.
        </div>
      </div>
    </Stage>
  );
};

/* 2: Examples around us (24-38s, 420f) */
const S2Examples: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const solids = ["المكعب", "متوازي المستطيلات", "الأسطوانة", "المنشور الثلاثي", "المخروط", "الهرم", "الكرة"];
  return (
    <Stage duration={420} slideNo="3/14" tag="المجسمات من حولنا" sub="ص 144" accent={C.cyan}>
      <div style={{ ...rise(f, fps, 0), fontSize: 50, fontWeight: 900, color: C.amber, marginBottom: 20 }}>
        في حياتنا اليومية:
      </div>
      <div style={{ ...rise(f, fps, 24), fontSize: 34, color: C.text, lineHeight: 1.6, marginBottom: 40 }}>
        علبة الكبريت • حافظة المياه • الكرة • مكعب الألعاب • قطعة الحجر.
      </div>
      <div style={{ ...rise(f, fps, 68), fontSize: 38, fontWeight: 900, color: C.mint, marginBottom: 22 }}>
        المجسمات الهندسية في الكتاب:
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        {solids.map((s, i) => (
          <div
            key={s}
            style={{
              ...rise(f, fps, 85 + i * 16),
              background: C.panel,
              border: `1px solid ${C.border}`,
              borderRadius: 14,
              padding: "18px 20px",
              fontSize: 32,
              fontWeight: 800,
              textAlign: "center",
            }}
          >
            {s}
          </div>
        ))}
      </div>
    </Stage>
  );
};

/* 3: Cuboid anatomy (38-54s, 480f) */
const S3CuboidParts: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Stage duration={480} slideNo="4/14" tag="تشريح متوازي المستطيلات" sub="القاعدتان والأوجه" accent={C.cyan}>
      <div style={{ marginBottom: 44, height: 220, display: "flex", alignItems: "center" }}>
        <Prism3D w={270} h={150} d={125} color={C.cyan} frame={f} speed={0.55} />
      </div>
      <div style={{ ...rise(f, fps, 14), fontSize: 50, fontWeight: 900, color: C.cyan, marginBottom: 26 }}>
        مكونات متوازي المستطيلات:
      </div>
      <Step delay={40} label="نقاط التقاء الأحرف" eq="8 رؤوس" color={C.amber} />
      <Step delay={105} label="الأضلاع التي تربط الرؤوس" eq="12 حرفاً" color={C.cyan} />
      <Step delay={170} label="قاعدتان (علوية وسفلية) + 4 أوجه جانبية" eq="6 أوجه مستطيلة" color={C.mint} />
    </Stage>
  );
};

/* 4: Cuboid worked example step by step (54-72s, 540f) */
const S4CuboidExample: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Stage duration={540} slideNo="5/14" tag="مثال محلول: متوازي المستطيلات" sub="طول 5 • عرض 3 • ارتفاع 9" accent={C.mint}>
      <div style={{ ...rise(f, fps, 0), fontSize: 46, fontWeight: 900, color: C.amber, marginBottom: 28 }}>
        الطول = 5 سم • العرض = 3 سم • الارتفاع = 9 سم
      </div>
      <Step delay={45} label="الخطوة 1: نحسب محيط القاعدة المستطيلة" eq="2 × (5 + 3) = 16 سم" color={C.cyan} />
      <Step delay={135} label="الخطوة 2: المساحة الجانبية = محيط القاعدة × الارتفاع" eq="16 × 9 = 144 سم²" color={C.mint} />
      <Step delay={230} label="الخطوة 3: مساحة القاعدة الواحدة" eq="5 × 3 = 15 سم²" color={C.amber} />
      <Step delay={320} label="الخطوة 4: الكلية = الجانبية + مساحتا القاعدتين" eq="144 + (2 × 15) = 174 سم²" color={C.rose} />
    </Stage>
  );
};

/* 5: Cube is a special cuboid (72-86s, 420f) */
const S5CubeIntro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Stage duration={420} slideNo="6/14" tag="المكعب: حالة خاصة" sub="أبعاد متساوية" accent={C.amber}>
      <div style={{ marginBottom: 48, height: 220, display: "flex", alignItems: "center" }}>
        <Prism3D w={178} h={178} d={178} color={C.amber} frame={f} speed={0.65} />
      </div>
      <div style={{ ...rise(f, fps, 14), fontSize: 54, fontWeight: 900, color: C.amber, marginBottom: 26 }}>
        متى يصبح متوازي المستطيلات مكعباً؟
      </div>
      <div style={{ ...rise(f, fps, 58), background: C.panel, borderRight: `6px solid ${C.amber}`, borderRadius: 18, padding: "28px 32px", fontSize: 38, fontWeight: 800, lineHeight: 1.6 }}>
        عندما تتساوى أبعاده الثلاثة:<br />
        <span style={{ color: C.cyan }}>الطول = العرض = الارتفاع</span>
      </div>
      <div style={{ ...rise(f, fps, 130), fontSize: 33, color: C.mint, marginTop: 28, fontWeight: 700 }}>
        لذلك تصبح جميع أوجهه الستة مربعات متطابقة تماماً!
      </div>
    </Stage>
  );
};

/* 6: Cube formulas derived (86-102s, 480f) */
const S6CubeFormulas: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Stage duration={480} slideNo="7/14" tag="استنتاج قوانين المكعب" sub="لماذا نضرب في 4 و 6؟" accent={C.amber}>
      <div style={{ ...rise(f, fps, 0), fontSize: 52, fontWeight: 900, color: C.amber, marginBottom: 32 }}>
        لا تحفظ القانون — افهمه:
      </div>
      <Step delay={35} label="كل وجه عبارة عن مربع، مساحته:" eq="الضلع × الضلع" color={C.text} />
      <Step delay={120} label="المكعب له 4 أوجه جانبية فقط:" eq="الجانبية = 4 × مساحة الوجه" color={C.cyan} />
      <Step delay={210} label="وعندما نضيف القاعدتين (4 + 2 = 6 أوجه):" eq="الكلية = 6 × مساحة الوجه" color={C.mint} />
    </Stage>
  );
};

/* 7: Cube Example 1 (102-120s, 540f) */
const S7CubeEx1: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Stage duration={540} slideNo="8/14" tag="مثال 1 محلول: المكعب" sub="طول الضلع = 5 سم" accent={C.cyan}>
      <div style={{ ...rise(f, fps, 0), fontSize: 50, fontWeight: 900, color: C.cyan, marginBottom: 30 }}>
        مكعب طول ضلعه 5 سم:
      </div>
      <Step delay={50} label="الخطوة 1: مساحة الوجه المربع الواحد" eq="5 × 5 = 25 سم²" color={C.amber} />
      <Step delay={150} label="الخطوة 2: المساحة الجانبية (4 أوجه)" eq="4 × 25 = 100 سم²" color={C.cyan} />
      <Step delay={250} label="الخطوة 3: المساحة الكلية (6 أوجه)" eq="6 × 25 = 150 سم²" color={C.mint} />
    </Stage>
  );
};

/* 8: Cube Example 2 Reverse (120-138s, 540f) */
const S8CubeEx2: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Stage duration={540} slideNo="9/14" tag="مثال 2 عكسي: المكعب" sub="من المساحة إلى الضلع" accent={C.mint}>
      <div style={{ ...rise(f, fps, 0), fontSize: 48, fontWeight: 900, color: C.mint, marginBottom: 28 }}>
        مكعب مساحته الجانبية 196 سم²:
      </div>
      <Step delay={50} label="الخطوة 1: نقسم على 4 لمعرفة مساحة الوجه الواحد" eq="196 ÷ 4 = 49 سم²" color={C.cyan} />
      <Step delay={155} label="الخطوة 2: ما العدد الذي يضرب في نفسه ليعطي 49؟" eq="طول الضلع = 7 سم" color={C.amber} />
      <Step delay={260} label="الخطوة 3: نضرب مساحة الوجه في 6" eq="الكلية = 6 × 49 = 294 سم²" color={C.mint} />
    </Stage>
  );
};

/* 9: Cylinder concept (138-154s, 480f) */
const S9CylinderConcept: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const open = interpolate(f, [70, 210], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Stage duration={480} slideNo="10/14" tag="فكرة الأسطوانة" sub="فرد السطح الجانبي" accent={C.mint}>
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <svg viewBox="0 0 600 220" style={{ width: "100%", height: 220 }}>
          <ellipse cx="140" cy="48" rx="70" ry="20" fill="rgba(52,211,153,0.22)" stroke={C.mint} strokeWidth="4" />
          <path d="M 70 48 L 70 165 A 70 20 0 0 0 210 165 L 210 48" fill="rgba(52,211,153,0.14)" stroke={C.mint} strokeWidth="4" />
          <text x="275" y="114" fill={C.amber} fontSize="42" fontWeight="900" opacity={open}>←</text>
          <rect
            x="325"
            y="48"
            width={230 * open}
            height="118"
            rx="8"
            fill="rgba(56,189,248,0.18)"
            stroke={C.cyan}
            strokeWidth="4"
            opacity={open}
          />
          <text x="440" y="115" fill={C.text} fontSize="26" fontWeight="800" textAnchor="middle" fontFamily={cairo} opacity={open}>
            مستطيل!
          </text>
          <text x="440" y="198" fill={C.amber} fontSize="23" fontWeight="800" textAnchor="middle" fontFamily={cairo} opacity={open}>
            الطول = محيط الدائرة (2 π نق)
          </text>
        </svg>
      </div>
      <Step delay={55} label="عندما نفرد السطح الجانبي للأسطوانة ينتج مستطيل:" eq="الجانبية = 2 π نق ع" color={C.cyan} />
      <Step delay={150} label="المساحة الكلية = الجانبية + الدائرتين (القاعدتين):" eq="الكلية = 2 π نق ع + 2 π نق²" color={C.mint} />
    </Stage>
  );
};

/* 10: Cylinder worked example (154-172s, 540f) */
const S10CylinderEx: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Stage duration={540} slideNo="11/14" tag="مثال محلول: الأسطوانة" sub="نق = 7 سم • ع = 10 سم" accent={C.cyan}>
      <div style={{ ...rise(f, fps, 0), fontSize: 44, fontWeight: 900, color: C.amber, marginBottom: 26 }}>
        نستخدم ط (π) = 22/7 لأن 7 تختصر مع 7:
      </div>
      <Step delay={48} label="الخطوة 1: المساحة الجانبية (2 × π × نق × ع)" eq="2 × (22/7) × 7 × 10 = 440 سم²" color={C.cyan} />
      <Step delay={165} label="الخطوة 2: مساحة القاعدتين (2 × π × نق²)" eq="2 × (22/7) × 49 = 308 سم²" color={C.mint} />
      <Step delay={280} label="الخطوة 3: نجمع المساحتين" eq="الكلية = 440 + 308 = 748 سم²" color={C.amber} />
    </Stage>
  );
};

/* 11: Cone & Square Pyramid (172-186s, 420f) */
const S11ConePyr: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Stage duration={420} slideNo="12/14" tag="المخروط والهرم الرباعي" sub="المجسمات ذات القمة" accent={C.amber}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 34 }}>
        <svg viewBox="0 0 220 190" style={{ width: "100%", height: 185 }}>
          <polygon points="110,18 35,148 185,148" fill="rgba(56,189,248,0.18)" stroke={C.cyan} strokeWidth="4" />
          <ellipse cx="110" cy="148" rx="75" ry="18" fill="rgba(56,189,248,0.28)" stroke={C.cyan} strokeWidth="4" />
          <text x="110" y="185" fill={C.cyan} fontSize="24" fontWeight="900" textAnchor="middle" fontFamily={cairo}>المخروط</text>
        </svg>
        <svg viewBox="0 0 220 190" style={{ width: "100%", height: 185 }}>
          <polygon points="110,18 28,138 130,158 192,124" fill="rgba(245,158,11,0.16)" stroke={C.amber} strokeWidth="4" />
          <line x1="110" y1="18" x2="130" y2="158" stroke={C.amber} strokeWidth="3.5" />
          <text x="110" y="185" fill={C.amber} fontSize="24" fontWeight="900" textAnchor="middle" fontFamily={cairo}>الهرم الرباعي</text>
        </svg>
      </div>
      <Step delay={35} label="المخروط (له قاعدة دائرية واحدة):" eq="الكلية = الجانبية + مساحة القاعدة" color={C.cyan} />
      <Step delay={135} label="الهرم الرباعي (4 مثلثات متطابقة حول القاعدة):" eq="الجانبية = 2 × طول الضلع × الارتفاع الجانبي" color={C.amber} />
    </Stage>
  );
};

/* 12: Mental Comparison Map (186-200s, 420f) */
const S12Map: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Stage duration={420} slideNo="13/14" tag="كيف تتذكر كل قانون بسهولة؟" sub="ملخص الفهم" accent={C.mint}>
      <div style={{ ...rise(f, fps, 0), fontSize: 50, fontWeight: 900, color: C.mint, marginBottom: 28 }}>
        القاعدة الذهبية:
      </div>
      <Step delay={30} label="المكعب" eq="6 مربعات متطابقة ← اضرب الوجه في 4 أو 6" color={C.amber} />
      <Step delay={100} label="متوازي المستطيلات والأسطوانة" eq="الجانبية = محيط القاعدة × الارتفاع" color={C.cyan} />
      <Step delay={170} label="الهرم الرباعي" eq="4 مثلثات ← 2 × طول الضلع × الارتفاع الجانبي" color={C.rose} />
    </Stage>
  );
};

/* 13: Closing Quiz (200-210s, 300f) */
const S13Quiz: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const show = f > 155;
  return (
    <Stage duration={300} slideNo="14/14" tag="تأكيد الفهم" sub="نهاية الدرس" accent={C.amber}>
      <div style={{ ...rise(f, fps, 0), fontSize: 52, fontWeight: 900, color: C.amber, marginBottom: 30 }}>
        اختبر نفسك بهدوء:
      </div>
      {[
        { q: "1. كم وجهاً للمكعب؟", a: "6 أوجه مربعة متطابقة" },
        { q: "2. مكعب مساحته الجانبية 196 سم² — ما طول ضلعه؟", a: "7 سم (لأن 196 ÷ 4 = 49)" },
        { q: "3. ماذا ينتج عند فرد السطح الجانبي للأسطوانة؟", a: "مستطيل" },
      ].map((it, i) => (
        <div key={it.q} style={{ ...rise(f, fps, 16 + i * 24), paddingBottom: 24, marginBottom: 24, borderBottom: `1px solid ${C.border}` }}>
          <div style={{ fontSize: 34, fontWeight: 800 }}>{it.q}</div>
          <div style={{ fontSize: 31, fontWeight: 900, color: C.mint, marginTop: 8, opacity: show ? 1 : 0 }}>
            ✓ {it.a}
          </div>
        </div>
      ))}
    </Stage>
  );
};

export const MathUnit7: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Audio src={staticFile("math-unit7/soundtrack.mp3")} volume={0.95} />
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
