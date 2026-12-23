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

const EASE_DOC = Easing.bezier(0.22, 1, 0.36, 1);
const EASE_EXIT = Easing.bezier(0.65, 0, 0.35, 1);

const FONT_HERITAGE = "'Amiri', 'Noto Naskh Arabic', serif";
const FONT_HEAD = "'Alexandria', 'Noto Sans Arabic', system-ui, sans-serif";
const FONT_BODY = "'IBM Plex Sans Arabic', 'Noto Sans Arabic', system-ui, sans-serif";

const COLORS = {
  emeraldDeep: '#0d2e26',
  emeraldMain: '#17483c',
  emeraldSoft: '#226152',
  goldDark: '#8c6928',
  gold: '#c89b3c',
  goldLight: '#f0d793',
  ivory: '#f7f1e3',
  cardBg: 'rgba(250, 245, 232, 0.94)',
  ink: '#1e2622',
  muted: '#4d5c55',
};

interface Branch {
  num: string;
  title: string;
  spouseLabel: string;
  spouse: string;
  childrenLabel: string;
  children: string[];
}

const BRANCHES: Branch[] = [
  {
    num: '01',
    title: 'فرع/ عبد الوهاب علي محمد نور',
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
    title: 'فرع/ المرحوم الأمين علي محمد نور',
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
    title: 'فرع/ محمود علي محمد نور',
    spouseLabel: 'الزوجة',
    spouse: 'عواطف عوض (بنت عمه)',
    childrenLabel: 'البنات',
    children: ['أمنية محمود'],
  },
  {
    num: '04',
    title: 'فرع/ المرحومة نفيسة علي محمد نور',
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
    title: 'فرع/ المرحومة الأستاذة عائشة علي محمد نور',
    spouseLabel: 'الزوج',
    spouse: 'المرحوم / بابكر العطايا',
    childrenLabel: 'الأبناء',
    children: ['الطيب بابكر العطايا'],
  },
  {
    num: '06',
    title: 'فرع/ سيدة علي محمد نور',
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
    title: 'فرع/ المرحومة علوية علي محمد نور',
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
    title: 'فرع/ المرحومة ثريا علي محمد نور',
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
    title: 'فرع/ المرحومة الأستاذة مريم علي محمد نور',
    spouseLabel: 'الزوج',
    spouse: 'عبد الرحمن معلا عجوب',
    childrenLabel: 'الأبناء',
    children: ['محمد عبد الرحمن'],
  },
  {
    num: '10',
    title: 'فرع/ الأستاذة أم سلمة علي محمد نور',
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

const INTRO_FRAMES = 210; // 7 ثوانٍ
const FOUNDERS_FRAMES = 210; // 7 ثوانٍ
const BRANCH_FRAMES = 195; // 6.5 ثانية لكل فرع (الوقت كافٍ ومريح للقراءة)
const OUTRO_FRAMES = 210; // 7 ثوانٍ

export const SHAMBAT_TREE_DURATION =
  INTRO_FRAMES + FOUNDERS_FRAMES + BRANCHES.length * BRANCH_FRAMES + OUTRO_FRAMES; // 2580 فريم = 86 ثانية

const GoogleFontsStyle: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@500;600;700;800&family=Amiri:wght@400;700&family=IBM+Plex+Sans+Arabic:wght@500;600;700&display=swap');
  `}</style>
);

const HeritageBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const pct = (frame / durationInFrames) * 100;
  const glowY = interpolate(frame, [0, durationInFrames], [-60, 140]);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 25%, ${COLORS.emeraldSoft} 0%, ${COLORS.emeraldMain} 48%, ${COLORS.emeraldDeep} 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* هالة ذهبية خافتة */}
      <div
        style={{
          position: 'absolute',
          top: glowY,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 900,
          height: 900,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(240,215,147,0.14) 0%, rgba(200,155,60,0) 68%)',
        }}
      />

      {/* إطار زخرفي مزدوج يحاكي لوحة الشجرة */}
      <div
        style={{
          position: 'absolute',
          inset: 38,
          border: `3px solid ${COLORS.gold}`,
          borderRadius: 34,
          opacity: 0.72,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 52,
          border: `1.5px solid ${COLORS.goldLight}`,
          borderRadius: 26,
          opacity: 0.42,
          pointerEvents: 'none',
        }}
      />

      {/* شريط تقدم علوي */}
      <div
        style={{
          position: 'absolute',
          top: 78,
          left: 88,
          right: 88,
          height: 7,
          borderRadius: 999,
          backgroundColor: 'rgba(255,255,255,0.16)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            borderRadius: 999,
            background: `linear-gradient(90deg, ${COLORS.gold}, ${COLORS.goldLight})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

const SceneFade: React.FC<{ children: React.ReactNode; durationInFrames: number }> = ({
  children,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const enterP = interpolate(frame, [0, 22], [0, 1], {
    easing: EASE_DOC,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitP = interpolate(frame, [durationInFrames - 18, durationInFrames], [0, 1], {
    easing: EASE_EXIT,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        opacity: enterP * (1 - exitP),
        transform: `translate3d(0, ${
          interpolate(enterP, [0, 1], [22, 0]) + interpolate(exitP, [0, 1], [0, -18])
        }px, 0)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const GoldDivider: React.FC<{ width?: number }> = ({ width = 300 }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, margin: '26px 0' }}>
    <div style={{ width: width / 2, height: 2, background: `linear-gradient(90deg, transparent, ${COLORS.gold})` }} />
    <div style={{ width: 14, height: 14, transform: 'rotate(45deg)', backgroundColor: COLORS.gold }} />
    <div style={{ width: width / 2, height: 2, background: `linear-gradient(270deg, transparent, ${COLORS.gold})` }} />
  </div>
);

const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 15, stiffness: 130, mass: 0.9 } });

  return (
    <SceneFade durationInFrames={INTRO_FRAMES}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          paddingInline: 92,
          textAlign: 'center',
          direction: 'rtl',
        }}
      >
        <div
          style={{
            fontFamily: FONT_HEAD,
            fontSize: 32,
            fontWeight: 700,
            color: COLORS.goldLight,
            backgroundColor: 'rgba(200,155,60,0.16)',
            border: `2px solid ${COLORS.gold}`,
            padding: '12px 34px',
            borderRadius: 999,
            marginBottom: 42,
          }}
        >
          سلسلة توثيق ديارات وأسر شمبات العريقة
        </div>

        <div
          style={{
            fontFamily: FONT_HERITAGE,
            fontSize: 52,
            color: COLORS.goldLight,
            marginBottom: 16,
          }}
        >
          شجرة عائلة
        </div>

        <div
          style={{
            fontFamily: FONT_HERITAGE,
            fontSize: 78,
            fontWeight: 700,
            color: COLORS.ivory,
            lineHeight: 1.4,
            transform: `scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
            textShadow: '0 6px 26px rgba(0,0,0,0.5)',
          }}
        >
          المرحوم / علي محمد نور
          <br />
          عبدالله إلياس
        </div>

        <GoldDivider width={340} />

        <div
          style={{
            fontFamily: FONT_BODY,
            fontSize: 36,
            fontWeight: 600,
            color: '#dce8e3',
            lineHeight: 1.75,
          }}
        >
          التاريخ: الجمعة، 31 يوليو 2026
          <br />
          <span style={{ color: COLORS.goldLight }}>إعداد وتوثيق: محمد نورالله الكامل</span>
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
};

const FoundersScene: React.FC = () => (
  <SceneFade durationInFrames={FOUNDERS_FRAMES}>
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        paddingInline: 86,
        textAlign: 'center',
        direction: 'rtl',
      }}
    >
      <div
        style={{
          fontFamily: FONT_HEAD,
          fontSize: 34,
          fontWeight: 800,
          color: COLORS.emeraldDeep,
          background: `linear-gradient(90deg, ${COLORS.gold}, ${COLORS.goldLight})`,
          padding: '12px 38px',
          borderRadius: 999,
          marginBottom: 38,
        }}
      >
        المؤسسان للأسرة · الجيل الأول
      </div>

      <div
        style={{
          width: '100%',
          backgroundColor: COLORS.cardBg,
          border: `3px solid ${COLORS.gold}`,
          borderRadius: 36,
          padding: '54px 44px',
          boxShadow: '0 18px 48px rgba(0,0,0,0.35)',
        }}
      >
        <div style={{ fontFamily: FONT_BODY, fontSize: 32, fontWeight: 700, color: COLORS.muted, marginBottom: 10 }}>
          الوالد
        </div>
        <div style={{ fontFamily: FONT_HERITAGE, fontSize: 60, fontWeight: 700, color: COLORS.emeraldMain, lineHeight: 1.4 }}>
          المرحوم / علي محمد نور
          <br />
          عبدالله إلياس
        </div>

        <GoldDivider width={260} />

        <div style={{ fontFamily: FONT_BODY, fontSize: 32, fontWeight: 700, color: COLORS.muted, marginBottom: 10 }}>
          الوالدة
        </div>
        <div style={{ fontFamily: FONT_HERITAGE, fontSize: 56, fontWeight: 700, color: COLORS.ink, lineHeight: 1.4 }}>
          وديدة طه عبدالله إلياس
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 30, fontWeight: 600, color: COLORS.goldDark, marginTop: 8 }}>
          (بنت عمه)
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          gap: 28,
          marginTop: 42,
        }}
      >
        <div
          style={{
            backgroundColor: 'rgba(200,155,60,0.16)',
            border: `2px solid ${COLORS.gold}`,
            borderRadius: 24,
            padding: '20px 38px',
          }}
        >
          <div style={{ fontFamily: FONT_HEAD, fontSize: 54, fontWeight: 800, color: COLORS.goldLight }}>10</div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 28, fontWeight: 600, color: COLORS.ivory }}>فروع مباركة</div>
        </div>
        <div
          style={{
            backgroundColor: 'rgba(200,155,60,0.16)',
            border: `2px solid ${COLORS.gold}`,
            borderRadius: 24,
            padding: '20px 38px',
          }}
        >
          <div style={{ fontFamily: FONT_HEAD, fontSize: 54, fontWeight: 800, color: COLORS.goldLight }}>47</div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 28, fontWeight: 600, color: COLORS.ivory }}>حفيداً وحفيدةً</div>
        </div>
      </div>
    </AbsoluteFill>
  </SceneFade>
);

const BranchScene: React.FC<{ branch: Branch; index: number }> = ({ branch, index }) => {
  const frame = useCurrentFrame();
  const isTwoCol = branch.children.length >= 4;

  return (
    <SceneFade durationInFrames={BRANCH_FRAMES}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          paddingInline: 76,
          paddingTop: 120,
          paddingBottom: 110,
          direction: 'rtl',
        }}
      >
        {/* ترويسة رقم الفرع */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 26 }}>
          <div
            style={{
              width: 90,
              height: 90,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${COLORS.goldLight} 0%, ${COLORS.gold} 72%, ${COLORS.goldDark} 100%)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT_HEAD,
              fontSize: 40,
              fontWeight: 900,
              color: COLORS.emeraldDeep,
              boxShadow: '0 8px 24px rgba(0,0,0,0.32)',
            }}
          >
            {branch.num}
          </div>
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontSize: 30,
              fontWeight: 700,
              color: COLORS.goldLight,
              direction: 'ltr',
            }}
          >
            {String(index + 1).padStart(2, '0')} / {BRANCHES.length}
          </div>
        </div>

        {/* بطاقة الفرع الرئيسية */}
        <div
          style={{
            backgroundColor: COLORS.cardBg,
            border: `3px solid ${COLORS.gold}`,
            borderRadius: 36,
            padding: '44px 40px',
            boxShadow: '0 18px 46px rgba(0,0,0,0.32)',
          }}
        >
          <div
            style={{
              fontFamily: FONT_HERITAGE,
              fontSize: branch.title.length > 36 ? 48 : 54,
              fontWeight: 700,
              color: COLORS.emeraldMain,
              lineHeight: 1.38,
              textAlign: 'center',
              marginBottom: 18,
            }}
          >
            {branch.title}
          </div>

          <div
            style={{
              backgroundColor: 'rgba(23, 72, 60, 0.08)',
              border: '1.5px solid rgba(200, 155, 60, 0.55)',
              borderRadius: 20,
              padding: '18px 26px',
              textAlign: 'center',
              marginBottom: 30,
            }}
          >
            <span style={{ fontFamily: FONT_BODY, fontSize: 28, fontWeight: 700, color: COLORS.goldDark }}>
              {branch.spouseLabel}:{' '}
            </span>
            <span style={{ fontFamily: FONT_BODY, fontSize: 32, fontWeight: 700, color: COLORS.ink }}>
              {branch.spouse}
            </span>
          </div>

          {/* عنوان الأبناء والبنات */}
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontSize: 28,
              fontWeight: 800,
              color: COLORS.emeraldDeep,
              textAlign: 'center',
              marginBottom: 22,
            }}
          >
            {branch.childrenLabel} ({branch.children.length})
          </div>

          {/* شبكة الأسماء واضحة وكبيرة */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isTwoCol ? '1fr 1fr' : '1fr',
              gap: 16,
            }}
          >
            {branch.children.map((child, idx) => {
              const enterP = interpolate(frame, [20 + idx * 9, 44 + idx * 9], [0, 1], {
                easing: EASE_DOC,
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              const isLastOdd = isTwoCol && branch.children.length % 2 === 1 && idx === branch.children.length - 1;
              return (
                <div
                  key={child}
                  style={{
                    gridColumn: isLastOdd ? '1 / -1' : undefined,
                    backgroundColor: '#fffdf7',
                    border: `2px solid rgba(200, 155, 60, 0.6)`,
                    borderRight: `8px solid ${COLORS.emeraldMain}`,
                    borderRadius: 18,
                    padding: isTwoCol ? '18px 20px' : '26px 28px',
                    textAlign: 'center',
                    fontFamily: FONT_BODY,
                    fontSize: isTwoCol ? 30 : 42,
                    fontWeight: 700,
                    color: COLORS.ink,
                    lineHeight: 1.4,
                    opacity: enterP,
                    transform: `translateY(${interpolate(enterP, [0, 1], [18, 0])}px)`,
                  }}
                >
                  {child}
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
};

const OutroScene: React.FC = () => (
  <SceneFade durationInFrames={OUTRO_FRAMES}>
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        paddingInline: 92,
        textAlign: 'center',
        direction: 'rtl',
      }}
    >
      <div
        style={{
          fontFamily: FONT_HERITAGE,
          fontSize: 64,
          fontWeight: 700,
          color: COLORS.goldLight,
          lineHeight: 1.55,
          textShadow: '0 6px 24px rgba(0,0,0,0.48)',
        }}
      >
        رحم الله من رحل منهم
        <br />
        وبارك في عمر من بقي
      </div>

      <GoldDivider width={320} />

      <div
        style={{
          fontFamily: FONT_HEAD,
          fontSize: 38,
          fontWeight: 700,
          color: COLORS.ivory,
          lineHeight: 1.65,
          marginBottom: 26,
        }}
      >
        شجرة عائلة المرحوم / علي محمد نور عبدالله إلياس
      </div>

      <div
        style={{
          fontFamily: FONT_BODY,
          fontSize: 32,
          fontWeight: 600,
          color: '#dce8e3',
          lineHeight: 1.8,
        }}
      >
        سلسلة توثيق ديارات وأسر شمبات العريقة
        <br />
        إعداد وتوثيق: محمد نورالله الكامل
        <br />
        <span style={{ color: COLORS.goldLight }}>الجمعة، 31 يوليو 2026</span>
      </div>
    </AbsoluteFill>
  </SceneFade>
);

export const ShambatFamilyTree: React.FC = () => (
  <AbsoluteFill>
    <GoogleFontsStyle />
    <HeritageBackground />

    <Sequence from={0} durationInFrames={INTRO_FRAMES}>
      <IntroScene />
    </Sequence>

    <Sequence from={INTRO_FRAMES} durationInFrames={FOUNDERS_FRAMES}>
      <FoundersScene />
    </Sequence>

    {BRANCHES.map((branch, idx) => (
      <Sequence
        key={branch.num}
        from={INTRO_FRAMES + FOUNDERS_FRAMES + idx * BRANCH_FRAMES}
        durationInFrames={BRANCH_FRAMES}
      >
        <BranchScene branch={branch} index={idx} />
      </Sequence>
    ))}

    <Sequence
      from={INTRO_FRAMES + FOUNDERS_FRAMES + BRANCHES.length * BRANCH_FRAMES}
      durationInFrames={OUTRO_FRAMES}
    >
      <OutroScene />
    </Sequence>
  </AbsoluteFill>
);
