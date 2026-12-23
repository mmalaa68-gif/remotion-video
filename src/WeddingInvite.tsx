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
import { HAS_WEDDING_BGM, WEDDING_BGM_FILE } from './wedding-config';

const EASE_PAPER = Easing.bezier(0.22, 0.61, 0.36, 1);
const EASE_DOOR = Easing.bezier(0.65, 0, 0.35, 1);

const FONT_CALLIGRAPHY = "'Amiri', 'Noto Naskh Arabic', serif";
const FONT_CLEAN = "'Alexandria', 'IBM Plex Sans Arabic', 'Noto Sans Arabic', sans-serif";

const GOLD_DARK = '#8c6b2d';
const GOLD_MID = '#c6a15b';
const GOLD_LIGHT = '#f0d896';
const EMERALD_DEEP = '#092226';
const EMERALD_MID = '#10343a';
const INK = '#2f2618';
const MUTED = '#66573f';

export const WEDDING_INVITE_DURATION = 900; // 30 ثانية @ 30fps

// ذرات غبار ذهبي ثابتة الحساب (بدون وميض)
const PARTICLES = Array.from({ length: 24 }, (_, i) => ({
  x: ((i * 73 + 19) % 92) + 4,
  y: ((i * 41 + 11) % 88) + 6,
  size: (i % 4) * 2.5 + 4,
  speed: 0.25 + (i % 5) * 0.14,
  opacity: 0.18 + (i % 4) * 0.1,
  phase: i * 0.9,
}));

const GoogleFontsStyle: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@500;600;700;800&family=Amiri:wght@400;700&display=swap');
  `}</style>
);

const GoldenDust: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {PARTICLES.map((p, i) => {
        const yPos = (p.y - frame * 0.04 * p.speed + 100) % 100;
        const xDrift = Math.sin(frame * 0.02 + p.phase) * 10;
        const twinkle = 0.65 + 0.35 * Math.sin(frame * 0.05 + p.phase);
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
              opacity: p.opacity * twinkle,
              transform: `translateX(${xDrift}px)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// فاصل زخرفي ذهبي يُرسم حيّاً بـ strokeDashoffset
const DrawnOrnament: React.FC<{ width?: number; delay?: number }> = ({
  width = 360,
  delay = 8,
}) => {
  const frame = useCurrentFrame();
  const drawP = interpolate(frame, [delay, delay + 42], [0, 1], {
    easing: EASE_PAPER,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const pathLen = 400;
  return (
    <div style={{ display: 'flex', justifyContent: 'center', margin: '26px 0' }}>
      <svg width={width} height={44} viewBox="0 0 360 44" fill="none">
        <path
          d="M10 22 H145 Q162 22 180 6 Q198 22 215 22 H350"
          stroke={GOLD_MID}
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeDasharray={pathLen}
          strokeDashoffset={pathLen * (1 - drawP)}
        />
        <path
          d="M145 22 Q162 22 180 38 Q198 22 215 22"
          stroke={GOLD_DARK}
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeDasharray={140}
          strokeDashoffset={140 * (1 - drawP)}
        />
        <circle
          cx={180}
          cy={22}
          r={5.5}
          fill={GOLD_MID}
          opacity={interpolate(drawP, [0.5, 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
        />
      </svg>
    </div>
  );
};

// أبواب القصر الإسلامية الافتتاحية (0 -> 4.5s)
const RoyalPalaceDoors: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // مرحلة ظهور الختم وتوهّجه ثم فتح الأبواب
  const sealPop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.9 },
  });
  const sealFade = interpolate(frame, [52, 72], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const openP = interpolate(frame, [62, 138], [0, 1], {
    easing: EASE_DOOR,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  if (frame > 145) return null;

  const leftTranslate = interpolate(openP, [0, 1], [0, -104]);
  const rightTranslate = interpolate(openP, [0, 1], [0, 104]);
  const glowOpacity = interpolate(openP, [0, 0.35, 1], [0, 0.85, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const DoorPanel: React.FC<{ side: 'left' | 'right'; translatePct: number }> = ({
    side,
    translatePct,
  }) => {
    const isLeft = side === 'left';
    return (
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          [isLeft ? 'left' : 'right']: 0,
          width: '50.2%',
          background: `linear-gradient(${isLeft ? '135deg' : '225deg'}, ${EMERALD_MID} 0%, ${EMERALD_DEEP} 100%)`,
          borderRight: isLeft ? `4px solid ${GOLD_MID}` : 'none',
          borderLeft: !isLeft ? `4px solid ${GOLD_MID}` : 'none',
          boxShadow: isLeft
            ? '18px 0 60px rgba(0,0,0,0.55)'
            : '-18px 0 60px rgba(0,0,0,0.55)',
          transform: `translateX(${translatePct}%)`,
          overflow: 'hidden',
        }}
      >
        {/* إطار قوس إسلامي داخلي */}
        <div
          style={{
            position: 'absolute',
            top: 90,
            bottom: 90,
            [isLeft ? 'left' : 'right']: 44,
            [isLeft ? 'right' : 'left']: 26,
            border: `2px solid rgba(198,161,91,0.48)`,
            borderRadius: isLeft ? '280px 0 0 28px' : '0 280px 28px 0',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 120,
            bottom: 120,
            [isLeft ? 'left' : 'right']: 66,
            [isLeft ? 'right' : 'left']: 44,
            border: `1.2px solid rgba(240,216,150,0.25)`,
            borderRadius: isLeft ? '250px 0 0 20px' : '0 250px 20px 0',
          }}
        />
        {/* مقبض ذهبي دقيق */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            [isLeft ? 'right' : 'left']: 28,
            width: 14,
            height: 92,
            borderRadius: 999,
            background: `linear-gradient(180deg, ${GOLD_LIGHT}, ${GOLD_DARK})`,
            transform: 'translateY(-50%)',
            boxShadow: '0 0 18px rgba(240,216,150,0.4)',
          }}
        />
      </div>
    );
  };

  return (
    <AbsoluteFill style={{ zIndex: 20, pointerEvents: 'none' }}>
      {/* هالة نور ذهبية تتسلل من شق الباب أثناء الانفتاح */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(255,243,205,0.95) 0%, rgba(198,161,91,0.25) 35%, rgba(0,0,0,0) 70%)',
          opacity: glowOpacity,
        }}
      />

      <DoorPanel side="left" translatePct={leftTranslate} />
      <DoorPanel side="right" translatePct={rightTranslate} />

      {/* الختم الإسلامي الذهبي (نجمة ثمانية) في منتصف البابين */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          opacity: sealFade,
          transform: `scale(${interpolate(sealPop, [0, 1], [0.7, 1])})`,
        }}
      >
        <div
          style={{
            width: 240,
            height: 240,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${GOLD_LIGHT} 0%, ${GOLD_MID} 68%, ${GOLD_DARK} 100%)`,
            boxShadow: '0 0 65px rgba(240,216,150,0.55), inset 0 0 24px rgba(255,255,255,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          <svg width={186} height={186} viewBox="0 0 100 100" fill="none">
            <rect
              x={22}
              y={22}
              width={56}
              height={56}
              stroke={EMERALD_DEEP}
              strokeWidth={2.5}
              opacity={0.75}
            />
            <rect
              x={22}
              y={22}
              width={56}
              height={56}
              transform="rotate(45 50 50)"
              stroke={EMERALD_DEEP}
              strokeWidth={2.5}
              opacity={0.75}
            />
          </svg>
          <div
            style={{
              position: 'absolute',
              fontFamily: FONT_CALLIGRAPHY,
              fontSize: 44,
              fontWeight: 700,
              color: EMERALD_DEEP,
            }}
          >
            أ &amp; م
          </div>
        </div>
        <div
          style={{
            marginTop: 42,
            fontFamily: FONT_CALLIGRAPHY,
            fontSize: 44,
            color: GOLD_LIGHT,
            letterSpacing: 1,
            textShadow: '0 4px 18px rgba(0,0,0,0.6)',
          }}
        >
          دعوة زفاف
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
  const enterP = interpolate(frame, [0, 28], [0, 1], {
    easing: EASE_PAPER,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitP = interpolate(frame, [durationInFrames - 22, durationInFrames], [0, 1], {
    easing: EASE_DOOR,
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

export const WeddingInvite: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const camScale = interpolate(frame, [0, durationInFrames], [1.0, 1.075], {
    easing: EASE_PAPER,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const bgmVolume = interpolate(
    frame,
    [0, 35, durationInFrames - 80, durationInFrames],
    [0, 0.42, 0.42, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const namesFrame = Math.max(0, frame - 405);
  const namePop = spring({
    frame: namesFrame,
    fps,
    config: { damping: 16, stiffness: 115, mass: 0.9 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#f7f1e5', overflow: 'hidden', direction: 'rtl' }}>
      <GoogleFontsStyle />

      {/* خلفية الدعوة العاجية والذهبية */}
      <Img
        src={staticFile('wedding-bg.jpg')}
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

      <GoldenDust />

      {HAS_WEDDING_BGM && WEDDING_BGM_FILE && (
        <Audio src={staticFile(WEDDING_BGM_FILE)} volume={bgmVolume} />
      )}

      {/* المشهد 1: البسملة والآية الكريمة (يظهر أثناء فتح الأبواب 3.2s -> 9.0s) */}
      <Sequence from={96} durationInFrames={174}>
        <SceneFade durationInFrames={174}>
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', paddingInline: 115, textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_CALLIGRAPHY, fontSize: 66, fontWeight: 700, color: GOLD_DARK, marginBottom: 14 }}>
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </div>
            <DrawnOrnament width={340} delay={12} />
            <div style={{ fontFamily: FONT_CALLIGRAPHY, fontSize: 52, color: INK, lineHeight: 1.9 }}>
              ﴿ وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم
              <br />
              مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا ﴾
            </div>
          </AbsoluteFill>
        </SceneFade>
      </Sequence>

      {/* المشهد 2: الدعاء ونص الدعوة (9.0s -> 13.5s) */}
      <Sequence from={270} durationInFrames={135}>
        <SceneFade durationInFrames={135}>
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', paddingInline: 115, textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_CALLIGRAPHY, fontSize: 56, fontWeight: 700, color: GOLD_DARK, lineHeight: 1.7 }}>
              بارك الله لهما وبارك عليهما
              <br />
              وجمع بينهما في خير
            </div>
            <DrawnOrnament width={300} delay={10} />
            <div style={{ fontFamily: FONT_CLEAN, fontSize: 44, fontWeight: 600, color: INK, lineHeight: 1.78 }}>
              بكل مشاعر الفرح والسرور
              <br />
              نتشرف بدعوتكم لحضور
              <br />
              <span style={{ color: GOLD_DARK, fontWeight: 800 }}>حفل زفاف</span>
            </div>
          </AbsoluteFill>
        </SceneFade>
      </Sequence>

      {/* المشهد 3: اسما العروسين (13.5s -> 20.0s) */}
      <Sequence from={405} durationInFrames={195}>
        <SceneFade durationInFrames={195}>
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', paddingInline: 96, textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_CLEAN, fontSize: 34, fontWeight: 600, color: MUTED, marginBottom: 22 }}>
              دعوة زفاف مبارك
            </div>
            <div
              style={{
                fontFamily: FONT_CALLIGRAPHY,
                fontSize: 100,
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
                fontSize: 80,
                fontWeight: 700,
                color: GOLD_MID,
                margin: '10px 0',
                transform: `scale(${interpolate(namePop, [0, 1], [0.7, 1])})`,
              }}
            >
              &amp;
            </div>

            <div
              style={{
                fontFamily: FONT_CALLIGRAPHY,
                fontSize: 100,
                fontWeight: 700,
                color: INK,
                lineHeight: 1.32,
                transform: `scale(${interpolate(namePop, [0, 1], [0.92, 1])})`,
              }}
            >
              منى محمد
            </div>

            <DrawnOrnament width={360} delay={16} />
          </AbsoluteFill>
        </SceneFade>
      </Sequence>

      {/* المشهد 4: تفاصيل الموعد والمكان (20.0s -> 26.0s) */}
      <Sequence from={600} durationInFrames={180}>
        <SceneFade durationInFrames={180}>
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', paddingInline: 108, textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_CALLIGRAPHY, fontSize: 56, fontWeight: 700, color: GOLD_DARK, marginBottom: 6 }}>
              أحمد إسماعيل &amp; منى محمد
            </div>
            <DrawnOrnament width={300} delay={8} />

            <div
              style={{
                width: '100%',
                border: `2.5px solid ${GOLD_MID}`,
                borderRadius: 34,
                padding: '48px 40px',
                backgroundColor: 'rgba(255, 251, 243, 0.78)',
                boxShadow: '0 14px 40px rgba(140,107,45,0.12)',
              }}
            >
              <div style={{ fontFamily: FONT_CLEAN, fontSize: 34, fontWeight: 600, color: MUTED, marginBottom: 8 }}>
                يوم الجمعة
              </div>
              <div style={{ fontFamily: FONT_CLEAN, fontSize: 66, fontWeight: 800, color: GOLD_DARK, direction: 'ltr', marginBottom: 28 }}>
                01 · 01 · 2027
              </div>

              <div style={{ height: 1.5, backgroundColor: 'rgba(198,161,91,0.4)', margin: '0 40px 28px' }} />

              <div style={{ fontFamily: FONT_CLEAN, fontSize: 46, fontWeight: 700, color: INK, marginBottom: 28 }}>
                الساعة 9:00 مساءً
              </div>

              <div style={{ height: 1.5, backgroundColor: 'rgba(198,161,91,0.4)', margin: '0 40px 28px' }} />

              <div style={{ fontFamily: FONT_CLEAN, fontSize: 50, fontWeight: 800, color: GOLD_DARK }}>
                صالة هيلتون دبي
              </div>
            </div>
          </AbsoluteFill>
        </SceneFade>
      </Sequence>

      {/* المشهد 5: الخاتمة (26.0s -> 30.0s) */}
      <Sequence from={780} durationInFrames={120}>
        <SceneFade durationInFrames={120}>
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', paddingInline: 115, textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_CALLIGRAPHY, fontSize: 72, fontWeight: 700, color: GOLD_DARK, lineHeight: 1.55 }}>
              حضوركم يشرفنا
              <br />
              وتكتمل فرحتنا بكم
            </div>
            <DrawnOrnament width={280} delay={10} />
            <div style={{ fontFamily: FONT_CLEAN, fontSize: 42, fontWeight: 700, color: INK }}>
              أهلاً وسهلاً بالجميع
            </div>
          </AbsoluteFill>
        </SceneFade>
      </Sequence>

      {/* طبقة أبواب القصر الإسلامية فوق الكل في البداية */}
      <RoyalPalaceDoors />
    </AbsoluteFill>
  );
};
