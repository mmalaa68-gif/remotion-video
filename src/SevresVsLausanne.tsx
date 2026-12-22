import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const EASE_OUT_EXPO = Easing.bezier(0.22, 1, 0.36, 1);
const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

const COLORS = {
  bgDeep: '#091a1f',
  bgMain: '#0f2930',
  gold: '#c89b3c',
  goldLight: '#e6c56f',
  cream: '#f6f2e9',
  muted: '#b7c7c9',
  sevresAccent: '#d96b52',
  sevresBg: 'rgba(217, 107, 82, 0.12)',
  lausanneAccent: '#3fa382',
  lausanneBg: 'rgba(63, 163, 130, 0.13)',
};

const FONT_STACK =
  "'Cairo', 'Tajawal', 'Noto Sans Arabic', 'Amiri', system-ui, sans-serif";

export const SEVRES_VS_LAUSANNE_DURATION = 1200;

interface CompareSlideData {
  step: string;
  axis: string;
  sevres: string;
  lausanne: string;
}

const SLIDES: CompareSlideData[] = [
  {
    step: '01 / 04',
    axis: 'الظرف والهدف',
    sevres:
      'عُقدت في فرنسا بعد هزيمة تركيا بالحرب العالمية الأولى؛ المرحلة الأولى لتمزيق دولة الخلافة.',
    lausanne:
      'جاءت بديلة لسيفرز وعُقدت مع مصطفى كمال أتاتورك لرفع شأنه بعد حروبه ضد اليونان.',
  },
  {
    step: '02 / 04',
    axis: 'أدرنة وأزمير والأناضول',
    sevres:
      'إعطاء اليونان أدرنة وسيطرتها على منطقة واسعة بساحل آسيا الصغرى (أزمير)، وتقسيم الباقي مناطق نفوذ.',
    lausanne:
      'احتفظت تركيا بالقسطنطينية وشرق تراقيا وأزمير والأناضول.',
  },
  {
    step: '03 / 04',
    axis: 'مضيق البسفور والدردنيل',
    sevres: 'إشراف دول الحلفاء على المضيقين مع نزع السلاح منهما.',
    lausanne: 'حيدة المضايق وحرية المرور خلالها لكل سفن العالم.',
  },
  {
    step: '04 / 04',
    axis: 'البلاد العربية',
    sevres:
      'استقلال الحجاز بزعامة الشريف حسين، ودعم الحماية البريطانية على مصر وتخلي تركيا عن سيادتها عليها.',
    lausanne:
      'تنازل تركيا عن فلسطين وسوريا والعراق والجزيرة العربية، وعن سيادتها الاسمية في مصر والسودان.',
  },
];

const BezierReveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  offsetY?: number;
  offsetX?: number;
  style?: React.CSSProperties;
}> = ({
  children,
  delay = 0,
  duration = 24,
  offsetY = 38,
  offsetX = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [delay, delay + duration], [0, 1], {
    easing: EASE_OUT_EXPO,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const translateY = interpolate(progress, [0, 1], [offsetY, 0]);
  const translateX = interpolate(progress, [0, 1], [offsetX, 0]);

  return (
    <div
      style={{
        opacity: progress,
        transform: `translate3d(${translateX}px, ${translateY}px, 0)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const SceneWrapper: React.FC<{
  children: React.ReactNode;
  durationInFrames: number;
}> = ({ children, durationInFrames }) => {
  const frame = useCurrentFrame();
  const exitStart = durationInFrames - 18;

  const exitProgress = interpolate(frame, [exitStart, durationInFrames], [0, 1], {
    easing: EASE_IN_OUT,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const opacity = interpolate(exitProgress, [0, 1], [1, 0]);
  const translateY = interpolate(exitProgress, [0, 1], [0, -32]);

  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: `translate3d(0, ${translateY}px, 0)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const BackgroundDecor: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const orbY = interpolate(frame, [0, durationInFrames], [-80, 140]);
  const progressWidth = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 18%, #18414b 0%, ${COLORS.bgMain} 52%, ${COLORS.bgDeep} 100%)`,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: orbY,
          right: -180,
          width: 680,
          height: 680,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(200,155,60,0.16) 0%, rgba(200,155,60,0) 70%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: -140,
          left: -180,
          width: 620,
          height: 620,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(63,163,130,0.14) 0%, rgba(63,163,130,0) 70%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 42,
          border: '1.5px solid rgba(200, 155, 60, 0.22)',
          borderRadius: 44,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 68,
          left: 88,
          right: 88,
          height: 6,
          borderRadius: 999,
          backgroundColor: 'rgba(255,255,255,0.12)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressWidth}%`,
            borderRadius: 999,
            background: `linear-gradient(90deg, ${COLORS.gold}, ${COLORS.goldLight})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const lineWidth = interpolate(frame, [26, 62], [0, 320], {
    easing: EASE_OUT_EXPO,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <SceneWrapper durationInFrames={120}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 84px',
          textAlign: 'center',
          direction: 'rtl',
          fontFamily: FONT_STACK,
        }}
      >
        <BezierReveal delay={4} duration={22} offsetY={26}>
          <div
            style={{
              display: 'inline-block',
              padding: '14px 36px',
              borderRadius: 999,
              border: `2px solid ${COLORS.gold}`,
              backgroundColor: 'rgba(200, 155, 60, 0.14)',
              color: COLORS.goldLight,
              fontSize: 32,
              fontWeight: 700,
              marginBottom: 54,
            }}
          >
            سؤال امتحاني متكرر · تاريخ ثالث ثانوي
          </div>
        </BezierReveal>

        <BezierReveal delay={14} duration={26} offsetY={48}>
          <div style={{ fontSize: 78, fontWeight: 800, color: COLORS.cream, lineHeight: 1.35 }}>
            معاهدة <span style={{ color: COLORS.sevresAccent }}>سيفرز</span>
          </div>
        </BezierReveal>

        <BezierReveal delay={24} duration={24} offsetY={24}>
          <div style={{ fontSize: 64, fontWeight: 800, color: COLORS.goldLight, margin: '16px 0' }}>
            ×
          </div>
        </BezierReveal>

        <BezierReveal delay={30} duration={26} offsetY={48}>
          <div style={{ fontSize: 78, fontWeight: 800, color: COLORS.cream, lineHeight: 1.35 }}>
            معاهدة <span style={{ color: COLORS.lausanneAccent }}>لوزان</span>
          </div>
        </BezierReveal>

        <div
          style={{
            width: lineWidth,
            height: 5,
            borderRadius: 999,
            background: `linear-gradient(90deg, ${COLORS.sevresAccent}, ${COLORS.gold}, ${COLORS.lausanneAccent})`,
            margin: '44px 0',
          }}
        />

        <BezierReveal delay={42} duration={24} offsetY={22}>
          <div style={{ fontSize: 38, fontWeight: 600, color: COLORS.muted, lineHeight: 1.5 }}>
            مقارنة مركّزة في ٤ محاور أساسية
            <br />
            1920م — 1923م
          </div>
        </BezierReveal>
      </AbsoluteFill>
    </SceneWrapper>
  );
};

const CompareScene: React.FC<{
  data: CompareSlideData;
  durationInFrames: number;
}> = ({ data, durationInFrames }) => {
  const frame = useCurrentFrame();
  const barWidth = interpolate(frame, [10, 44], [0, 180], {
    easing: EASE_OUT_EXPO,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <SceneWrapper durationInFrames={durationInFrames}>
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          padding: '120px 76px 140px',
          direction: 'rtl',
          fontFamily: FONT_STACK,
        }}
      >
        <BezierReveal delay={2} duration={20} offsetY={24}>
          <div style={{ color: COLORS.goldLight, fontSize: 30, fontWeight: 700, marginBottom: 14 }}>
            المحور {data.step}
          </div>
        </BezierReveal>

        <BezierReveal delay={8} duration={24} offsetY={32}>
          <div style={{ color: COLORS.cream, fontSize: 64, fontWeight: 800, lineHeight: 1.3, marginBottom: 20 }}>
            {data.axis}
          </div>
        </BezierReveal>

        <div
          style={{
            width: barWidth,
            height: 6,
            borderRadius: 999,
            backgroundColor: COLORS.gold,
            marginBottom: 56,
          }}
        />

        <BezierReveal delay={18} duration={28} offsetX={70} offsetY={0}>
          <div
            style={{
              backgroundColor: COLORS.sevresBg,
              border: '2px solid rgba(217, 107, 82, 0.52)',
              borderRight: `12px solid ${COLORS.sevresAccent}`,
              borderRadius: 34,
              padding: '44px 44px',
              marginBottom: 40,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
              <span style={{ color: '#ff9b85', fontSize: 38, fontWeight: 800 }}>معاهدة سيفرز</span>
              <span
                style={{
                  color: COLORS.cream,
                  backgroundColor: 'rgba(217, 107, 82, 0.3)',
                  padding: '8px 24px',
                  borderRadius: 999,
                  fontSize: 28,
                  fontWeight: 700,
                }}
              >
                أغسطس 1920م
              </span>
            </div>
            <div style={{ color: COLORS.cream, fontSize: 42, fontWeight: 600, lineHeight: 1.62 }}>
              {data.sevres}
            </div>
          </div>
        </BezierReveal>

        <BezierReveal delay={40} duration={28} offsetX={-70} offsetY={0}>
          <div
            style={{
              backgroundColor: COLORS.lausanneBg,
              border: '2px solid rgba(63, 163, 130, 0.52)',
              borderRight: `12px solid ${COLORS.lausanneAccent}`,
              borderRadius: 34,
              padding: '44px 44px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
              <span style={{ color: '#7fe0be', fontSize: 38, fontWeight: 800 }}>معاهدة لوزان</span>
              <span
                style={{
                  color: COLORS.cream,
                  backgroundColor: 'rgba(63, 163, 130, 0.3)',
                  padding: '8px 24px',
                  borderRadius: 999,
                  fontSize: 28,
                  fontWeight: 700,
                }}
              >
                1923م
              </span>
            </div>
            <div style={{ color: COLORS.cream, fontSize: 42, fontWeight: 600, lineHeight: 1.62 }}>
              {data.lausanne}
            </div>
          </div>
        </BezierReveal>
      </AbsoluteFill>
    </SceneWrapper>
  );
};

const OutroScene: React.FC = () => (
  <SceneWrapper durationInFrames={210}>
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: '0 80px',
        textAlign: 'center',
        direction: 'rtl',
        fontFamily: FONT_STACK,
      }}
    >
      <BezierReveal delay={8} duration={24} offsetY={30}>
        <div style={{ color: COLORS.goldLight, fontSize: 34, fontWeight: 700, marginBottom: 28 }}>
          راجع الوحدة كاملة بدون إنترنت
        </div>
      </BezierReveal>
      <BezierReveal delay={18} duration={26} offsetY={40}>
        <div style={{ color: COLORS.cream, fontSize: 64, fontWeight: 800, lineHeight: 1.4, marginBottom: 44 }}>
          الخط الزمني · البطاقات
          <br />
          الأسئلة المقالية · الاختبار
        </div>
      </BezierReveal>
      <BezierReveal delay={32} duration={26} offsetY={32}>
        <div
          style={{
            backgroundColor: 'rgba(200, 155, 60, 0.16)',
            border: `2.5px solid ${COLORS.gold}`,
            borderRadius: 28,
            padding: '28px 42px',
            direction: 'ltr',
            color: COLORS.goldLight,
            fontSize: 34,
            fontWeight: 700,
            marginBottom: 44,
          }}
        >
          mmalaa68-gif.github.io/ottoman-review
        </div>
      </BezierReveal>
      <BezierReveal delay={46} duration={22} offsetY={20}>
        <div style={{ color: COLORS.muted, fontSize: 34, fontWeight: 600 }}>
          دولة الخلافة العثمانية · تاريخ ثالث ثانوي
        </div>
      </BezierReveal>
    </AbsoluteFill>
  </SceneWrapper>
);

export const SevresVsLausanne: React.FC = () => (
  <AbsoluteFill>
    <BackgroundDecor />
    <Sequence from={0} durationInFrames={120}>
      <IntroScene />
    </Sequence>
    <Sequence from={120} durationInFrames={210}>
      <CompareScene data={SLIDES[0]} durationInFrames={210} />
    </Sequence>
    <Sequence from={330} durationInFrames={225}>
      <CompareScene data={SLIDES[1]} durationInFrames={225} />
    </Sequence>
    <Sequence from={555} durationInFrames={210}>
      <CompareScene data={SLIDES[2]} durationInFrames={210} />
    </Sequence>
    <Sequence from={765} durationInFrames={225}>
      <CompareScene data={SLIDES[3]} durationInFrames={225} />
    </Sequence>
    <Sequence from={990} durationInFrames={210}>
      <OutroScene />
    </Sequence>
  </AbsoluteFill>
);
