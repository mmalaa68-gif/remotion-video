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
  foundation: { label: 'التأسيس والتمهيد', accent: '#c89b3c', light: '#f0d78c', border: 'rgba(200,155,60,0.7)' },
  crisis:     { label: 'أزمة وصمود',      accent: '#e08b3e', light: '#f9c793', border: 'rgba(224,139,62,0.7)' },
  expansion:  { label: 'التوسّع والذروة', accent: '#34d399', light: '#86efac', border: 'rgba(52,211,153,0.7)' },
  decline:    { label: 'المعاهدات والنهاية', accent: '#f87171', light: '#fecaca', border: 'rgba(248,113,113,0.7)' },
} as const;

type StageKey = keyof typeof STAGE_THEME;

interface Milestone {
  year: string;
  title: string;
  location: string;
  highlight: string;
  desc: string;
  stage: StageKey;
  bgFile: string;
  eraSwitch?: boolean;
  from: number;
  duration: number;
}

const INTRO_DURATION = 160;
const MILESTONES: Milestone[] = [
  { year: '1071م', title: 'موقعة ملاذكرد', location: 'الأناضول', highlight: 'السلاجقة', desc: 'انتصر الأتراك السلاجقة على البيزنطيين واحتلوا معظم آسيا الصغرى.', stage: 'foundation', bgFile: 'era1.jpg', eraSwitch: true, from: 160, duration: 402 },
  { year: '1299م', title: 'تأسيس السلطنة العثمانية', location: 'الأناضول', highlight: 'عثمان الأول', desc: 'أعلن عثمان الأول استقلاله التام بعد سقوط دولة السلاجقة.', stage: 'foundation', bgFile: 'era1.jpg', from: 562, duration: 374 },
  { year: '1326م', title: 'فتح بورصة', location: 'بورصة', highlight: 'الانكشارية', desc: 'اتخذها أورخان عاصمةً وأسّس فيها نظام الانكشارية.', stage: 'foundation', bgFile: 'era1.jpg', from: 936, duration: 353 },
  { year: '1402م', title: 'موقعة أنقرة', location: 'أنقرة', highlight: 'الانهيار الأول', desc: 'هُزم بايزيد الأول أمام تيمورلنك وأُسر، لكن الدولة صمدت ونهضت من جديد.', stage: 'crisis', bgFile: 'era1.jpg', from: 1289, duration: 449 },
  { year: '1453م', title: 'فتح القسطنطينية', location: 'البسفور · القسطنطينية', highlight: 'محمد الفاتح', desc: 'فتحها محمد الفاتح واتخذها عاصمة وحوّل أيا صوفيا إلى جامع.', stage: 'expansion', bgFile: 'era2.jpg', eraSwitch: true, from: 1738, duration: 412 },
  { year: '1514م', title: 'معركة تشالديران', location: 'تبريز · ديار بكر', highlight: 'سليم الأول', desc: 'انتصر سليم الأول على الشاه إسماعيل الصفوي وضم ديار بكر وكردستان.', stage: 'expansion', bgFile: 'era3.jpg', eraSwitch: true, from: 2150, duration: 390 },
  { year: '1516م', title: 'معركة مرج دابق', location: 'شمال حلب · الشام', highlight: 'بلاد الشام', desc: 'انتصر العثمانيون شمال حلب وخضعت بلاد الشام لهم.', stage: 'expansion', bgFile: 'era3.jpg', from: 2540, duration: 327 },
  { year: '1517م', title: 'معركة الريدانية', location: 'القاهرة · الحرمان', highlight: 'انتقال الخلافة', desc: 'دخل العثمانيون القاهرة وانتقل الإشراف على الحرمين والخلافة إليهم.', stage: 'expansion', bgFile: 'era3.jpg', from: 2867, duration: 393 },
  { year: '1529م', title: 'أسوار فيينا', location: 'وسط أوروبا · فيينا', highlight: 'ذروة الفتوحات', desc: 'بلغت الفتوحات العثمانية ذروتها أمام عاصمة النمسا.', stage: 'expansion', bgFile: 'era2.jpg', from: 3260, duration: 383 },
  { year: '1821م', title: 'فتح السودان', location: 'وادي النيل · السودان', highlight: 'محمد علي باشا', desc: 'تم في عهد والي مصر بموافقة السلطان محمود الثاني باسم السلطان.', stage: 'expansion', bgFile: 'era3.jpg', from: 3643, duration: 492 },
  { year: '1923–1924م', title: 'لوزان وإلغاء الخلافة', location: 'لوزان · أنقرة', highlight: '3 مارس 1924م', desc: 'معاهدة لوزان عام 1923م ثم إلغاء الخلافة الإسلامية رسمياً.', stage: 'decline', bgFile: 'era4.jpg', eraSwitch: true, from: 4135, duration: 488 },
];

const OUTRO_FROM = 4623;
const OUTRO_DURATION = 252;
export const OTTOMAN_V2_DURATION = OUTRO_FROM + OUTRO_DURATION; // 4875 فريم

const GoogleFonts: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@600;700;800;900&family=Amiri:wght@700&family=IBM+Plex+Sans+Arabic:wght@600;700&display=swap');
  `}</style>
);

const EraBackdrop: React.FC<{ file: string; duration: number }> = ({ file, duration }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, duration], [0, 1], { easing: EASE_GLIDE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const scale = interpolate(p, [0, 1], [1.0, 1.1]);
  const y = interpolate(p, [0, 1], [0, -24]);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#071216' }}>
      <Img
        src={staticFile(file)}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${scale}) translate3d(0, ${y}px, 0)`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(6,15,19,0.78) 0%, rgba(6,15,19,0.62) 48%, rgba(6,15,19,0.22) 78%, rgba(6,15,19,0.62) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

const SceneFade: React.FC<{ children: React.ReactNode; duration: number }> = ({ children, duration }) => {
  const frame = useCurrentFrame();
  const inP = interpolate(frame, [0, 18], [0, 1], { easing: EASE_GLIDE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const outP = interpolate(frame, [duration - 18, duration], [0, 1], { easing: EASE_EXIT, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ opacity: inP * (1 - outP) }}>{children}</AbsoluteFill>;
};

const IntroV2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 150, mass: 0.8 } });
  return (
    <SceneFade duration={INTRO_DURATION}>
      <EraBackdrop file="era2.jpg" duration={INTRO_DURATION} />
      <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center', paddingTop: 320, paddingInline: 80, textAlign: 'center', direction: 'rtl' }}>
        <div style={{ fontFamily: FONT_HERITAGE, fontSize: 52, color: '#f0d78c', marginBottom: 22 }}>
          وثائقي تاريخ ثالث ثانوي
        </div>
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: 84,
            fontWeight: 900,
            color: '#f8fafc',
            lineHeight: 1.28,
            transform: `scale(${interpolate(pop, [0, 1], [1.14, 1])})`,
            textShadow: '0 8px 30px rgba(0,0,0,0.75)',
          }}
        >
          دولة الخلافة
          <br />
          <span style={{ color: '#f0d78c' }}>العثمانية</span>
        </div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 46, fontWeight: 800, color: '#86efac', marginTop: 30, direction: 'ltr' }}>
          1071 — 1924
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
};

const MilestoneV2: React.FC<{ item: Milestone; index: number; total: number }> = ({ item, index, total }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = STAGE_THEME[item.stage];

  const yearPop = spring({ frame, fps, config: { damping: 14, stiffness: 160, mass: 0.8 } });
  const textP = interpolate(frame, [12, 42], [0, 1], { easing: EASE_GLIDE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cardP = interpolate(frame, [26, 60], [0, 1], { easing: EASE_GLIDE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const overallPct = ((index + 1) / total) * 100;

  return (
    <SceneFade duration={item.duration}>
      <EraBackdrop file={item.bgFile} duration={item.duration} />

      {/* مؤثر whoosh خفيف عند الانتقال إلى حقبة بصرية جديدة */}
      {item.eraSwitch && (
        <Sequence from={0} durationInFrames={18}>
          <Audio src={staticFile('sfx/whoosh.wav')} volume={0.28} />
        </Sequence>
      )}

      {/* شريط التقدم العلوي */}
      <div style={{ position: 'absolute', top: 64, left: 70, right: 70, height: 7, backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 999, overflow: 'hidden' }}>
        <div style={{ width: `${overallPct}%`, height: '100%', backgroundColor: theme.light }} />
      </div>

      <AbsoluteFill style={{ padding: '124px 68px 0', direction: 'rtl', justifyContent: 'flex-start' }}>
        {/* شريط المرحلة + الموقع الجغرافي */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, opacity: textP }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <span style={{ fontFamily: FONT_BODY, fontSize: 28, fontWeight: 700, color: theme.light, backgroundColor: 'rgba(6,15,19,0.78)', border: `2px solid ${theme.border}`, padding: '8px 24px', borderRadius: 999 }}>
              {theme.label}
            </span>
            <span style={{ fontFamily: FONT_BODY, fontSize: 28, fontWeight: 700, color: '#f8fafc', backgroundColor: 'rgba(255,255,255,0.14)', padding: '8px 22px', borderRadius: 999 }}>
              📍 {item.location}
            </span>
          </div>
          <span style={{ fontFamily: FONT_HEAD, fontSize: 28, fontWeight: 800, color: '#f8fafc', direction: 'ltr' }}>
            {String(index + 1).padStart(2, '0')} / {total}
          </span>
        </div>

        {/* السنة + العنوان */}
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: item.year.length > 6 ? 96 : 132,
            fontWeight: 900,
            color: theme.light,
            lineHeight: 1.12,
            textShadow: '0 8px 28px rgba(0,0,0,0.8)',
            transform: `scale(${interpolate(yearPop, [0, 1], [0.88, 1])})`,
            transformOrigin: 'right center',
          }}
        >
          {item.year}
        </div>
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: 74,
            fontWeight: 800,
            color: '#f8fafc',
            lineHeight: 1.28,
            marginTop: 12,
            marginBottom: 38,
            textShadow: '0 6px 24px rgba(0,0,0,0.85)',
            opacity: textP,
          }}
        >
          {item.title}
        </div>

        {/* بطاقة الشرح الزجاجية (في الجزء العلوي-الأوسط ليبقى المشهد ظاهراً بوضوح تحتها) */}
        <div
          style={{
            backgroundColor: 'rgba(6, 15, 19, 0.72)',
            border: `2.5px solid ${theme.border}`,
            borderRight: `12px solid ${theme.accent}`,
            borderRadius: 34,
            padding: '44px 42px',
            backdropFilter: 'blur(8px)',
            opacity: cardP,
            transform: `translateY(${interpolate(cardP, [0, 1], [32, 0])}px)`,
          }}
        >
          <div style={{ display: 'inline-block', fontFamily: FONT_HEAD, fontSize: 38, fontWeight: 800, color: '#071216', backgroundColor: theme.light, padding: '10px 28px', borderRadius: 16, marginBottom: 24 }}>
            {item.highlight}
          </div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 58, fontWeight: 700, color: '#f8fafc', lineHeight: 1.54 }}>
            {item.desc}
          </div>
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
};

const OutroV2: React.FC = () => (
  <SceneFade duration={OUTRO_DURATION}>
    <EraBackdrop file="era4.jpg" duration={OUTRO_DURATION} />
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', paddingInline: 80, textAlign: 'center', direction: 'rtl' }}>
      <div style={{ fontFamily: FONT_HERITAGE, fontSize: 54, color: '#f0d78c', marginBottom: 22 }}>
        ثبّت التواريخ باختبار تفاعلي
      </div>
      <div style={{ fontFamily: FONT_HEAD, fontSize: 66, fontWeight: 900, color: '#f8fafc', lineHeight: 1.38, textShadow: '0 6px 24px rgba(0,0,0,0.75)' }}>
        بطاقات حفظ · مقالي · اختبارات
        <br />
        تعمل أوفلاين بالكامل
      </div>
      <div style={{ marginTop: 52, fontFamily: FONT_HEAD, fontSize: 32, fontWeight: 700, color: '#071216', backgroundColor: '#f0d78c', borderRadius: 999, padding: '20px 42px', direction: 'ltr' }}>
        mmalaa68-gif.github.io/ottoman-review
      </div>
    </AbsoluteFill>
  </SceneFade>
);

export const OttomanTimelineV2: React.FC = () => (
  <AbsoluteFill>
    <GoogleFonts />
    <Audio src={staticFile('vo.wav')} volume={1} />
    <Sequence from={0} durationInFrames={INTRO_DURATION}><IntroV2 /></Sequence>
    {MILESTONES.map((item, idx) => (
      <Sequence key={item.year} from={item.from} durationInFrames={item.duration}>
        <MilestoneV2 item={item} index={idx} total={MILESTONES.length} />
      </Sequence>
    ))}
    <Sequence from={OUTRO_FROM} durationInFrames={OUTRO_DURATION}><OutroV2 /></Sequence>
  </AbsoluteFill>
);
