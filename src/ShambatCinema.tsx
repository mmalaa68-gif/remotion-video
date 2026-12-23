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

const EASE_CINE = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_OUT = Easing.bezier(0.65, 0, 0.35, 1);

const FONT_SERIF = "'Amiri', 'Noto Naskh Arabic', serif";
const FONT_SANS = "'Alexandria', 'Noto Sans Arabic', system-ui, sans-serif";
const FONT_BODY = "'IBM Plex Sans Arabic', 'Noto Sans Arabic', system-ui, sans-serif";

const C = {
  bgDeep: '#070f1c',
  bgMid: '#0f1f36',
  bgGlow: '#183254',
  bronze: '#c8965d',
  goldSoft: '#f0cfa0',
  pearl: '#f5f2eb',
  slate: '#9db1c9',
  line: 'rgba(240, 207, 160, 0.34)',
};

interface Branch {
  num: string;
  name: string;
  spouseLabel: string;
  spouse: string;
  childrenLabel: string;
  children: string[];
}

const BRANCHES: Branch[] = [
  {
    num: '01',
    name: 'عبد الوهاب علي محمد نور',
    spouseLabel: 'الزوجة',
    spouse: 'المرحومة / الروضة عوض محمد نور (بنت عمه)',
    childrenLabel: 'الأبناء والبنات',
    children: [
      'أيمن عبد الوهاب',
      'عمر عبد الوهاب',
      'محمد عبد الوهاب',
      'تهاني عبد الوهاب',
      'أماني عبد الوهاب',
      'شمائل عبد الوهاب',
    ],
  },
  {
    num: '02',
    name: 'المرحوم الأمين علي محمد نور',
    spouseLabel: 'الزوجة',
    spouse: 'سعاد بشير عكاشة',
    childrenLabel: 'الأبناء والبنات',
    children: [
      'مجاهد الأمين',
      'ماهر الأمين',
      'علي الأمين',
      'منهل الأمين',
      'رماح الأمين',
    ],
  },
  {
    num: '03',
    name: 'محمود علي محمد نور',
    spouseLabel: 'الزوجة',
    spouse: 'عواطف عوض (بنت عمه)',
    childrenLabel: 'البنات',
    children: ['أمنية محمود'],
  },
  {
    num: '04',
    name: 'المرحومة نفيسة علي محمد نور',
    spouseLabel: 'الزوج',
    spouse: 'محمد علي فضل الله (ابن عمتها)',
    childrenLabel: 'الأبناء والبنات',
    children: [
      'الشيخ محمد علي',
      'المرحوم أحمد محمد علي',
      'المرحوم عادل محمد علي',
      'هشام محمد علي',
      'حاتم محمد علي',
      'سلوى محمد علي',
      'سلافة محمد علي',
      'سهير محمد علي',
      'منى محمد علي',
    ],
  },
  {
    num: '05',
    name: 'المرحومة الأستاذة عائشة علي محمد نور',
    spouseLabel: 'الزوج',
    spouse: 'المرحوم / بابكر العطايا',
    childrenLabel: 'الأبناء',
    children: ['الطيب بابكر العطايا'],
  },
  {
    num: '06',
    name: 'سيدة علي محمد نور',
    spouseLabel: 'الزوج',
    spouse: 'سعد علي منصور',
    childrenLabel: 'الأبناء والبنات',
    children: [
      'المرحوم الطيب سعد',
      'الصديق سعد',
      'إخلاص سعد',
      'وصال سعد',
      'طيبة سعد',
      'نعمات سعد',
      'مها سعد',
      'نهلة سعد',
    ],
  },
  {
    num: '07',
    name: 'المرحومة علوية علي محمد نور',
    spouseLabel: 'الزوج',
    spouse: 'المرحوم / شمس الدين عبدالله مالك',
    childrenLabel: 'البنات',
    children: [
      'المرحومة رشا شمس الدين',
      'شذى شمس الدين',
      'ندى شمس الدين',
      'رندا شمس الدين',
    ],
  },
  {
    num: '08',
    name: 'المرحومة ثريا علي محمد نور',
    spouseLabel: 'الزوج',
    spouse: 'محمد حماد عجوب',
    childrenLabel: 'الأبناء والبنات',
    children: [
      'مجدي محمد حماد',
      'طارق محمد حماد',
      'غادة محمد حماد',
      'عبير محمد حماد',
      'إشراقة محمد حماد',
      'أمل محمد حماد',
      'صفية محمد حماد',
    ],
  },
  {
    num: '09',
    name: 'المرحومة الأستاذة مريم علي محمد نور',
    spouseLabel: 'الزوج',
    spouse: 'عبد الرحمن معلا عجوب',
    childrenLabel: 'الأبناء',
    children: ['محمد عبد الرحمن'],
  },
  {
    num: '10',
    name: 'الأستاذة أم سلمة علي محمد نور',
    spouseLabel: 'الزوج',
    spouse: 'عبدالله عوض محمد نور (ابن عمها)',
    childrenLabel: 'الأبناء والبنات',
    children: [
      'المرحوم مهند عبدالله عوض',
      'المرحوم محمد عبدالله عوض',
      'ميسون عبدالله عوض',
      'ميساء عبدالله عوض',
      'هدباء عبدالله عوض',
    ],
  },
];

const INTRO_F = 210; // 7s
const FOUNDERS_F = 210; // 7s
const BRANCH_F = 210; // 7s لكل فرع
const OUTRO_F = 240; // 8s
export const SHAMBAT_CINEMA_DURATION =
  INTRO_F + FOUNDERS_F + BRANCHES.length * BRANCH_F + OUTRO_F; // 2760 فريم = 92 ثانية

const GoogleFonts: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@400;600;700;800&family=Amiri:wght@400;700&family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap');
  `}</style>
);

const CinemaBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const drift = interpolate(frame, [0, durationInFrames], [-80, 120]);
  const pct = (frame / durationInFrames) * 100;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 18%, ${C.bgGlow} 0%, ${C.bgMid} 42%, ${C.bgDeep} 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* خطوط شبكة معمارية شديدة الخفوت */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(240,207,160,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(240,207,160,0.035) 1px, transparent 1px)',
          backgroundSize: '96px 96px',
        }}
      />
      {/* هالة برونزية ناعمة متحركة */}
      <div
        style={{
          position: 'absolute',
          top: drift,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 820,
          height: 820,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(200,150,93,0.16) 0%, rgba(200,150,93,0) 68%)',
        }}
      />
      {/* خط تقدم سفلي نحيف جداً بأسلوب الوثائقيات */}
      <div
        style={{
          position: 'absolute',
          bottom: 58,
          left: 82,
          right: 82,
          height: 4,
          backgroundColor: 'rgba(255,255,255,0.12)',
          borderRadius: 999,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${C.bronze}, ${C.goldSoft})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

const CineTransition: React.FC<{ children: React.ReactNode; duration: number }> = ({
  children,
  duration,
}) => {
  const frame = useCurrentFrame();
  const inP = interpolate(frame, [0, 26], [0, 1], { easing: EASE_CINE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const outP = interpolate(frame, [duration - 22, duration], [0, 1], { easing: EASE_OUT, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        opacity: inP * (1 - outP),
        transform: `scale(${interpolate(inP, [0, 1], [1.03, 1]) * interpolate(outP, [0, 1], [1, 0.97])})`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const IntroCinema: React.FC = () => {
  const frame = useCurrentFrame();
  const lineP = interpolate(frame, [18, 62], [0, 1], { easing: EASE_CINE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <CineTransition duration={INTRO_F}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          paddingInline: 86,
          textAlign: 'center',
          direction: 'rtl',
        }}
      >
        <div style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: C.goldSoft, letterSpacing: 2, marginBottom: 42 }}>
          وثائقي توثيق الأنساب · شمبات العريقة
        </div>

        <div style={{ fontFamily: FONT_SERIF, fontSize: 52, color: C.slate, marginBottom: 14 }}>
          شجرة عائلة
        </div>

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 82,
            fontWeight: 700,
            color: C.pearl,
            lineHeight: 1.38,
            textShadow: '0 8px 34px rgba(0,0,0,0.55)',
          }}
        >
          المرحوم / علي محمد نور
          <br />
          عبدالله إلياس
        </div>

        <div
          style={{
            width: 380 * lineP,
            height: 2,
            background: `linear-gradient(90deg, transparent, ${C.goldSoft}, transparent)`,
            margin: '44px 0',
          }}
        />

        <div style={{ fontFamily: FONT_BODY, fontSize: 34, fontWeight: 600, color: C.slate, lineHeight: 1.8 }}>
          سلسلة توثيق ديارات وأسر شمبات العريقة
          <br />
          <span style={{ color: C.goldSoft }}>الجمعة · 31 يوليو 2026</span>
          <br />
          إعداد وتوثيق: محمد نورالله الكامل
        </div>
      </AbsoluteFill>
    </CineTransition>
  );
};

const FoundersCinema: React.FC = () => {
  const frame = useCurrentFrame();
  const stemP = interpolate(frame, [20, 65], [0, 1], { easing: EASE_CINE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <CineTransition duration={FOUNDERS_F}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          paddingInline: 88,
          textAlign: 'center',
          direction: 'rtl',
        }}
      >
        <div style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 700, color: C.goldSoft, marginBottom: 46 }}>
          الجذور · المؤسسان للأسرة (الجيل الأول)
        </div>

        <div style={{ fontFamily: FONT_BODY, fontSize: 28, color: C.slate, marginBottom: 8 }}>الوالد</div>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 66, fontWeight: 700, color: C.pearl, lineHeight: 1.38 }}>
          المرحوم / علي محمد نور
          <br />
          عبدالله إلياس
        </div>

        {/* رابط عمودي ضوئي يرمز لصلة القرابة وتأسيس الأسرة */}
        <div
          style={{
            width: 3,
            height: 92 * stemP,
            background: `linear-gradient(180deg, ${C.goldSoft}, ${C.bronze})`,
            margin: '28px 0',
            borderRadius: 999,
            boxShadow: `0 0 18px ${C.bronze}`,
          }}
        />

        <div style={{ fontFamily: FONT_BODY, fontSize: 28, color: C.slate, marginBottom: 8 }}>الوالدة</div>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 62, fontWeight: 700, color: C.goldSoft, lineHeight: 1.38 }}>
          وديدة طه عبدالله إلياس
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 30, color: C.slate, marginTop: 8 }}>
          (بنت عمه)
        </div>

        <div
          style={{
            marginTop: 58,
            paddingTop: 32,
            borderTop: `1px solid ${C.line}`,
            width: '80%',
            display: 'flex',
            justifyContent: 'center',
            gap: 64,
          }}
        >
          <div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 56, fontWeight: 800, color: C.goldSoft }}>10</div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 28, color: C.slate }}>فروع</div>
          </div>
          <div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 56, fontWeight: 800, color: C.goldSoft }}>47</div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 28, color: C.slate }}>حفيداً وحفيدةً</div>
          </div>
        </div>
      </AbsoluteFill>
    </CineTransition>
  );
};

const BranchCinema: React.FC<{ branch: Branch; index: number }> = ({ branch, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const nodePop = spring({ frame, fps, config: { damping: 14, stiffness: 140, mass: 0.8 } });
  const stemP = interpolate(frame, [14, 52], [0, 1], { easing: EASE_CINE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const isDense = branch.children.length >= 6;

  return (
    <CineTransition duration={BRANCH_F}>
      <AbsoluteFill
        style={{
          padding: '108px 78px 110px',
          direction: 'rtl',
          justifyContent: 'flex-start',
        }}
      >
        {/* شريط علوي ثابت يربط كل فرع بالجيل الأول */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 24,
            borderBottom: `1px solid ${C.line}`,
            marginBottom: 46,
          }}
        >
          <span style={{ fontFamily: FONT_BODY, fontSize: 26, fontWeight: 600, color: C.slate }}>
            علي محمد نور × وديدة طه
          </span>
          <span style={{ fontFamily: FONT_SANS, fontSize: 28, fontWeight: 700, color: C.goldSoft, direction: 'ltr' }}>
            {branch.num} / {BRANCHES.length}
          </span>
        </div>

        {/* عقدة الفرع الرئيسية */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 28, marginBottom: 18 }}>
          <div
            style={{
              width: 92,
              height: 92,
              borderRadius: '50%',
              border: `3px solid ${C.goldSoft}`,
              backgroundColor: 'rgba(200,150,93,0.14)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT_SANS,
              fontSize: 38,
              fontWeight: 800,
              color: C.goldSoft,
              flexShrink: 0,
              transform: `scale(${interpolate(nodePop, [0, 1], [0.75, 1])})`,
              boxShadow: '0 0 28px rgba(240,207,160,0.22)',
            }}
          >
            {branch.num}
          </div>
          <div style={{ fontFamily: FONT_SERIF, fontSize: branch.name.length > 26 ? 50 : 58, fontWeight: 700, color: C.pearl, lineHeight: 1.32 }}>
            {branch.name}
          </div>
        </div>

        {/* الزوج/الزوجة */}
        <div
          style={{
            marginRight: 120,
            marginBottom: 42,
            fontFamily: FONT_BODY,
            fontSize: 32,
            color: C.slate,
            lineHeight: 1.5,
          }}
        >
          <span style={{ color: C.goldSoft, fontWeight: 700 }}>{branch.spouseLabel}: </span>
          {branch.spouse}
        </div>

        {/* خط شجري عمودي مضيء يتفرّع منه الأبناء */}
        <div style={{ position: 'relative', marginRight: 44, paddingRight: 64 }}>
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              width: 3,
              height: `${stemP * 100}%`,
              background: `linear-gradient(180deg, ${C.goldSoft}, rgba(200,150,93,0.35))`,
              borderRadius: 999,
            }}
          />

          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 28,
              fontWeight: 700,
              color: C.goldSoft,
              marginBottom: 28,
            }}
          >
            {branch.childrenLabel} · {branch.children.length}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: isDense ? 22 : 34 }}>
            {branch.children.map((child, idx) => {
              const p = interpolate(frame, [20 + idx * 10, 44 + idx * 10], [0, 1], {
                easing: EASE_CINE,
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              return (
                <div
                  key={child}
                  style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    opacity: p,
                    transform: `translateX(${interpolate(p, [0, 1], [32, 0])}px)`,
                  }}
                >
                  {/* وصلة أفقية دقيقة من العمود إلى الاسم */}
                  <div
                    style={{
                      position: 'absolute',
                      right: -64,
                      top: '50%',
                      width: 48,
                      height: 2,
                      backgroundColor: C.goldSoft,
                      opacity: 0.7,
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      right: -18,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      backgroundColor: C.goldSoft,
                      boxShadow: `0 0 14px ${C.bronze}`,
                    }}
                  />
                  <div
                    style={{
                      fontFamily: FONT_BODY,
                      fontSize: isDense ? 44 : 52,
                      fontWeight: 700,
                      color: C.pearl,
                      lineHeight: 1.32,
                      paddingRight: 16,
                    }}
                  >
                    {child}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </CineTransition>
  );
};

const OutroCinema: React.FC = () => (
  <CineTransition duration={OUTRO_F}>
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        paddingInline: 90,
        textAlign: 'center',
        direction: 'rtl',
      }}
    >
      <div style={{ fontFamily: FONT_SERIF, fontSize: 68, fontWeight: 700, color: C.goldSoft, lineHeight: 1.55 }}>
        رحم الله من رحل منهم
        <br />
        وبارك في عمر من بقي
      </div>
      <div style={{ width: 240, height: 2, background: `linear-gradient(90deg, transparent, ${C.goldSoft}, transparent)`, margin: '44px 0' }} />
      <div style={{ fontFamily: FONT_BODY, fontSize: 34, fontWeight: 600, color: C.pearl, lineHeight: 1.8 }}>
        شجرة عائلة المرحوم / علي محمد نور عبدالله إلياس
        <br />
        <span style={{ color: C.slate }}>سلسلة توثيق ديارات وأسر شمبات العريقة</span>
        <br />
        <span style={{ color: C.goldSoft }}>إعداد وتوثيق: محمد نورالله الكامل</span>
      </div>
    </AbsoluteFill>
  </CineTransition>
);

export const ShambatCinema: React.FC = () => (
  <AbsoluteFill>
    <GoogleFonts />
    <CinemaBackdrop />

    <Sequence from={0} durationInFrames={INTRO_F}>
      <IntroCinema />
    </Sequence>

    <Sequence from={INTRO_F} durationInFrames={FOUNDERS_F}>
      <FoundersCinema />
    </Sequence>

    {BRANCHES.map((branch, idx) => (
      <Sequence
        key={branch.num}
        from={INTRO_F + FOUNDERS_F + idx * BRANCH_F}
        durationInFrames={BRANCH_F}
      >
        <BranchCinema branch={branch} index={idx} />
      </Sequence>
    ))}

    <Sequence from={INTRO_F + FOUNDERS_F + BRANCHES.length * BRANCH_F} durationInFrames={OUTRO_F}>
      <OutroCinema />
    </Sequence>
  </AbsoluteFill>
);
