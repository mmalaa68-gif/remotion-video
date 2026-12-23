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
import { GARMASIS_BGM_FILE, HAS_GARMASIS_BGM } from './garmasis-config';

const EASE_PAPER = Easing.bezier(0.22, 0.61, 0.36, 1);
const EASE_CURTAIN = Easing.bezier(0.65, 0, 0.35, 1);

const FONT_CALLIGRAPHY = "'Amiri', 'Noto Naskh Arabic', serif";
const FONT_CLEAN = "'Alexandria', 'IBM Plex Sans Arabic', 'Noto Sans Arabic', sans-serif";

const CRIMSON_DEEP = '#3c0b13';
const CRIMSON_MID = '#6e1824';
const GOLD_DARK = '#8b6524';
const GOLD_MID = '#c6a15b';
const GOLD_LIGHT = '#f2d994';
const INK = '#2b1b14';
const MUTED = '#664a3e';

export const GARMASIS_INVITE_DURATION = 900; // 30 ثانية @ 30fps

// ذرات دخون/بخور ذهبي تصعد بهدوء من الأسفل
const INCENSE = Array.from({ length: 24 }, (_, i) => ({
  x: ((i * 67 + 17) % 88) + 6,
  y: ((i * 43 + 13) % 90) + 5,
  size: (i % 4) * 3 + 4,
  speed: 0.3 + (i % 5) * 0.14,
  opacity: 0.18 + (i % 4) * 0.1,
  phase: i * 0.85,
}));

const GoogleFontsStyle: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@500;600;700;800&family=Amiri:wght@400;700&display=swap');
  `}</style>
);

const IncenseDust: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {INCENSE.map((p, i) => {
        const yPos = (p.y - frame * 0.055 * p.speed + 100) % 100;
        const xDrift = Math.sin(frame * 0.025 + p.phase) * 14;
        const glow = 0.6 + 0.4 * Math.sin(frame * 0.045 + p.phase);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${p.x}%`,
              top: `${yPos}%`,
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${GOLD_LIGHT} 0%, rgba(198,161,91,0) 72%)`,
              opacity: p.opacity * glow,
              transform: `translateX(${xDrift}px)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// فاصل مستوحى من مثلثات القرمصيص وخرز اليُسْر (أسود وذهبي)
const JirtigDivider: React.FC<{ width?: number; delay?: number }> = ({
  width = 360,
  delay = 8,
}) => {
  const frame = useCurrentFrame();
  const drawP = interpolate(frame, [delay, delay + 40], [0, 1], {
    easing: EASE_PAPER,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div style={{ display: 'flex', justifyContent: 'center', margin: '26px 0' }}>
      <svg width={width} height={42} viewBox="0 0 360 42" fill="none">
        <path
          d="M12 21 H142 M218 21 H348"
          stroke={GOLD_MID}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeDasharray={140}
          strokeDashoffset={140 * (1 - drawP)}
        />
        {/* معيّن قرمصيص وسطي */}
        <polygon
          points="180,6 196,21 180,36 164,21"
          fill={CRIMSON_MID}
          stroke={GOLD_MID}
          strokeWidth={2.2}
          opacity={drawP}
        />
        <circle cx={180} cy={21} r={4} fill={GOLD_LIGHT} opacity={drawP} />
        {/* خرزات يسر سوداء وذهبية صغيرة */}
        <circle cx={152} cy={21} r={4} fill={INK} opacity={drawP} />
        <circle cx={208} cy={21} r={4} fill={INK} opacity={drawP} />
        <circle cx={136} cy={21} r={2.8} fill={GOLD_DARK} opacity={drawP} />
        <circle cx={224} cy={21} r={2.8} fill={GOLD_DARK} opacity={drawP} />
      </svg>
    </div>
  );
};

// ستارة القرمصيص العنابية والذهبية مع ختم الهلال الذهبي (الجرتق)
const GarmasisCurtain: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sealPop = spring({ frame, fps, config: { damping: 14, stiffness: 120, mass: 0.9 } });
  const sealFade = interpolate(frame, [50, 70], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const openP = interpolate(frame, [60, 136], [0, 1], { easing: EASE_CURTAIN, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  if (frame > 144) return null;

  const Panel: React.FC<{ side: 'left' | 'right' }> = ({ side }) => {
    const isLeft = side === 'left';
    const tx = interpolate(openP, [0, 1], [0, isLeft ? -104 : 104]);
    return (
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          [isLeft ? 'left' : 'right']: 0,
          width: '50.2%',
          background: `linear-gradient(${isLeft ? '135deg' : '225deg'}, ${CRIMSON_MID} 0%, ${CRIMSON_DEEP} 100%)`,
          borderRight: isLeft ? `5px solid ${GOLD_MID}` : 'none',
          borderLeft: !isLeft ? `5px solid ${GOLD_MID}` : 'none',
          boxShadow: isLeft ? '18px 0 60px rgba(0,0,0,0.52)' : '-18px 0 60px rgba(0,0,0,0.52)',
          transform: `translateX(${tx}%)`,
          overflow: 'hidden',
        }}
      >
        {/* خطوط ذهبية طولية مستوحاة من نسيج القرمصيص */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            [isLeft ? 'right' : 'left']: 24,
            width: 3,
            backgroundColor: GOLD_LIGHT,
            opacity: 0.55,
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            [isLeft ? 'right' : 'left']: 40,
            width: 1.5,
            backgroundColor: GOLD_MID,
            opacity: 0.35,
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 84,
            bottom: 84,
            [isLeft ? 'left' : 'right']: 44,
            [isLeft ? 'right' : 'left']: 64,
            border: '1.8px solid rgba(242,217,148,0.4)',
            borderRadius: 24,
          }}
        />
      </div>
    );
  };

  return (
    <AbsoluteFill style={{ zIndex: 20, pointerEvents: 'none' }}>
      <Panel side="left" />
      <Panel side="right" />

      {/* ختم الهلال الذهبي في منتصف الستارة (رمز النور والبركة في الجرتق) */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          opacity: sealFade,
          transform: `scale(${interpolate(sealPop, [0, 1], [0.72, 1])})`,
        }}
      >
        <div
          style={{
            width: 246,
            height: 246,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${GOLD_LIGHT} 0%, ${GOLD_MID} 68%, ${GOLD_DARK} 100%)`,
            boxShadow: '0 0 70px rgba(242,217,148,0.52), inset 0 0 24px rgba(255,255,255,0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          {/* هلال الجرتق الذهبي */}
          <svg width={180} height={180} viewBox="0 0 120 120" fill="none">
            <circle cx={60} cy={60} r={52} stroke={CRIMSON_DEEP} strokeWidth={2} strokeDasharray="6 6" opacity={0.55} />
            <path
              d="M68 18 A40 40 0 1 0 98 84 A32 32 0 1 1 68 18 Z"
              fill={CRIMSON_DEEP}
              opacity={0.18}
            />
          </svg>
          <div
            style={{
              position: 'absolute',
              fontFamily: FONT_CALLIGRAPHY,
              fontSize: 48,
              fontWeight: 700,
              color: CRIMSON_DEEP,
            }}
          >
            أ &amp; م
          </div>
        </div>
        <div
          style={{
            marginTop: 42,
            fontFamily: FONT_CALLIGRAPHY,
            fontSize: 48,
            color: GOLD_LIGHT,
            textShadow: '0 4px 18px rgba(0,0,0,0.6)',
          }}
        >
          بالعديل والزين
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SceneFade: React.FC<{ children: React.ReactNode; durationInFrames: number }> = ({
  children,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const enterP = interpolate(frame, [0, 28], [0, 1], { easing: EASE_PAPER, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const exitP = interpolate(frame, [durationInFrames - 22, durationInFrames], [0, 1], { easing: EASE_CURTAIN, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        opacity: enterP * (1 - exitP),
        transform: `translate3d(0, ${interpolate(enterP, [0, 1], [22, 0]) + interpolate(exitP, [0, 1], [0, -18])}px, 0)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const SudaneseGarmasisInvite: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const camScale = interpolate(frame, [0, durationInFrames], [1.0, 1.06], { easing: EASE_PAPER, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const bgmVolume = interpolate(frame, [0, 35, durationInFrames - 80, durationInFrames], [0, 0.44, 0.44, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const namesFrame = Math.max(0, frame - 405);
  const namePop = spring({ frame: namesFrame, fps, config: { damping: 16, stiffness: 115, mass: 0.9 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#faf4e8', overflow: 'hidden', direction: 'rtl' }}>
      <GoogleFontsStyle />

      <Img
        src={staticFile('garmasis-bg.jpg')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${camScale})`,
          transformOrigin: 'center center',
        }}
      />

      <IncenseDust />

      {HAS_GARMASIS_BGM && GARMASIS_BGM_FILE && (
        <Audio src={staticFile(GARMASIS_BGM_FILE)} volume={bgmVolume} />
      )}

      {/* المشهد 1: البسملة والآية الكريمة */}
      <Sequence from={96} durationInFrames={174}>
        <SceneFade durationInFrames={174}>
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', paddingInline: 140, textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_CALLIGRAPHY, fontSize: 64, fontWeight: 700, color: CRIMSON_MID, marginBottom: 14 }}>
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </div>
            <JirtigDivider width={340} delay={12} />
            <div style={{ fontFamily: FONT_CALLIGRAPHY, fontSize: 50, color: INK, lineHeight: 1.9 }}>
              ﴿ وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم
              <br />
              مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا ﴾
            </div>
          </AbsoluteFill>
        </SceneFade>
      </Sequence>

      {/* المشهد 2: نص الدعوة السودانية الأصيلة */}
      <Sequence from={270} durationInFrames={135}>
        <SceneFade durationInFrames={135}>
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', paddingInline: 135, textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_CALLIGRAPHY, fontSize: 62, fontWeight: 700, color: CRIMSON_MID, lineHeight: 1.65 }}>
              بالعديل والزين
              <br />
              تكتمل فرحتنا بحضوركم
            </div>
            <JirtigDivider width={320} delay={10} />
            <div style={{ fontFamily: FONT_CLEAN, fontSize: 42, fontWeight: 600, color: INK, lineHeight: 1.8 }}>
              بكل مشاعر الود والسرور
              <br />
              نتشرف بدعوتكم لحضور
              <br />
              <span style={{ color: CRIMSON_MID, fontWeight: 800 }}>حفل زفاف</span>
            </div>
          </AbsoluteFill>
        </SceneFade>
      </Sequence>

      {/* المشهد 3: اسما العروسين */}
      <Sequence from={405} durationInFrames={195}>
        <SceneFade durationInFrames={195}>
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', paddingInline: 120, textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_CLEAN, fontSize: 32, fontWeight: 700, color: MUTED, marginBottom: 22 }}>
              بارك الله لهما وبارك عليهما
            </div>
            <div
              style={{
                fontFamily: FONT_CALLIGRAPHY,
                fontSize: 96,
                fontWeight: 700,
                color: INK,
                lineHeight: 1.32,
                transform: `scale(${interpolate(namePop, [0, 1], [0.92, 1])})`,
              }}
            >
              أحمد إسماعيل
            </div>

            <div
              style={{
                fontFamily: FONT_CALLIGRAPHY,
                fontSize: 78,
                fontWeight: 700,
                color: CRIMSON_MID,
                margin: '10px 0',
                transform: `scale(${interpolate(namePop, [0, 1], [0.72, 1])})`,
              }}
            >
              &amp;
            </div>

            <div
              style={{
                fontFamily: FONT_CALLIGRAPHY,
                fontSize: 96,
                fontWeight: 700,
                color: INK,
                lineHeight: 1.32,
                transform: `scale(${interpolate(namePop, [0, 1], [0.92, 1])})`,
              }}
            >
              منى محمد
            </div>

            <JirtigDivider width={360} delay={16} />
          </AbsoluteFill>
        </SceneFade>
      </Sequence>

      {/* المشهد 4: تفاصيل الموعد والمكان */}
      <Sequence from={600} durationInFrames={180}>
        <SceneFade durationInFrames={180}>
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', paddingInline: 132, textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_CALLIGRAPHY, fontSize: 54, fontWeight: 700, color: CRIMSON_MID, marginBottom: 4 }}>
              أحمد إسماعيل &amp; منى محمد
            </div>
            <JirtigDivider width={300} delay={8} />

            <div
              style={{
                width: '100%',
                border: `2.5px solid ${CRIMSON_MID}`,
                borderRadius: 34,
                padding: '46px 36px',
                backgroundColor: 'rgba(255, 250, 240, 0.84)',
                boxShadow: '0 14px 40px rgba(110,24,36,0.12)',
              }}
            >
              <div style={{ fontFamily: FONT_CLEAN, fontSize: 34, fontWeight: 600, color: MUTED, marginBottom: 8 }}>
                يوم الجمعة
              </div>
              <div style={{ fontFamily: FONT_CLEAN, fontSize: 64, fontWeight: 800, color: CRIMSON_MID, direction: 'ltr', marginBottom: 28 }}>
                01 · 01 · 2027
              </div>

              <div style={{ height: 1.5, backgroundColor: 'rgba(198,161,91,0.48)', margin: '0 36px 26px' }} />

              <div style={{ fontFamily: FONT_CLEAN, fontSize: 44, fontWeight: 700, color: INK, marginBottom: 26 }}>
                الساعة 9:00 مساءً
              </div>

              <div style={{ height: 1.5, backgroundColor: 'rgba(198,161,91,0.48)', margin: '0 36px 26px' }} />

              <div style={{ fontFamily: FONT_CLEAN, fontSize: 48, fontWeight: 800, color: GOLD_DARK }}>
                صالة هيلتون دبي
              </div>
            </div>
          </AbsoluteFill>
        </SceneFade>
      </Sequence>

      {/* المشهد 5: الخاتمة السودانية */}
      <Sequence from={780} durationInFrames={120}>
        <SceneFade durationInFrames={120}>
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', paddingInline: 135, textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_CALLIGRAPHY, fontSize: 70, fontWeight: 700, color: CRIMSON_MID, lineHeight: 1.55 }}>
              داركم معمورة بالأفراح
              <br />
              والعديلة قدام
            </div>
            <JirtigDivider width={280} delay={10} />
            <div style={{ fontFamily: FONT_CLEAN, fontSize: 42, fontWeight: 700, color: INK }}>
              حضوركم يشرفنا ويسعدنا
            </div>
          </AbsoluteFill>
        </SceneFade>
      </Sequence>

      <GarmasisCurtain />
    </AbsoluteFill>
  );
};
