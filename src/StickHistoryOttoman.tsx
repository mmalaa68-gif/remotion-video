import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const EASE_SNAP = Easing.bezier(0.2, 1, 0.3, 1);
const FONT_HEAD = "'Alexandria', 'Noto Sans Arabic', system-ui, sans-serif";
const FONT_BODY = "'IBM Plex Sans Arabic', 'Noto Sans Arabic', system-ui, sans-serif";

const C = {
  slate: '#2b4157',
  slateDeep: '#1d2d3d',
  ink: '#0d141c',
  white: '#f8fafc',
  turq: '#34d4d0',
  gold: '#f1c254',
  crimson: '#d9534f',
  emerald: '#2da882',
  cream: '#f3e7ce',
};

const CUT = 120; // 4 ثوانٍ لكل لقطة @ 30fps
export const STICK_HISTORY_DURATION = CUT * 6; // 24 ثانية = 720 فريم

const GoogleFonts: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@700;800;900&family=IBM+Plex+Sans+Arabic:wght@600;700&display=swap');
  `}</style>
);

// شخصية هندسية بسيطة بأسلوب History Matters
const StickFigure: React.FC<{
  x: number;
  y: number;
  coat: string;
  hat?: string;
  hatColor?: string;
  eyeShift?: number;
  scale?: number;
}> = ({ x, y, coat, hat = 'fez', hatColor = C.crimson, eyeShift = 0, scale = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* الجسم */}
    <rect x={-46} y={70} width={92} height={150} rx={22} fill={coat} stroke={C.ink} strokeWidth={8} />
    {/* الرأس المستطيل المميز للأسلوب */}
    <rect x={-44} y={-28} width={88} height={96} rx={18} fill={C.cream} stroke={C.ink} strokeWidth={8} />
    {/* العينان */}
    <circle cx={-16 + eyeShift} cy={14} r={7} fill={C.ink} />
    <circle cx={16 + eyeShift} cy={14} r={7} fill={C.ink} />
    {/* الفم البسيط */}
    <line x1={-12} y1={42} x2={12} y2={42} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
    {/* الطربوش / القبعة */}
    {hat === 'fez' && (
      <path d="M-32 -28 L-24 -72 L24 -72 L32 -28 Z" fill={hatColor} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    )}
    {hat === 'cap' && (
      <path d="M-46 -26 Q0 -76 46 -26 Z" fill={hatColor} stroke={C.ink} strokeWidth={8} />
    )}
  </g>
);

// عنوان علوي أبيض محدّد بحبر داكن (توقيع القالب)
const QuestionTitle: React.FC<{ text: string; sub?: string; color?: string }> = ({
  text,
  sub,
  color = C.white,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 200, mass: 0.65 } });

  return (
    <div
      style={{
        position: 'absolute',
        top: 150,
        left: 60,
        right: 60,
        textAlign: 'center',
        direction: 'rtl',
        transform: `scale(${interpolate(pop, [0, 1], [1.14, 1])})`,
      }}
    >
      <div
        style={{
          fontFamily: FONT_HEAD,
          fontSize: 64,
          fontWeight: 900,
          color,
          lineHeight: 1.32,
          textShadow: `0 6px 0 ${C.ink}, 0 -3px 0 ${C.ink}, 4px 0 0 ${C.ink}, -4px 0 0 ${C.ink}`,
        }}
      >
        {text}
      </div>
      {sub && (
        <div
          style={{
            marginTop: 22,
            display: 'inline-block',
            fontFamily: FONT_BODY,
            fontSize: 36,
            fontWeight: 700,
            color: C.ink,
            backgroundColor: C.gold,
            border: `5px solid ${C.ink}`,
            borderRadius: 18,
            padding: '10px 28px',
          }}
        >
          {sub}
        </div>
      )}
    </div>
  );
};

// ============ CUT 1 (0–4s): HOOK ============
const Cut1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const crack = interpolate(frame, [45, 78], [0, 1], { easing: EASE_SNAP, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: C.slate }}>
      <QuestionTitle text="كيف سقطت خلافة عمرها 625 عاماً…" sub="في 4 سنوات فقط؟" color={C.turq} />
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        {/* عمود زمني يتشقق */}
        <rect x={160} y={980} width={760} height={240} rx={28} fill={C.crimson} stroke={C.ink} strokeWidth={10} />
        <text x={540} y={1085} textAnchor="middle" fill={C.white} fontSize={86} fontWeight={900} fontFamily={FONT_HEAD}>
          1299 → 1924
        </text>
        <text x={540} y={1165} textAnchor="middle" fill={C.gold} fontSize={44} fontWeight={800} fontFamily={FONT_BODY}>
          625 عاماً
        </text>
        {/* خط شرخ حاد */}
        <path
          d="M540 940 L515 1040 L565 1090 L520 1165 L548 1260"
          fill="none"
          stroke={C.ink}
          strokeWidth={14}
          strokeLinecap="round"
          strokeDasharray={400}
          strokeDashoffset={400 * (1 - crack)}
        />
        <StickFigure x={540} y={1450} coat={C.emerald} eyeShift={frame > 48 ? 6 : 0} scale={1.15} />
      </svg>
    </AbsoluteFill>
  );
};

// ============ CUT 2 (4–8s): WWI & Central Powers ============
const Cut2WWI: React.FC = () => {
  const frame = useCurrentFrame();
  const flash = frame > 40 && frame < 52 ? 0.25 : 0;
  const slide = interpolate(frame, [0, 26], [-180, 0], { easing: EASE_SNAP, extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: C.slateDeep }}>
      <AbsoluteFill style={{ backgroundColor: C.turq, opacity: flash }} />
      <QuestionTitle text="السبب الأول: الحرب العالمية الأولى" sub="الوقوف بجانب دول الوسط" />
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        {/* مثلث التحالف */}
        <line x1={260} y1={1040} x2={820} y2={1040} stroke={C.turq} strokeWidth={10} />
        <line x1={260} y1={1040} x2={540} y2={1390} stroke={C.turq} strokeWidth={10} />
        <line x1={820} y1={1040} x2={540} y2={1390} stroke={C.turq} strokeWidth={10} />

        {/* العقد الثلاث */}
        <g transform={`translate(${slide}, 0)`}>
          <rect x={120} y={960} width={280} height={120} rx={22} fill={C.white} stroke={C.ink} strokeWidth={8} />
          <text x={260} y={1035} textAnchor="middle" fill={C.ink} fontSize={44} fontWeight={800} fontFamily={FONT_HEAD}>ألمانيا</text>
        </g>
        <g transform={`translate(${-slide}, 0)`}>
          <rect x={680} y={960} width={280} height={120} rx={22} fill={C.white} stroke={C.ink} strokeWidth={8} />
          <text x={820} y={1035} textAnchor="middle" fill={C.ink} fontSize={44} fontWeight={800} fontFamily={FONT_HEAD}>النمسا</text>
        </g>
        <rect x={350} y={1330} width={380} height={130} rx={22} fill={C.crimson} stroke={C.ink} strokeWidth={8} />
        <text x={540} y={1410} textAnchor="middle" fill={C.white} fontSize={44} fontWeight={800} fontFamily={FONT_HEAD}>الدولة العثمانية</text>

        {/* صاعقة تركوازية */}
        <path
          d="M575 740 L490 910 L560 910 L470 1120"
          fill="none"
          stroke={C.turq}
          strokeWidth={18}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    </AbsoluteFill>
  );
};

// ============ CUT 3 (8–12s): Treaty of Sèvres ============
const Cut3Sevres: React.FC = () => {
  const frame = useCurrentFrame();
  const split = interpolate(frame, [20, 62], [0, 72], { easing: EASE_SNAP, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: C.slate }}>
      <QuestionTitle text="أغسطس 1920م: معاهدة سيفرز" sub="تمزيق الدولة ونزع سلاح المضائق" />
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        {/* ألواح تنقسم وتبتعد */}
        <rect x={160 - split} y={940} width={370} height={320} rx={24} fill={C.crimson} stroke={C.ink} strokeWidth={9} />
        <rect x={550 + split} y={940} width={370} height={320} rx={24} fill={C.gold} stroke={C.ink} strokeWidth={9} />
        <rect x={160 - split * 0.6} y={1290 + split * 0.4} width={370} height={240} rx={24} fill={C.turq} stroke={C.ink} strokeWidth={9} />
        <rect x={550 + split * 0.6} y={1290 + split * 0.4} width={370} height={240} rx={24} fill={C.emerald} stroke={C.ink} strokeWidth={9} />

        <text x={345 - split} y={1115} textAnchor="middle" fill={C.white} fontSize={46} fontWeight={900} fontFamily={FONT_HEAD}>مناطق نفوذ</text>
        <text x={735 + split} y={1115} textAnchor="middle" fill={C.ink} fontSize={46} fontWeight={900} fontFamily={FONT_HEAD}>أدرنة وأزمير</text>
        <text x={345 - split * 0.6} y={1425 + split * 0.4} textAnchor="middle" fill={C.ink} fontSize={42} fontWeight={900} fontFamily={FONT_HEAD}>المضائق</text>
        <text x={735 + split * 0.6} y={1425 + split * 0.4} textAnchor="middle" fill={C.white} fontSize={42} fontWeight={900} fontFamily={FONT_HEAD}>البلاد العربية</text>
      </svg>
    </AbsoluteFill>
  );
};

// ============ CUT 4 (12–16s): Rise of Ataturk ============
const Cut4Ataturk: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 32], [-220, 0], { easing: EASE_SNAP, extrapolateRight: 'clamp' });
  const wave = Math.sin(frame * 0.25) * 14;

  return (
    <AbsoluteFill style={{ backgroundColor: C.slateDeep }}>
      <QuestionTitle text="صعود مصطفى كمال أتاتورك" sub="بعد حروبه ضد اليونان" color={C.gold} />
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        {/* علم متموج بسيط */}
        <line x1={300 + enter} y1={940} x2={300 + enter} y2={1560} stroke={C.white} strokeWidth={12} strokeLinecap="round" />
        <path
          d={`M${300 + enter} 960 Q${440 + enter} ${940 + wave} ${580 + enter} 960 L${580 + enter} 1120 Q${440 + enter} ${1100 + wave} ${300 + enter} 1120 Z`}
          fill={C.crimson}
          stroke={C.ink}
          strokeWidth={8}
        />
        <circle cx={420 + enter} cy={1040 + wave * 0.35} r={34} fill={C.white} />
        <circle cx={434 + enter} cy={1040 + wave * 0.35} r={27} fill={C.crimson} />

        {/* الشخصية */}
        <g transform={`translate(${enter}, 0)`}>
          <StickFigure x={640} y={1320} coat="#374151" hat="cap" hatColor="#1f2937" eyeShift={-5} scale={1.25} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ============ CUT 5 (16–20s): Treaty of Lausanne 1923 ============
const Cut5Lausanne: React.FC = () => {
  const frame = useCurrentFrame();
  const stamp = spring({ frame: Math.max(0, frame - 26), fps: 30, config: { damping: 12, stiffness: 220, mass: 0.6 } });

  return (
    <AbsoluteFill style={{ backgroundColor: C.slate }}>
      <QuestionTitle text="1923م: معاهدة لوزان" sub="بديلة لسيفرز وتنازل عن البلاد العربية" />
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        {/* دبلوماسيان على طاولة المفاوضات */}
        <StickFigure x={290} y={1180} coat="#1f3b4d" hat="cap" hatColor={C.ink} eyeShift={6} />
        <StickFigure x={790} y={1180} coat={C.emerald} hat="fez" hatColor={C.crimson} eyeShift={-6} />
        {/* الطاولة */}
        <rect x={160} y={1360} width={760} height={54} rx={16} fill={C.gold} stroke={C.ink} strokeWidth={9} />
        {/* وثيقة المعاهدة */}
        <rect x={420} y={1290} width={240} height={100} rx={12} fill={C.white} stroke={C.ink} strokeWidth={7} />
        {/* ختم لوزان */}
        <g transform={`translate(540, 1020) scale(${stamp})`}>
          <circle cx={0} cy={0} r={112} fill={C.emerald} stroke={C.ink} strokeWidth={10} />
          <text x={0} y={-8} textAnchor="middle" fill={C.white} fontSize={44} fontWeight={900} fontFamily={FONT_HEAD}>لوزان</text>
          <text x={0} y={48} textAnchor="middle" fill={C.gold} fontSize={38} fontWeight={800} fontFamily={FONT_HEAD}>1923م</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ============ CUT 6 (20–24s): End of Caliphate 1924 ============
const Cut6End: React.FC = () => {
  const frame = useCurrentFrame();
  const barW = interpolate(frame, [0, 35], [0, 740], { easing: EASE_SNAP, extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: C.ink, justifyContent: 'center', alignItems: 'center', direction: 'rtl', paddingInline: 72, textAlign: 'center' }}>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 120, fontWeight: 900, color: C.turq, lineHeight: 1.1 }}>
        3 مارس 1924م
      </div>
      <div style={{ width: barW, height: 10, backgroundColor: C.gold, borderRadius: 999, margin: '34px 0' }} />
      <div style={{ fontFamily: FONT_HEAD, fontSize: 64, fontWeight: 900, color: C.white, lineHeight: 1.38 }}>
        إلغاء الخلافة الإسلامية رسمياً
      </div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 38, fontWeight: 700, color: C.gold, marginTop: 22 }}>
        ثم قانون الدولة اللا دينية (1928م)
      </div>
      <div
        style={{
          marginTop: 68,
          fontFamily: FONT_HEAD,
          fontSize: 30,
          fontWeight: 700,
          color: C.white,
          border: `3px solid ${C.turq}`,
          borderRadius: 999,
          padding: '16px 36px',
          direction: 'ltr',
        }}
      >
        mmalaa68-gif.github.io/ottoman-review
      </div>
    </AbsoluteFill>
  );
};

export const StickHistoryOttoman: React.FC = () => (
  <AbsoluteFill>
    <GoogleFonts />
    <Sequence from={0} durationInFrames={CUT}><Cut1Hook /></Sequence>
    <Sequence from={CUT} durationInFrames={CUT}><Cut2WWI /></Sequence>
    <Sequence from={CUT * 2} durationInFrames={CUT}><Cut3Sevres /></Sequence>
    <Sequence from={CUT * 3} durationInFrames={CUT}><Cut4Ataturk /></Sequence>
    <Sequence from={CUT * 4} durationInFrames={CUT}><Cut5Lausanne /></Sequence>
    <Sequence from={CUT * 5} durationInFrames={CUT}><Cut6End /></Sequence>
  </AbsoluteFill>
);
