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
import { BGM_FILE, HAS_BGM, HAS_VO } from './ottoman-pro-config';

const EASE_GLIDE = Easing.bezier(0.22, 1, 0.36, 1);
const EASE_EXIT = Easing.bezier(0.65, 0, 0.35, 1);

const FONT_HEAD = "'Alexandria', 'Noto Sans Arabic', system-ui, sans-serif";
const FONT_BODY = "'IBM Plex Sans Arabic', 'Noto Sans Arabic', system-ui, sans-serif";
const FONT_HERITAGE = "'Amiri', 'Noto Naskh Arabic', serif";

const STAGE_THEME = {
  foundation: {
    label: 'التأسيس والتمهيد',
    accent: '#c89b3c',
    light: '#edd082',
    bg: 'rgba(200, 155, 60, 0.16)',
    border: 'rgba(200, 155, 60, 0.56)',
  },
  crisis: {
    label: 'أزمة وصمود',
    accent: '#e08b3e',
    light: '#f7c18c',
    bg: 'rgba(224, 139, 62, 0.16)',
    border: 'rgba(224, 139, 62, 0.56)',
  },
  expansion: {
    label: 'التوسّع والذروة',
    accent: '#3fa382',
    light: '#86e3c2',
    bg: 'rgba(63, 163, 130, 0.17)',
    border: 'rgba(63, 163, 130, 0.58)',
  },
  decline: {
    label: 'الضعف والنهاية',
    accent: '#d96b52',
    light: '#ffab98',
    bg: 'rgba(217, 107, 82, 0.17)',
    border: 'rgba(217, 107, 82, 0.58)',
  },
} as const;

type StageKey = keyof typeof STAGE_THEME;

interface Milestone {
  year: string;
  title: string;
  highlight: string;
  desc: string;
  stage: StageKey;
}

const MILESTONES: Milestone[] = [
  { year: '1071م', title: 'موقعة ملاذكرد', highlight: 'السلاجقة', desc: 'انتصار الأتراك على البيزنطيين واحتلال معظم آسيا الصغرى.', stage: 'foundation' },
  { year: '1299م', title: 'تأسيس السلطنة العثمانية', highlight: 'عثمان الأول', desc: 'سقوط دولة السلاجقة وإعلان الاستقلال التام وتأسيس الدولة.', stage: 'foundation' },
  { year: '1326م', title: 'فتح بورصة', highlight: 'الانكشارية', desc: 'اتخذها أورخان عاصمةً وأسّس فيها نظام الفرق العسكرية الجديدة.', stage: 'foundation' },
  { year: '1402م', title: 'موقعة أنقرة', highlight: 'الانهيار الأول', desc: 'هزيمة بايزيد الأول أمام تيمورلنك وأسره، ثم صمود ونهوض جديد.', stage: 'crisis' },
  { year: '1453م', title: 'فتح القسطنطينية', highlight: 'محمد الفاتح', desc: 'تحويل أيا صوفيا إلى جامع واتخاذ المدينة عاصمة للسلطنة.', stage: 'expansion' },
  { year: '1514م', title: 'معركة تشالديران', highlight: 'سليم الأول', desc: 'انتصار على الشاه إسماعيل الصفوي وضم ديار بكر وكردستان.', stage: 'expansion' },
  { year: '1516م', title: 'معركة مرج دابق', highlight: 'خضوع الشام', desc: 'انتصار على قنصوة الغوري شمال حلب ودخول بلاد الشام.', stage: 'expansion' },
  { year: '1517م', title: 'معركة الريدانية', highlight: 'انتقال الخلافة', desc: 'دخول القاهرة وانتقال الإشراف على الحرمين والخلافة للعثمانيين.', stage: 'expansion' },
  { year: '1529م', title: 'الوصول لأسوار فيينا', highlight: 'ذروة الفتوحات', desc: 'بلوغ الجيوش العثمانية أقصى تمدّد لها أمام عاصمة النمسا.', stage: 'expansion' },
  { year: '1821م', title: 'فتح السودان', highlight: 'محمد علي باشا', desc: 'في عهد والي مصر بموافقة السلطان محمود الثاني باسم السلطان.', stage: 'expansion' },
  { year: '1923–1924م', title: 'لوزان وإلغاء الخلافة', highlight: '3 مارس 1924م', desc: 'توقيع معاهدة لوزان ثم إلغاء الخلافة الإسلامية رسمياً.', stage: 'decline' },
];

const INTRO_FRAMES = 180; // 6 ثوانٍ
const SLIDE_FRAMES = 215; // ~7.17 ثانية لكل محطة
const OUTRO_FRAMES = 245; // ~8.17 ثانية
export const OTTOMAN_PRO_DURATION =
  INTRO_FRAMES + MILESTONES.length * SLIDE_FRAMES + OUTRO_FRAMES; // 2790 فريم = 93 ثانية

const GoogleFontsStyle: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@600;700;800;900&family=Amiri:wght@700&family=IBM+Plex+Sans+Arabic:wght@500;600;700&display=swap');
  `}</style>
);

const BackgroundCanvas: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progressPct = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const camP = interpolate(frame, [0, durationInFrames], [0, 1], {
    easing: EASE_GLIDE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const bgScale = interpolate(camP, [0, 1], [1.0, 1.15]);
  const bgY = interpolate(camP, [0, 1], [0, -34]);
  const bgX = interpolate(camP, [0, 1], [0, -16]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#071418', overflow: 'hidden' }}>
      <Img
        src={staticFile('ottoman-bg.jpg')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${bgScale}) translate3d(${bgX}px, ${bgY}px, 0)`,
          transformOrigin: 'center center',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 50% 34%, rgba(15,41,48,0.28) 0%, rgba(7,20,24,0.68) 72%, rgba(5,14,17,0.88) 100%)',
        }}
      />
      {/* شريط التقدم العلوي الذهبي */}
      <div
        style={{
          position: 'absolute',
          top: 72,
          left: 84,
          right: 84,
          height: 8,
          borderRadius: 999,
          backgroundColor: 'rgba(255,255,255,0.14)',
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

const SceneFade: React.FC<{
  children: React.ReactNode;
  durationInFrames: number;
}> = ({ children, durationInFrames }) => {
  const frame = useCurrentFrame();
  const exitP = interpolate(frame, [durationInFrames - 18, durationInFrames], [0, 1], {
    easing: EASE_EXIT,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill
      style={{
        opacity: interpolate(exitP, [0, 1], [1, 0]),
        transform: `translate3d(0, ${interpolate(exitP, [0, 1], [0, -28])}px, 0)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const HookIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 170, mass: 0.7 } });
  const subP = interpolate(frame, [26, 56], [0, 1], {
    easing: EASE_GLIDE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const lineW = interpolate(frame, [34, 72], [0, 380], {
    easing: EASE_GLIDE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <SceneFade durationInFrames={INTRO_FRAMES}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 84px',
          textAlign: 'center',
          direction: 'rtl',
        }}
      >
        <div style={{ fontFamily: FONT_HERITAGE, fontSize: 48, color: '#edd082', marginBottom: 24 }}>
          تاريخ ثالث ثانوي · السودان
        </div>
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontWeight: 900,
            fontSize: 80,
            color: '#f6f2e9',
            lineHeight: 1.28,
            transform: `scale(${interpolate(pop, [0, 1], [1.2, 1])})`,
          }}
        >
          الخط الزمني
          <br />
          <span style={{ color: '#edd082' }}>للدولة العثمانية</span>
        </div>
        <div
          style={{
            width: lineW,
            height: 6,
            borderRadius: 999,
            background: 'linear-gradient(90deg, #c89b3c, #86e3c2)',
            margin: '44px 0',
          }}
        />
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: 50,
            fontWeight: 800,
            color: '#86e3c2',
            opacity: subP,
            transform: `translateY(${interpolate(subP, [0, 1], [26, 0])}px)`,
            direction: 'ltr',
          }}
        >
          1071 — 1924
        </div>
        <div
          style={{
            fontFamily: FONT_BODY,
            fontSize: 38,
            fontWeight: 600,
            color: '#d8e3e5',
            marginTop: 18,
            opacity: subP,
          }}
        >
          ١١ محطة امتحانية · بالصوت والموشن
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
};

const MilestoneSlide: React.FC<{
  item: Milestone;
  index: number;
  total: number;
}> = ({ item, index, total }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = STAGE_THEME[item.stage];

  const yearPop = spring({ frame, fps, config: { damping: 13, stiffness: 165, mass: 0.75 } });
  const titleP = interpolate(frame, [10, 36], [0, 1], {
    easing: EASE_GLIDE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cardP = interpolate(frame, [24, 54], [0, 1], {
    easing: EASE_GLIDE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const spinePct = ((index + 1) / total) * 100;

  return (
    <SceneFade durationInFrames={SLIDE_FRAMES}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          padding: '0 84px',
          direction: 'rtl',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: 52,
            top: 320,
            bottom: 320,
            width: 6,
            borderRadius: 999,
            backgroundColor: 'rgba(255,255,255,0.12)',
          }}
        >
          <div
            style={{
              width: '100%',
              height: `${spinePct}%`,
              borderRadius: 999,
              backgroundColor: theme.accent,
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: `${spinePct}%`,
              right: -9,
              width: 24,
              height: 24,
              borderRadius: '50%',
              backgroundColor: theme.light,
              boxShadow: `0 0 24px ${theme.accent}`,
              transform: 'translateY(-50%)',
            }}
          />
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 28,
            opacity: titleP,
          }}
        >
          <span
            style={{
              fontFamily: FONT_BODY,
              fontSize: 30,
              fontWeight: 700,
              color: theme.light,
              backgroundColor: theme.bg,
              border: `2px solid ${theme.border}`,
              padding: '10px 28px',
              borderRadius: 999,
            }}
          >
            {theme.label}
          </span>
          <span style={{ fontFamily: FONT_HEAD, fontSize: 28, fontWeight: 700, color: '#b4c6c9', direction: 'ltr' }}>
            {String(index + 1).padStart(2, '0')} / {total}
          </span>
        </div>

        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: item.year.length > 6 ? 88 : 118,
            fontWeight: 900,
            color: theme.light,
            lineHeight: 1.15,
            marginBottom: 18,
            transform: `scale(${interpolate(yearPop, [0, 1], [0.84, 1])})`,
            transformOrigin: 'right center',
          }}
        >
          {item.year}
        </div>

        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: 64,
            fontWeight: 800,
            color: '#f6f2e9',
            lineHeight: 1.3,
            marginBottom: 38,
            opacity: titleP,
            transform: `translateY(${interpolate(titleP, [0, 1], [28, 0])}px)`,
          }}
        >
          {item.title}
        </div>

        <div
          style={{
            backgroundColor: theme.bg,
            border: `2px solid ${theme.border}`,
            borderRight: `12px solid ${theme.accent}`,
            borderRadius: 34,
            padding: '44px 44px',
            backdropFilter: 'blur(6px)',
            opacity: cardP,
            transform: `translateX(${interpolate(cardP, [0, 1], [48, 0])}px)`,
          }}
        >
          <div
            style={{
              display: 'inline-block',
              fontFamily: FONT_HEAD,
              fontSize: 32,
              fontWeight: 800,
              color: '#091a1f',
              backgroundColor: theme.light,
              padding: '8px 26px',
              borderRadius: 16,
              marginBottom: 24,
            }}
          >
            {item.highlight}
          </div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 42, fontWeight: 600, color: '#f6f2e9', lineHeight: 1.62 }}>
            {item.desc}
          </div>
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
};

const OutroCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [10, 38], [0, 1], { easing: EASE_GLIDE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2 = interpolate(frame, [32, 60], [0, 1], { easing: EASE_GLIDE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <SceneFade durationInFrames={OUTRO_FRAMES}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 84px',
          textAlign: 'center',
          direction: 'rtl',
        }}
      >
        <div style={{ fontFamily: FONT_HERITAGE, fontSize: 48, color: '#edd082', marginBottom: 24, opacity: p }}>
          ثبّت التواريخ باختبار تفاعلي
        </div>
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: 60,
            fontWeight: 800,
            color: '#f6f2e9',
            lineHeight: 1.4,
            marginBottom: 46,
            opacity: p,
            transform: `translateY(${interpolate(p, [0, 1], [28, 0])}px)`,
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
            backgroundColor: 'rgba(200,155,60,0.18)',
            border: '2.5px solid #c89b3c',
            borderRadius: 26,
            padding: '26px 40px',
            direction: 'ltr',
            opacity: p2,
            transform: `translateY(${interpolate(p2, [0, 1], [24, 0])}px)`,
          }}
        >
          mmalaa68-gif.github.io/ottoman-review
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
};

export const OttomanTimelinePro: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const bgmVolume = interpolate(
    frame,
    [0, 45, durationInFrames - 90, durationInFrames],
    [0, 0.14, 0.14, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  return (
    <AbsoluteFill>
      <GoogleFontsStyle />
      <BackgroundCanvas />

      {HAS_VO && <Audio src={staticFile('vo.wav')} volume={1} />}
      {HAS_BGM && BGM_FILE && <Audio src={staticFile(BGM_FILE)} volume={bgmVolume} />}

      <Sequence from={0} durationInFrames={INTRO_FRAMES}>
        <HookIntro />
      </Sequence>

      {MILESTONES.map((item, idx) => (
        <Sequence
          key={item.year}
          from={INTRO_FRAMES + idx * SLIDE_FRAMES}
          durationInFrames={SLIDE_FRAMES}
        >
          <MilestoneSlide item={item} index={idx} total={MILESTONES.length} />
        </Sequence>
      ))}

      <Sequence
        from={INTRO_FRAMES + MILESTONES.length * SLIDE_FRAMES}
        durationInFrames={OUTRO_FRAMES}
      >
        <OutroCTA />
      </Sequence>
    </AbsoluteFill>
  );
};
