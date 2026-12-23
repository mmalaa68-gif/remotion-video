import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const EASE_GLIDE = Easing.bezier(0.22, 1, 0.36, 1);
const EASE_EXIT = Easing.bezier(0.65, 0, 0.35, 1);

const FONT_HEAD = "'Alexandria', 'Noto Sans Arabic', system-ui, sans-serif";
const FONT_BODY = "'IBM Plex Sans Arabic', 'Noto Sans Arabic', system-ui, sans-serif";
const FONT_HERITAGE = "'Amiri', 'Noto Naskh Arabic', serif";

const STAGE_THEME = {
  foundation: { label: 'التأسيس والتمهيد', accent: '#c89b3c', light: '#edd082', bg: 'rgba(6, 18, 21, 0.80)', border: 'rgba(200, 155, 60, 0.65)' },
  crisis: { label: 'أزمة وصمود', accent: '#e08b3e', light: '#f7c18c', bg: 'rgba(28, 22, 18, 0.74)', border: 'rgba(224, 139, 62, 0.65)' },
  expansion: { label: 'التوسّع والذروة', accent: '#3fa382', light: '#86e3c2', bg: 'rgba(6, 22, 20, 0.80)', border: 'rgba(63, 163, 130, 0.65)' },
  decline: { label: 'الضعف والنهاية', accent: '#d96b52', light: '#ffab98', bg: 'rgba(32, 18, 18, 0.74)', border: 'rgba(217, 107, 82, 0.65)' },
} as const;

type StageKey = keyof typeof STAGE_THEME;

interface Milestone {
  year: string;
  title: string;
  highlight: string;
  desc: string;
  stage: StageKey;
  from: number;
  duration: number;
}

// التوقيتات مطابقة 100% لوقفات التسجيل الصوتي الفعلي (30fps)
const INTRO_DURATION = 160; // 0.00s -> 5.35s
const MILESTONES: Milestone[] = [
  { year: '1071م', title: 'موقعة ملاذكرد', highlight: 'السلاجقة', desc: 'انتصر الأتراك السلاجقة على البيزنطيين واحتلوا معظم آسيا الصغرى.', stage: 'foundation', from: 160, duration: 402 },
  { year: '1299م', title: 'تأسيس السلطنة العثمانية', highlight: 'عثمان الأول', desc: 'أعلن عثمان الأول استقلاله التام بعد سقوط دولة السلاجقة.', stage: 'foundation', from: 562, duration: 374 },
  { year: '1326م', title: 'فتح بورصة', highlight: 'الانكشارية', desc: 'اتخذها أورخان عاصمةً وأسّس فيها نظام الانكشارية.', stage: 'foundation', from: 936, duration: 353 },
  { year: '1402م', title: 'موقعة أنقرة', highlight: 'الانهيار الأول', desc: 'هُزم بايزيد الأول أمام تيمورلنك وأُسر، لكن الدولة صمدت ونهضت من جديد.', stage: 'crisis', from: 1289, duration: 449 },
  { year: '1453م', title: 'فتح القسطنطينية', highlight: 'محمد الفاتح', desc: 'فتحها محمد الفاتح واتخذها عاصمة وحوّل أيا صوفيا إلى جامع.', stage: 'expansion', from: 1738, duration: 412 },
  { year: '1514م', title: 'معركة تشالديران', highlight: 'سليم الأول', desc: 'انتصر سليم الأول على الشاه إسماعيل الصفوي وضم ديار بكر وكردستان.', stage: 'expansion', from: 2150, duration: 390 },
  { year: '1516م', title: 'معركة مرج دابق', highlight: 'بلاد الشام', desc: 'انتصر العثمانيون شمال حلب وخضعت بلاد الشام لهم.', stage: 'expansion', from: 2540, duration: 327 },
  { year: '1517م', title: 'معركة الريدانية', highlight: 'انتقال الخلافة', desc: 'دخل العثمانيون القاهرة وانتقل الإشراف على الحرمين والخلافة إليهم.', stage: 'expansion', from: 2867, duration: 393 },
  { year: '1529م', title: 'أسوار فيينا', highlight: 'ذروة الفتوحات', desc: 'بلغت الفتوحات العثمانية ذروتها أمام عاصمة النمسا.', stage: 'expansion', from: 3260, duration: 383 },
  { year: '1821م', title: 'فتح السودان', highlight: 'محمد علي باشا', desc: 'تم في عهد والي مصر بموافقة السلطان محمود الثاني باسم السلطان.', stage: 'expansion', from: 3643, duration: 492 },
  { year: '1923–1924م', title: 'لوزان وإلغاء الخلافة', highlight: '3 مارس 1924م', desc: 'معاهدة لوزان عام 1923م ثم إلغاء الخلافة الإسلامية رسمياً.', stage: 'decline', from: 4135, duration: 488 },
];

const OUTRO_FROM = 4623;
const OUTRO_DURATION = 252; // 154.10s -> 162.50s
export const OTTOMAN_PRO_DURATION = OUTRO_FROM + OUTRO_DURATION; // 4875 فريم

const GoogleFontsStyle: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@600;700;800;900&family=Amiri:wght@700&family=IBM+Plex+Sans+Arabic:wght@500;600;700&display=swap');
  `}</style>
);

const BackgroundCanvas: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progressPct = interpolate(frame, [0, durationInFrames], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const camP = interpolate(frame, [0, durationInFrames], [0, 1], { easing: EASE_GLIDE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const bgScale = interpolate(camP, [0, 1], [1.0, 1.12]);
  const bgY = interpolate(camP, [0, 1], [0, -24]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#061215', overflow: 'hidden' }}>
      <Img
        src={staticFile('ottoman-bg.jpg')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${bgScale}) translate3d(0, ${bgY}px, 0)`,
          transformOrigin: 'center bottom',
        }}
      />
      {/* تدرج خفيف في الأعلى والوسط لوضوح الخط العربي مع بقاء الجامع والبسفور مضيئين في الأسفل */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(6,18,21,0.72) 0%, rgba(6,18,21,0.60) 48%, rgba(6,18,21,0.28) 76%, rgba(6,18,21,0.62) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 58,
          left: 72,
          right: 72,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          direction: 'rtl',
          padding: '18px 30px',
          borderRadius: 999,
          backgroundColor: 'rgba(6,18,21,0.72)',
          border: '1.5px solid rgba(200,155,60,0.42)',
          fontFamily: FONT_BODY,
          fontSize: 28,
          fontWeight: 700,
          color: '#edd082',
        }}
      >
        <span>دولة الخلافة العثمانية · تاريخ ثالث ثانوي</span>
        <span style={{ color: '#cbd7d9', direction: 'ltr', fontSize: 24 }}>ottoman-review</span>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 72,
          left: 84,
          right: 84,
          height: 8,
          borderRadius: 999,
          backgroundColor: 'rgba(255,255,255,0.16)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressPct}%`,
            borderRadius: 999,
            background: 'linear-gradient(90deg, #c89b3c, #edd082)',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

const SceneFade: React.FC<{ children: React.ReactNode; durationInFrames: number }> = ({ children, durationInFrames }) => {
  const frame = useCurrentFrame();
  const exitP = interpolate(frame, [durationInFrames - 20, durationInFrames], [0, 1], {
    easing: EASE_EXIT,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill
      style={{
        opacity: interpolate(exitP, [0, 1], [1, 0]),
        transform: `translate3d(0, ${interpolate(exitP, [0, 1], [0, -24])}px, 0)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const HookIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 150, mass: 0.8 } });
  const subP = interpolate(frame, [20, 52], [0, 1], { easing: EASE_GLIDE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <SceneFade durationInFrames={INTRO_DURATION}>
      <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center', paddingTop: 340, paddingInline: 84, textAlign: 'center', direction: 'rtl' }}>
        <div style={{ fontFamily: FONT_HERITAGE, fontSize: 50, color: '#edd082', marginBottom: 22 }}>
          تاريخ ثالث ثانوي · السودان
        </div>
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontWeight: 900,
            fontSize: 80,
            color: '#f6f2e9',
            lineHeight: 1.3,
            textShadow: '0 6px 28px rgba(0,0,0,0.65)',
            transform: `scale(${interpolate(pop, [0, 1], [1.16, 1])})`,
          }}
        >
          الخط الزمني
          <br />
          <span style={{ color: '#edd082' }}>للدولة العثمانية</span>
        </div>
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: 48,
            fontWeight: 800,
            color: '#86e3c2',
            marginTop: 36,
            opacity: subP,
            direction: 'ltr',
            textShadow: '0 4px 20px rgba(0,0,0,0.6)',
          }}
        >
          1071 — 1924
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
};

const MilestoneSlide: React.FC<{ item: Milestone; index: number; total: number }> = ({ item, index, total }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = STAGE_THEME[item.stage];

  const yearPop = spring({ frame, fps, config: { damping: 14, stiffness: 150, mass: 0.85 } });
  const titleP = interpolate(frame, [10, 42], [0, 1], { easing: EASE_GLIDE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cardP = interpolate(frame, [26, 62], [0, 1], { easing: EASE_GLIDE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const spinePct = ((index + 1) / total) * 100;

  return (
    <SceneFade durationInFrames={item.duration}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          paddingTop: 120,
          paddingBottom: 170,
          paddingInline: 70,
          direction: 'rtl',
        }}
      >
        {/* عمود زمني رأسي يمتد بطول الشاشة */}
        <div
          style={{
            position: 'absolute',
            right: 40,
            top: 190,
            bottom: 190,
            width: 7,
            borderRadius: 999,
            backgroundColor: 'rgba(255,255,255,0.18)',
          }}
        >
          <div style={{ width: '100%', height: `${spinePct}%`, borderRadius: 999, backgroundColor: theme.accent }} />
          <div
            style={{
              position: 'absolute',
              top: `${spinePct}%`,
              right: -10,
              width: 26,
              height: 26,
              borderRadius: '50%',
              backgroundColor: theme.light,
              boxShadow: `0 0 24px ${theme.accent}`,
              transform: 'translateY(-50%)',
            }}
          />
        </div>

        {/* شارة المرحلة + العداد */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 34, opacity: titleP }}>
          <span
            style={{
              fontFamily: FONT_BODY,
              fontSize: 34,
              fontWeight: 700,
              color: theme.light,
              backgroundColor: 'rgba(6,18,21,0.82)',
              border: `2px solid ${theme.border}`,
              padding: '12px 32px',
              borderRadius: 999,
            }}
          >
            {theme.label}
          </span>
          <span style={{ fontFamily: FONT_HEAD, fontSize: 34, fontWeight: 800, color: '#f6f2e9', direction: 'ltr' }}>
            {String(index + 1).padStart(2, '0')} / {total}
          </span>
        </div>

        {/* السنة بحجم كبير */}
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: item.year.length > 6 ? 100 : 142,
            fontWeight: 900,
            color: theme.light,
            lineHeight: 1.12,
            marginBottom: 22,
            textShadow: '0 8px 30px rgba(0,0,0,0.8)',
            transform: `scale(${interpolate(yearPop, [0, 1], [0.88, 1])})`,
            transformOrigin: 'right center',
          }}
        >
          {item.year}
        </div>

        {/* العنوان الرئيسي */}
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: 78,
            fontWeight: 800,
            color: '#f6f2e9',
            lineHeight: 1.28,
            marginBottom: 46,
            textShadow: '0 6px 26px rgba(0,0,0,0.82)',
            opacity: titleP,
            transform: `translateY(${interpolate(titleP, [0, 1], [26, 0])}px)`,
          }}
        >
          {item.title}
        </div>

        {/* بطاقة الشرح الكبيرة تملأ الشاشة بوضوح مريح جداً للعين */}
        <div
          style={{
            backgroundColor: 'rgba(6, 18, 21, 0.72)',
            border: `3px solid ${theme.border}`,
            borderRight: `14px solid ${theme.accent}`,
            borderRadius: 40,
            padding: '58px 50px',
            backdropFilter: 'blur(8px)',
            opacity: cardP,
            transform: `translateY(${interpolate(cardP, [0, 1], [36, 0])}px)`,
          }}
        >
          <div
            style={{
              display: 'inline-block',
              fontFamily: FONT_HEAD,
              fontSize: 44,
              fontWeight: 800,
              color: '#091a1f',
              backgroundColor: theme.light,
              padding: '12px 34px',
              borderRadius: 20,
              marginBottom: 34,
            }}
          >
            {item.highlight}
          </div>
          <div
            style={{
              fontFamily: FONT_BODY,
              fontSize: 68,
              fontWeight: 800,
              color: '#f6f2e9',
              lineHeight: 1.56,
              textShadow: '0 3px 16px rgba(0,0,0,0.65)',
            }}
          >
            {item.desc}
          </div>
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
};

const OutroCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [10, 42], [0, 1], { easing: EASE_GLIDE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(frame, [30, 62], [0, 1], { easing: EASE_GLIDE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <SceneFade durationInFrames={OUTRO_DURATION}>
      <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center', paddingTop: 320, paddingInline: 84, textAlign: 'center', direction: 'rtl' }}>
        <div style={{ fontFamily: FONT_HERITAGE, fontSize: 50, color: '#edd082', marginBottom: 24, opacity: p }}>
          ثبّت التواريخ باختبار تفاعلي
        </div>
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: 60,
            fontWeight: 800,
            color: '#f6f2e9',
            lineHeight: 1.4,
            marginBottom: 44,
            textShadow: '0 4px 20px rgba(0,0,0,0.7)',
            opacity: p,
          }}
        >
          بطاقات حفظ · مقالي · اختبارات
          <br />
          تعمل أوفلاين بالكامل
        </div>
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: 33,
            fontWeight: 700,
            color: '#edd082',
            backgroundColor: 'rgba(6,18,21,0.78)',
            border: '2.5px solid #c89b3c',
            borderRadius: 26,
            padding: '26px 40px',
            direction: 'ltr',
            opacity: p2,
          }}
        >
          mmalaa68-gif.github.io/ottoman-review
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
};

export const OttomanTimelinePro: React.FC = () => (
  <AbsoluteFill>
    <GoogleFontsStyle />
    <BackgroundCanvas />
    {/* صوت واحد نقي فقط بدون موسيقى أو أصوات خلفية */}
    <Audio src={staticFile('vo.wav')} volume={1} />

    <Sequence from={0} durationInFrames={INTRO_DURATION}>
      <HookIntro />
    </Sequence>

    {MILESTONES.map((item, idx) => (
      <Sequence key={item.year} from={item.from} durationInFrames={item.duration}>
        <MilestoneSlide item={item} index={idx} total={MILESTONES.length} />
      </Sequence>
    ))}

    <Sequence from={OUTRO_FROM} durationInFrames={OUTRO_DURATION}>
      <OutroCTA />
    </Sequence>
  </AbsoluteFill>
);
