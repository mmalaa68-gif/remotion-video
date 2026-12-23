import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const EASE_SHARP = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_OUT = Easing.bezier(0.7, 0, 0.3, 1);

const FONT_SERIF = "'Amiri', 'Noto Naskh Arabic', serif";
const FONT_SANS = "'Alexandria', 'Noto Sans Arabic', system-ui, sans-serif";
const FONT_BODY = "'IBM Plex Sans Arabic', 'Noto Sans Arabic', system-ui, sans-serif";

const C = {
  bgDeep: '#070f1c',
  bgMid: '#0f1f36',
  bgGlow: '#1a385f',
  bronze: '#c8965d',
  goldSoft: '#f2d39b',
  pearl: '#faf6ef',
  slate: '#b4c6dc',
  line: 'rgba(242, 211, 155, 0.36)',
  pillBg: 'rgba(18, 36, 62, 0.78)',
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
    children: ['أيمن عبد الوهاب', 'عمر عبد الوهاب', 'محمد عبد الوهاب', 'تهاني عبد الوهاب', 'أماني عبد الوهاب', 'شمائل عبد الوهاب'],
  },
  {
    num: '02',
    name: 'المرحوم الأمين علي محمد نور',
    spouseLabel: 'الزوجة',
    spouse: 'سعاد بشير عكاشة',
    childrenLabel: 'الأبناء والبنات',
    children: ['مجاهد الأمين', 'ماهر الأمين', 'علي الأمين', 'منهل الأمين', 'رماح الأمين'],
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
    children: ['الشيخ محمد علي', 'المرحوم أحمد محمد علي', 'المرحوم عادل محمد علي', 'هشام محمد علي', 'حاتم محمد علي', 'سلوى محمد علي', 'سلافة محمد علي', 'سهير محمد علي', 'منى محمد علي'],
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
    children: ['المرحوم الطيب سعد', 'الصديق سعد', 'إخلاص سعد', 'وصال سعد', 'طيبة سعد', 'نعمات سعد', 'مها سعد', 'نهلة سعد'],
  },
  {
    num: '07',
    name: 'المرحومة علوية علي محمد نور',
    spouseLabel: 'الزوج',
    spouse: 'المرحوم / شمس الدين عبدالله مالك',
    childrenLabel: 'البنات',
    children: ['المرحومة رشا شمس الدين', 'شذى شمس الدين', 'ندى شمس الدين', 'رندا شمس الدين'],
  },
  {
    num: '08',
    name: 'المرحومة ثريا علي محمد نور',
    spouseLabel: 'الزوج',
    spouse: 'محمد حماد عجوب',
    childrenLabel: 'الأبناء والبنات',
    children: ['مجدي محمد حماد', 'طارق محمد حماد', 'غادة محمد حماد', 'عبير محمد حماد', 'إشراقة محمد حماد', 'أمل محمد حماد', 'صفية محمد حماد'],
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
    children: ['المرحوم مهند عبدالله عوض', 'المرحوم محمد عبدالله عوض', 'ميسون عبدالله عوض', 'ميساء عبدالله عوض', 'هدباء عبدالله عوض'],
  },
];

const INTRO_F = 210;
const FOUNDERS_F = 210;
const BRANCH_F = 210;
const OUTRO_F = 240;
export const SHAMBAT_CINEMA_DURATION =
  INTRO_F + FOUNDERS_F + BRANCHES.length * BRANCH_F + OUTRO_F; // 92 ثانية

const GoogleFonts: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@500;600;700;800&family=Amiri:wght@400;700&family=IBM+Plex+Sans+Arabic:wght@500;600;700&display=swap');
  `}</style>
);

// كشف مقصوص من اليمين إلى اليسار (clip-path Mask Wipe)
const MaskReveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, duration = 26, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [delay, delay + duration], [0, 1], {
    easing: EASE_SHARP,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const clipLeft = (1 - p) * 100;
  return (
    <div
      style={{
        clipPath: `inset(0% 0% 0% ${clipLeft}%)`,
        opacity: p > 0.01 ? 1 : 0,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// حركة طيّ ثلاثي الأبعاد كصفحة سجلّ عائلي (3D Perspective Unfold)
const UnfoldScene: React.FC<{ children: React.ReactNode; duration: number }> = ({
  children,
  duration,
}) => {
  const frame = useCurrentFrame();
  const inP = interpolate(frame, [0, 26], [0, 1], {
    easing: EASE_SHARP,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const outP = interpolate(frame, [duration - 22, duration], [0, 1], {
    easing: EASE_OUT,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const rotX = interpolate(inP, [0, 1], [20, 0]) + interpolate(outP, [0, 1], [0, -14]);
  const scale = interpolate(inP, [0, 1], [0.95, 1]) * interpolate(outP, [0, 1], [1, 0.96]);

  return (
    <AbsoluteFill
      style={{
        perspective: 1400,
        opacity: inP * (1 - outP),
      }}
    >
      <AbsoluteFill
        style={{
          transform: `rotateX(${rotX}deg) scale(${scale})`,
          transformOrigin: '50% 45%',
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// وميض ضوء ذهبي يعبر العنوان (Gold Shimmer Sweep)
const ShimmerBar: React.FC<{ delay?: number }> = ({ delay = 36 }) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [delay, delay + 46], [-120, 120], {
    easing: EASE_SHARP,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const visible = frame >= delay && frame <= delay + 48;
  if (!visible) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: `${x}%`,
        width: '36%',
        background:
          'linear-gradient(105deg, rgba(255,255,255,0) 0%, rgba(242,211,155,0.28) 50%, rgba(255,255,255,0) 100%)',
        pointerEvents: 'none',
      }}
    />
  );
};

const CinemaBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const drift = interpolate(frame, [0, durationInFrames], [-80, 140]);
  const pct = (frame / durationInFrames) * 100;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 22%, ${C.bgGlow} 0%, ${C.bgMid} 44%, ${C.bgDeep} 100%)`,
        overflow: 'hidden',
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(242,211,155,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(242,211,155,0.04) 1px, transparent 1px)',
          backgroundSize: '88px 88px',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: drift,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 880,
          height: 880,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(200,150,93,0.18) 0%, rgba(200,150,93,0) 68%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 54,
          left: 72,
          right: 72,
          height: 6,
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

const IntroCinema: React.FC = () => (
  <UnfoldScene duration={INTRO_F}>
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        paddingInline: 74,
        textAlign: 'center',
        direction: 'rtl',
      }}
    >
      <MaskReveal delay={8} duration={28}>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 32,
            fontWeight: 700,
            color: C.goldSoft,
            marginBottom: 38,
            padding: '12px 32px',
            borderRadius: 999,
            border: `2px solid ${C.line}`,
            backgroundColor: 'rgba(200,150,93,0.12)',
          }}
        >
          توثيق ديارات وأسر شمبات العريقة
        </div>
      </MaskReveal>

      <MaskReveal delay={20} duration={24}>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 58, color: C.slate, marginBottom: 14 }}>
          شجرة عائلة
        </div>
      </MaskReveal>

      <div style={{ position: 'relative', overflow: 'hidden', padding: '8px 16px' }}>
        <MaskReveal delay={30} duration={34}>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 88,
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
        </MaskReveal>
        <ShimmerBar delay={68} />
      </div>

      <MaskReveal delay={58} duration={30}>
        <div
          style={{
            marginTop: 52,
            fontFamily: FONT_BODY,
            fontSize: 40,
            fontWeight: 600,
            color: C.slate,
            lineHeight: 1.8,
          }}
        >
          <span style={{ color: C.goldSoft }}>الجمعة · 31 يوليو 2026</span>
          <br />
          إعداد وتوثيق: محمد نورالله الكامل
        </div>
      </MaskReveal>
    </AbsoluteFill>
  </UnfoldScene>
);

const FoundersCinema: React.FC = () => (
  <UnfoldScene duration={FOUNDERS_F}>
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        paddingInline: 72,
        textAlign: 'center',
        direction: 'rtl',
      }}
    >
      <MaskReveal delay={6} duration={24}>
        <div style={{ fontFamily: FONT_SANS, fontSize: 36, fontWeight: 800, color: C.goldSoft, marginBottom: 44 }}>
          المؤسسان للأسرة · الجيل الأول
        </div>
      </MaskReveal>

      <MaskReveal delay={18} duration={30}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 34, color: C.slate, marginBottom: 10 }}>الوالد</div>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 74, fontWeight: 700, color: C.pearl, lineHeight: 1.36 }}>
          المرحوم / علي محمد نور
          <br />
          عبدالله إلياس
        </div>
      </MaskReveal>

      <div
        style={{
          width: 4,
          height: 82,
          background: `linear-gradient(180deg, ${C.goldSoft}, ${C.bronze})`,
          margin: '32px 0',
          borderRadius: 999,
        }}
      />

      <MaskReveal delay={40} duration={30}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 34, color: C.slate, marginBottom: 10 }}>الوالدة</div>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 70, fontWeight: 700, color: C.goldSoft, lineHeight: 1.36 }}>
          وديدة طه عبدالله إلياس
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 34, color: C.slate, marginTop: 10 }}>(بنت عمه)</div>
      </MaskReveal>

      <MaskReveal delay={68} duration={28}>
        <div style={{ marginTop: 58, display: 'flex', justifyContent: 'center', gap: 72 }}>
          <div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 66, fontWeight: 800, color: C.goldSoft }}>10</div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 32, color: C.slate }}>فروع</div>
          </div>
          <div>
            <div style={{ fontFamily: FONT_SANS, fontSize: 66, fontWeight: 800, color: C.goldSoft }}>47</div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 32, color: C.slate }}>حفيداً وحفيدةً</div>
          </div>
        </div>
      </MaskReveal>
    </AbsoluteFill>
  </UnfoldScene>
);

const BranchCinema: React.FC<{ branch: Branch; index: number }> = ({ branch }) => {
  const isTwoCol = branch.children.length >= 6;
  const childFontSize = branch.children.length >= 8 ? 38 : branch.children.length >= 6 ? 42 : branch.children.length >= 4 ? 50 : 62;

  return (
    <UnfoldScene duration={BRANCH_F}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          paddingInline: 60,
          paddingTop: 90,
          paddingBottom: 110,
          direction: 'rtl',
        }}
      >
        {/* شريط الجذور العلوي */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 22,
            borderBottom: `1.5px solid ${C.line}`,
            marginBottom: 40,
          }}
        >
          <span style={{ fontFamily: FONT_BODY, fontSize: 28, fontWeight: 600, color: C.slate }}>
            علي محمد نور × وديدة طه
          </span>
          <span style={{ fontFamily: FONT_SANS, fontSize: 34, fontWeight: 800, color: C.goldSoft, direction: 'ltr' }}>
            {branch.num} / {BRANCHES.length}
          </span>
        </div>

        {/* رأس الفرع مع وميض ذهبي */}
        <div style={{ position: 'relative', overflow: 'hidden', marginBottom: 20 }}>
          <MaskReveal delay={8} duration={30}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
              <div
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: '50%',
                  border: `3.5px solid ${C.goldSoft}`,
                  backgroundColor: 'rgba(200,150,93,0.16)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONT_SANS,
                  fontSize: 42,
                  fontWeight: 800,
                  color: C.goldSoft,
                  flexShrink: 0,
                }}
              >
                {branch.num}
              </div>
              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: branch.name.length > 26 ? 58 : 68,
                  fontWeight: 700,
                  color: C.pearl,
                  lineHeight: 1.28,
                }}
              >
                {branch.name}
              </div>
            </div>
          </MaskReveal>
          <ShimmerBar delay={34} />
        </div>

        {/* الزوج/الزوجة بخط أكبر وواضح */}
        <MaskReveal delay={20} duration={28}>
          <div
            style={{
              backgroundColor: 'rgba(200,150,93,0.12)',
              border: `1.5px solid ${C.line}`,
              borderRadius: 22,
              padding: '22px 28px',
              marginBottom: 40,
              textAlign: 'center',
              fontFamily: FONT_BODY,
              fontSize: 36,
              fontWeight: 700,
              color: C.pearl,
              lineHeight: 1.48,
            }}
          >
            <span style={{ color: C.goldSoft }}>{branch.spouseLabel}: </span>
            {branch.spouse}
          </div>
        </MaskReveal>

        {/* عنوان الأبناء */}
        <MaskReveal delay={28} duration={24}>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 34,
              fontWeight: 800,
              color: C.goldSoft,
              textAlign: 'center',
              marginBottom: 26,
            }}
          >
            {branch.childrenLabel} ({branch.children.length})
          </div>
        </MaskReveal>

        {/* شبكة الأسماء الكبيرة والمرتبة */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isTwoCol ? '1fr 1fr' : '1fr',
            gap: isTwoCol ? 20 : 24,
          }}
        >
          {branch.children.map((child, idx) => {
            const isLastOdd = isTwoCol && branch.children.length % 2 === 1 && idx === branch.children.length - 1;
            return (
              <MaskReveal
                key={child}
                delay={34 + idx * 8}
                duration={24}
                style={{ gridColumn: isLastOdd ? '1 / -1' : undefined }}
              >
                <div
                  style={{
                    backgroundColor: C.pillBg,
                    border: `2px solid ${C.line}`,
                    borderRight: `10px solid ${C.goldSoft}`,
                    borderRadius: 22,
                    padding: isTwoCol ? '26px 20px' : '32px 30px',
                    textAlign: 'center',
                    fontFamily: FONT_BODY,
                    fontSize: childFontSize,
                    fontWeight: 700,
                    color: C.pearl,
                    lineHeight: 1.35,
                  }}
                >
                  {child}
                </div>
              </MaskReveal>
            );
          })}
        </div>
      </AbsoluteFill>
    </UnfoldScene>
  );
};

const OutroCinema: React.FC = () => (
  <UnfoldScene duration={OUTRO_F}>
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        paddingInline: 76,
        textAlign: 'center',
        direction: 'rtl',
      }}
    >
      <div style={{ position: 'relative', overflow: 'hidden', padding: 12 }}>
        <MaskReveal delay={8} duration={34}>
          <div style={{ fontFamily: FONT_SERIF, fontSize: 78, fontWeight: 700, color: C.goldSoft, lineHeight: 1.55 }}>
            رحم الله من رحل منهم
            <br />
            وبارك في عمر من بقي
          </div>
        </MaskReveal>
        <ShimmerBar delay={44} />
      </div>

      <MaskReveal delay={40} duration={30}>
        <div
          style={{
            marginTop: 50,
            fontFamily: FONT_BODY,
            fontSize: 38,
            fontWeight: 600,
            color: C.pearl,
            lineHeight: 1.85,
          }}
        >
          شجرة عائلة المرحوم / علي محمد نور عبدالله إلياس
          <br />
          <span style={{ color: C.slate }}>سلسلة توثيق ديارات وأسر شمبات العريقة</span>
          <br />
          <span style={{ color: C.goldSoft }}>إعداد وتوثيق: محمد نورالله الكامل</span>
        </div>
      </MaskReveal>
    </AbsoluteFill>
  </UnfoldScene>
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
