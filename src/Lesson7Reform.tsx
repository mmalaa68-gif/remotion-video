import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { HAS_L7_VO } from './lesson7-config';

const EASE_KEYNOTE = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_OUT = Easing.bezier(0.7, 0, 0.3, 1);

const FONT_HEAD = "'Alexandria', 'Noto Sans Arabic', system-ui, sans-serif";
const FONT_BODY = "'IBM Plex Sans Arabic', 'Noto Sans Arabic', system-ui, sans-serif";

interface Chapter {
  num: string;
  idx: number;
  tag: string;
  title: string;
  heroStat: string;
  lines: string[];
  bg: string;
  accent: string;
  from: number;
  duration: number;
}

const INTRO_F = 150;
const CHAPTERS: Chapter[] = [
  {
    num: '01',
    idx: 0,
    tag: 'الدعوة الإصلاحية السلفية',
    title: 'الحركة الوهابية',
    heroStat: '1179هـ ← 1906م',
    lines: [
      'الشيخ محمد بن عبد الوهاب في عهد عبد العزيز بن محمد بن سعود',
      'حملة إبراهيم باشا العثمانية وهدم الدرعية',
      'استعاد الأمير عبد العزيز آل سعود نجد ثم مكة والمدينة',
    ],
    bg: '#082921',
    accent: '#4ade80',
    from: 150,
    duration: 588,
  },
  {
    num: '02',
    idx: 1,
    tag: 'ليبيا وشمال أفريقيا',
    title: 'الحركة السنوسية',
    heroStat: '1787م ← 1912م',
    lines: [
      'محمد بن علي السنوسي · مراكز الجغبوب والكفرة',
      'نهج سلمي وتسامح دون مهاجمة الخلافة العثمانية',
      'جهاد باسل ضد الاحتلال الإيطالي لليبيا عام 1912م',
    ],
    bg: '#2b1e0e',
    accent: '#f6c453',
    from: 738,
    duration: 636,
  },
  {
    num: '03',
    idx: 2,
    tag: 'مصر والتدخل الأجنبي',
    title: 'الثورة العرابية',
    heroStat: 'سبتمبر 1882م',
    lines: [
      'الأزمة المالية · صندوق الدين · المحاكم والوزارة المختلطة',
      'مطالب أحمد عرابي الوطنية ووزارة محمود سامي البارودي',
      'دخول الإنجليز عبر قناة السويس واحتلال القاهرة',
    ],
    bg: '#0d1c36',
    accent: '#60a5fa',
    from: 1374,
    duration: 651,
  },
  {
    num: '04',
    idx: 3,
    tag: 'الجامعة الإسلامية',
    title: 'جمال الدين الأفغاني',
    heroStat: '1871م ← 1879م',
    lines: [
      'تلاميذه في القاهرة: محمد عبده · النديم · البارودي',
      'الاستبداد السياسي أصل الداء والبعث الروحي أساس النهضة',
      'فترت علاقته بالسلطان عبد الحميد لرفضه أن يكون أداة سياسية',
    ],
    bg: '#2d0d16',
    accent: '#fb7185',
    from: 2025,
    duration: 672,
  },
  {
    num: '05',
    idx: 4,
    tag: 'مقاومة الاستبداد والجمود',
    title: 'عبد الرحمن الكواكبي',
    heroStat: 'الاجتهاد بالدليل',
    lines: [
      'تلميذ الأفغاني وصدامه مع استبداد الحكام وفساد الدولة',
      'تحرير المسلمين من الجمود والخرافة',
      'العودة إلى بساطة الإسلام الأولى والعدل والنزاهة',
    ],
    bg: '#161b22',
    accent: '#fbbf24',
    from: 2697,
    duration: 498,
  },
];

const COMP_FROM = 3195;
const COMP_F = 354;
const OUTRO_FROM = 3549;
const OUTRO_F = 246;
export const LESSON7_REFORM_DURATION = OUTRO_FROM + OUTRO_F; // 3795 فريم = 126.5 ثانية

const GoogleFonts: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@600;700;800;900&family=IBM+Plex+Sans+Arabic:wght@500;600;700&display=swap');
  `}</style>
);

// كبسولة تتبّع سفلية بأسلوب Apple Dynamic Island
const IslandNav: React.FC<{ activeIdx: number; accent: string }> = ({ activeIdx, accent }) => (
  <div
    style={{
      position: 'absolute',
      bottom: 66,
      left: '50%',
      transform: 'translateX(-50%)',
      backgroundColor: 'rgba(255,255,255,0.1)',
      border: '1.5px solid rgba(255,255,255,0.2)',
      backdropFilter: 'blur(12px)',
      borderRadius: 999,
      padding: '16px 32px',
      display: 'flex',
      alignItems: 'center',
      gap: 18,
      direction: 'ltr',
    }}
  >
    {[0, 1, 2, 3, 4].map((i) => {
      const isAct = i === activeIdx;
      return (
        <div
          key={i}
          style={{
            height: 14,
            width: isAct ? 58 : 14,
            borderRadius: 999,
            backgroundColor: isAct ? accent : 'rgba(255,255,255,0.32)',
          }}
        />
      );
    })}
  </div>
);

const KeynoteIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 14, stiffness: 150, mass: 0.8 } });
  const exitP = interpolate(frame, [INTRO_F - 18, INTRO_F], [0, 1], { easing: EASE_OUT, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#07090d',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        paddingInline: 76,
        direction: 'rtl',
        opacity: 1 - exitP,
      }}
    >
      <div style={{ fontFamily: FONT_HEAD, fontSize: 32, fontWeight: 700, color: '#94a3b8', letterSpacing: 1, marginBottom: 34 }}>
        الوحدة الثالثة · الدرس السابع
      </div>
      <div
        style={{
          fontFamily: FONT_HEAD,
          fontSize: 94,
          fontWeight: 900,
          color: '#ffffff',
          lineHeight: 1.24,
          transform: `scale(${interpolate(s, [0, 1], [1.15, 1])})`,
        }}
      >
        حركات الإصلاح
        <br />
        <span style={{ color: '#f6c453' }}>في العالم الإسلامي</span>
      </div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 38, fontWeight: 600, color: '#cbd5e1', marginTop: 40 }}>
        5 حركات فارقة · ص 157–183
      </div>
    </AbsoluteFill>
  );
};

const KeynoteChapter: React.FC<{ ch: Chapter }> = ({ ch }) => {
  const frame = useCurrentFrame();
  const enterP = interpolate(frame, [0, 26], [0, 1], { easing: EASE_KEYNOTE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const exitP = interpolate(frame, [ch.duration - 20, ch.duration], [0, 1], { easing: EASE_OUT, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const watermarkY = interpolate(frame, [0, ch.duration], [40, -60]);
  const barPct = Math.min(100, (frame / ch.duration) * 100);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: ch.bg,
        overflow: 'hidden',
        direction: 'rtl',
        opacity: enterP * (1 - exitP),
      }}
    >
      {/* رقم معماري ضخم في الخلفية (Depth Watermark) */}
      <div
        style={{
          position: 'absolute',
          top: 120,
          left: -40,
          fontFamily: FONT_HEAD,
          fontSize: 440,
          fontWeight: 900,
          color: 'rgba(255,255,255,0.055)',
          lineHeight: 0.9,
          transform: `translateY(${watermarkY}px)`,
          pointerEvents: 'none',
        }}
      >
        {ch.num}
      </div>

      {/* شريط تقدم علوي رقيق */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 10, backgroundColor: 'rgba(255,255,255,0.08)' }}>
        <div style={{ width: `${barPct}%`, height: '100%', backgroundColor: ch.accent }} />
      </div>

      {/* المحتوى الحر المباشر على المسرح — صفر صناديق */}
      <div
        style={{
          position: 'absolute',
          top: 170,
          left: 78,
          right: 78,
          bottom: 180,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontFamily: FONT_HEAD, fontSize: 32, fontWeight: 700, color: ch.accent, marginBottom: 20 }}>
            {ch.num} · {ch.tag}
          </div>
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontSize: 88,
              fontWeight: 900,
              color: '#ffffff',
              lineHeight: 1.2,
              transform: `translateY(${interpolate(enterP, [0, 1], [36, 0])}px)`,
            }}
          >
            {ch.title}
          </div>
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontSize: 44,
              fontWeight: 800,
              color: ch.accent,
              marginTop: 24,
              direction: 'rtl',
            }}
          >
            {ch.heroStat}
          </div>
        </div>

        {/* الأسطر الثلاثة بدون بطاقات — فقط تايبوغرافي قوي متدرّج */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 46 }}>
          {ch.lines.map((line, i) => {
            const delay = 22 + i * Math.floor((ch.duration - 110) / 3);
            const lp = interpolate(frame, [delay, delay + 34], [0, 1], {
              easing: EASE_KEYNOTE,
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            return (
              <div
                key={line}
                style={{
                  borderRight: `6px solid ${ch.accent}`,
                  paddingRight: 30,
                  fontFamily: FONT_BODY,
                  fontSize: 52,
                  fontWeight: 700,
                  color: '#f8fafc',
                  lineHeight: 1.48,
                  opacity: lp,
                  transform: `translateY(${interpolate(lp, [0, 1], [30, 0])}px)`,
                }}
              >
                {line}
              </div>
            );
          })}
        </div>

        <div style={{ height: 10 }} />
      </div>

      <IslandNav activeIdx={ch.idx} accent={ch.accent} />
    </AbsoluteFill>
  );
};

const SplitCompare: React.FC = () => {
  const frame = useCurrentFrame();
  const inP = interpolate(frame, [0, 26], [0, 1], { easing: EASE_KEYNOTE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const exitP = interpolate(frame, [COMP_F - 20, COMP_F], [0, 1], { easing: EASE_OUT, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ direction: 'rtl', opacity: inP * (1 - exitP) }}>
      {/* النصف العلوي: الأفغاني */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '50%',
          backgroundColor: '#2d0d16',
          padding: '120px 80px 60px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <div style={{ fontFamily: FONT_HEAD, fontSize: 34, fontWeight: 700, color: '#fb7185', marginBottom: 14 }}>
          الأستاذ
        </div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 74, fontWeight: 900, color: '#ffffff', marginBottom: 24 }}>
          جمال الدين الأفغاني
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 48, fontWeight: 700, color: '#ffe4e6', lineHeight: 1.5 }}>
          ركّز على <span style={{ color: '#f6c453' }}>الجامعة الإسلامية</span> ومواجهة التدخل الأجنبي
        </div>
      </div>

      {/* النصف السفلي: الكواكبي */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '50%',
          backgroundColor: '#161b22',
          padding: '60px 80px 120px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          borderTop: '4px solid #f6c453',
        }}
      >
        <div style={{ fontFamily: FONT_HEAD, fontSize: 34, fontWeight: 700, color: '#fbbf24', marginBottom: 14 }}>
          التلميذ
        </div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 74, fontWeight: 900, color: '#ffffff', marginBottom: 24 }}>
          عبد الرحمن الكواكبي
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 48, fontWeight: 700, color: '#f3f4f6', lineHeight: 1.5 }}>
          ركّز على محاربة <span style={{ color: '#fbbf24' }}>الاستبداد والجمود</span> والخرافة
        </div>
      </div>
    </AbsoluteFill>
  );
};

const KeynoteOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 26], [0, 1], { easing: EASE_KEYNOTE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#07090d',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        paddingInline: 80,
        direction: 'rtl',
        opacity: p,
      }}
    >
      <div style={{ fontFamily: FONT_HEAD, fontSize: 36, fontWeight: 700, color: '#4ade80', marginBottom: 24 }}>
        تم بحمد الله
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 82, fontWeight: 900, color: '#ffffff', lineHeight: 1.3 }}>
        اكتملت الوحدة الثالثة
        <br />
        <span style={{ color: '#f6c453' }}>الدروس 1 — 7</span>
      </div>
      <div
        style={{
          marginTop: 64,
          fontFamily: FONT_HEAD,
          fontSize: 32,
          fontWeight: 700,
          color: '#07090d',
          backgroundColor: '#f6c453',
          borderRadius: 999,
          padding: '22px 44px',
          direction: 'ltr',
        }}
      >
        mmalaa68-gif.github.io/ottoman-review
      </div>
    </AbsoluteFill>
  );
};

export const Lesson7Reform: React.FC = () => (
  <AbsoluteFill>
    <GoogleFonts />
    {HAS_L7_VO && <Audio src={staticFile('lesson7_vo.wav')} volume={1} />}

    <Sequence from={0} durationInFrames={INTRO_F}>
      <KeynoteIntro />
    </Sequence>

    {CHAPTERS.map((ch) => (
      <Sequence key={ch.num} from={ch.from} durationInFrames={ch.duration}>
        <KeynoteChapter ch={ch} />
      </Sequence>
    ))}

    <Sequence from={COMP_FROM} durationInFrames={COMP_F}>
      <SplitCompare />
    </Sequence>

    <Sequence from={OUTRO_FROM} durationInFrames={OUTRO_F}>
      <KeynoteOutro />
    </Sequence>
  </AbsoluteFill>
);
