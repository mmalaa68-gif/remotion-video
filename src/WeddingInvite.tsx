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

const EASE_SILK = Easing.bezier(0.22, 1, 0.36, 1);
const EASE_EXIT = Easing.bezier(0.65, 0, 0.35, 1);

const FONT_CALLIGRAPHY = "'Amiri', 'Noto Naskh Arabic', serif";
const FONT_CLEAN = "'Alexandria', 'IBM Plex Sans Arabic', 'Noto Sans Arabic', sans-serif";

const GOLD_DARK = '#8c6b2d';
const GOLD_MID = '#b89248';
const INK = '#2f2618';
const MUTED = '#66573f';

export const WEDDING_INVITE_DURATION = 780; // 26 ثانية @ 30fps

const GoogleFontsStyle: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@500;600;700;800&family=Amiri:wght@400;700&display=swap');
  `}</style>
);

const SceneFade: React.FC<{ children: React.ReactNode; durationInFrames: number }> = ({
  children,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const enterP = interpolate(frame, [0, 26], [0, 1], {
    easing: EASE_SILK,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitP = interpolate(frame, [durationInFrames - 22, durationInFrames], [0, 1], {
    easing: EASE_EXIT,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        opacity: enterP * (1 - exitP),
        transform: `translate3d(0, ${interpolate(enterP, [0, 1], [24, 0]) + interpolate(exitP, [0, 1], [0, -20])}px, 0)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const GoldDivider: React.FC<{ width?: number; delay?: number }> = ({ width = 260, delay = 14 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [delay, delay + 30], [0, 1], {
    easing: EASE_SILK,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, margin: '34px 0' }}>
      <div style={{ width: (width / 2) * p, height: 2, background: `linear-gradient(90deg, transparent, ${GOLD_MID})` }} />
      <div style={{ width: 12, height: 12, transform: 'rotate(45deg)', backgroundColor: GOLD_MID, opacity: p }} />
      <div style={{ width: (width / 2) * p, height: 2, background: `linear-gradient(270deg, transparent, ${GOLD_MID})` }} />
    </div>
  );
};

export const WeddingInvite: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // حركة كاميرا حريرية ناعمة جداً
  const camScale = interpolate(frame, [0, durationInFrames], [1.0, 1.07], {
    easing: EASE_SILK,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // خفض ورفع صوت الموسيقى بنعومة
  const bgmVolume = interpolate(
    frame,
    [0, 35, durationInFrames - 75, durationInFrames],
    [0, 0.42, 0.42, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  // حركة ظهور الأسماء
  const namesFrame = Math.max(0, frame - 270);
  const namePop = spring({ frame: namesFrame, fps, config: { damping: 16, stiffness: 120, mass: 0.9 } });

  return (
    <AbsoluteFill style={{ backgroundColor: '#f7f1e5', overflow: 'hidden', direction: 'rtl' }}>
      <GoogleFontsStyle />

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

      {HAS_WEDDING_BGM && WEDDING_BGM_FILE && (
        <Audio src={staticFile(WEDDING_BGM_FILE)} volume={bgmVolume} />
      )}

      {/* المشهد 1: البسملة والآية (0 -> 4.5s) */}
      <Sequence from={0} durationInFrames={135}>
        <SceneFade durationInFrames={135}>
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', paddingInline: 120, textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_CALLIGRAPHY, fontSize: 64, fontWeight: 700, color: GOLD_DARK, marginBottom: 34 }}>
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </div>
            <GoldDivider width={260} delay={10} />
            <div style={{ fontFamily: FONT_CALLIGRAPHY, fontSize: 52, color: INK, lineHeight: 1.85 }}>
              ﴿ وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم
              <br />
              مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا ﴾
            </div>
          </AbsoluteFill>
        </SceneFade>
      </Sequence>

      {/* المشهد 2: نص الدعوة (4.5 -> 9.0s) */}
      <Sequence from={135} durationInFrames={135}>
        <SceneFade durationInFrames={135}>
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', paddingInline: 120, textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_CALLIGRAPHY, fontSize: 54, fontWeight: 700, color: GOLD_DARK, lineHeight: 1.7 }}>
              بارك الله لهما وبارك عليهما
              <br />
              وجمع بينهما في خير
            </div>
            <GoldDivider width={240} delay={12} />
            <div style={{ fontFamily: FONT_CLEAN, fontSize: 44, fontWeight: 600, color: INK, lineHeight: 1.75 }}>
              بكل مشاعر الفرح والسرور
              <br />
              نتشرف بدعوتكم لحضور
              <br />
              <span style={{ color: GOLD_DARK, fontWeight: 800 }}>حفل زفاف</span>
            </div>
          </AbsoluteFill>
        </SceneFade>
      </Sequence>

      {/* المشهد 3: اسما العروسين (9.0 -> 16.0s) */}
      <Sequence from={270} durationInFrames={210}>
        <SceneFade durationInFrames={210}>
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', paddingInline: 100, textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_CLEAN, fontSize: 34, fontWeight: 600, color: MUTED, marginBottom: 24 }}>
              دعوة زفاف
            </div>
            <div
              style={{
                fontFamily: FONT_CALLIGRAPHY,
                fontSize: 98,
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
                fontSize: 82,
                fontWeight: 700,
                color: GOLD_MID,
                margin: '16px 0',
                transform: `scale(${interpolate(namePop, [0, 1], [0.7, 1])})`,
              }}
            >
              &amp;
            </div>

            <div
              style={{
                fontFamily: FONT_CALLIGRAPHY,
                fontSize: 98,
                fontWeight: 700,
                color: INK,
                lineHeight: 1.32,
                transform: `scale(${interpolate(namePop, [0, 1], [0.92, 1])})`,
              }}
            >
              منى محمد
            </div>
            <GoldDivider width={300} delay={20} />
          </AbsoluteFill>
        </SceneFade>
      </Sequence>

      {/* المشهد 4: تفاصيل الموعد والمكان (16.0 -> 22.5s) */}
      <Sequence from={480} durationInFrames={195}>
        <SceneFade durationInFrames={195}>
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', paddingInline: 110, textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_CALLIGRAPHY, fontSize: 56, fontWeight: 700, color: GOLD_DARK, marginBottom: 14 }}>
              أحمد إسماعيل &amp; منى محمد
            </div>
            <GoldDivider width={260} delay={8} />

            <div
              style={{
                width: '100%',
                border: `2.5px solid ${GOLD_MID}`,
                borderRadius: 34,
                padding: '46px 40px',
                backgroundColor: 'rgba(255, 251, 243, 0.72)',
              }}
            >
              <div style={{ fontFamily: FONT_CLEAN, fontSize: 32, fontWeight: 600, color: MUTED, marginBottom: 8 }}>
                يوم الجمعة
              </div>
              <div style={{ fontFamily: FONT_CLEAN, fontSize: 64, fontWeight: 800, color: GOLD_DARK, direction: 'ltr', marginBottom: 30 }}>
                01 · 01 · 2027
              </div>

              <div style={{ height: 1.5, backgroundColor: 'rgba(184,146,72,0.35)', margin: '0 40px 28px' }} />

              <div style={{ fontFamily: FONT_CLEAN, fontSize: 44, fontWeight: 700, color: INK, marginBottom: 26 }}>
                الساعة 9:00 مساءً
              </div>

              <div style={{ height: 1.5, backgroundColor: 'rgba(184,146,72,0.35)', margin: '0 40px 28px' }} />

              <div style={{ fontFamily: FONT_CLEAN, fontSize: 48, fontWeight: 800, color: GOLD_DARK }}>
                صالة هيلتون دبي
              </div>
            </div>
          </AbsoluteFill>
        </SceneFade>
      </Sequence>

      {/* المشهد 5: الخاتمة (22.5 -> 26.0s) */}
      <Sequence from={675} durationInFrames={105}>
        <SceneFade durationInFrames={105}>
          <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', paddingInline: 120, textAlign: 'center' }}>
            <div style={{ fontFamily: FONT_CALLIGRAPHY, fontSize: 70, fontWeight: 700, color: GOLD_DARK, lineHeight: 1.55 }}>
              حضوركم يشرفنا
              <br />
              وتكتمل فرحتنا بكم
            </div>
            <GoldDivider width={220} delay={10} />
            <div style={{ fontFamily: FONT_CLEAN, fontSize: 40, fontWeight: 700, color: INK }}>
              أهلاً وسهلاً بالجميع
            </div>
          </AbsoluteFill>
        </SceneFade>
      </Sequence>
    </AbsoluteFill>
  );
};
