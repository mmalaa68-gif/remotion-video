import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { loadFont as loadCairo } from '@remotion/google-fonts/Cairo';

const { fontFamily: CAIRO } = loadCairo('normal', {
  weights: ['400', '700', '900'],
  subsets: ['arabic', 'latin'],
});

const PALETTE = {
  navy: '#0D1520',
  navyDeep: '#060A10',
  slate: '#172638',
  gold: '#B89B5E',
  goldBright: '#E5CFA0',
  ivory: '#F6F2EA',
  paperShadow: '#DDD4C3',
};

const FrameGuides: React.FC<{ color: string; opacity?: number }> = ({
  color,
  opacity = 0.35,
}) => (
  <AbsoluteFill style={{ pointerEvents: 'none', opacity }}>
    <div style={{ position: 'absolute', top: 64, left: 64, right: 64, height: 1, backgroundColor: color }} />
    <div style={{ position: 'absolute', bottom: 64, left: 64, right: 64, height: 1, backgroundColor: color }} />
    <div style={{ position: 'absolute', top: 64, bottom: 64, left: 64, width: 1, backgroundColor: color }} />
    <div style={{ position: 'absolute', top: 64, bottom: 64, right: 64, width: 1, backgroundColor: color }} />
  </AbsoluteFill>
);

const Scene1Spark: React.FC = () => {
  const frame = useCurrentFrame();
  const beamX = interpolate(frame, [0, 105], [-400, 1480], { extrapolateRight: 'clamp' });
  const pulse = Math.sin(frame * 0.25) * 0.5 + 0.5;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.navyDeep,
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: CAIRO,
        overflow: 'hidden',
      }}
    >
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.32} />
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          width: 120,
          transform: `translateX(${beamX}px) skewX(-18deg)`,
          background: `linear-gradient(90deg, transparent, rgba(229,207,160,${0.14 + pulse * 0.14}), transparent)`,
        }}
      />
      <div style={{ textAlign: 'center', direction: 'rtl' }}>
        <div style={{ color: PALETTE.gold, fontSize: 24, letterSpacing: 10, direction: 'ltr' }}>
          01 / REGISTRATION
        </div>
        <div style={{ color: PALETTE.ivory, fontSize: 74, fontWeight: 900, marginTop: 12 }}>
          بداية بلا هامش خطأ
        </div>
      </div>
      <FrameGuides color={PALETTE.gold} opacity={0.45} />
    </AbsoluteFill>
  );
};

const Scene2PaperLayers: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sheets = [0, 1, 2, 3];

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(145deg, ${PALETTE.ivory} 0%, ${PALETTE.paperShadow} 100%)`,
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: CAIRO,
        perspective: 1200,
      }}
    >
      <Audio src={staticFile('sfx/tick.wav')} volume={0.28} />
      {sheets.map((i) => {
        const p = spring({ frame: frame - i * 8, fps, config: { damping: 18, stiffness: 110 } });
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              width: 680,
              height: 980,
              backgroundColor: i % 2 === 0 ? '#FAF7F1' : PALETTE.ivory,
              border: `1px solid rgba(13,21,32,${0.12 + i * 0.05})`,
              boxShadow: '0 26px 70px rgba(13,21,32,0.16)',
              transform: `translateX(${(i - 1.5) * 44 * p}px) translateY(${(1.5 - i) * 26 * p}px) rotateY(${-16 + i * 3}deg) rotateZ(${(i - 1.5) * 3}deg)`,
              opacity: p,
            }}
          />
        );
      })}
      <div
        dir="rtl"
        style={{
          position: 'relative',
          color: PALETTE.navy,
          fontSize: 60,
          fontWeight: 900,
          backgroundColor: 'rgba(246,242,234,0.88)',
          padding: '22px 48px',
          borderRight: `6px solid ${PALETTE.gold}`,
        }}
      >
        خامات تمنح الوزن
      </div>
    </AbsoluteFill>
  );
};

const Scene3InkPhysics: React.FC = () => {
  const frame = useCurrentFrame();
  const spread = interpolate(frame, [0, 110], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.navy,
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: CAIRO,
        overflow: 'hidden',
      }}
    >
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.25} />
      <div
        style={{
          position: 'absolute',
          width: 920,
          height: 3,
          backgroundColor: PALETTE.goldBright,
          transform: `translateY(${interpolate(spread, [0, 1], [-240, 240])}px)`,
          opacity: 0.7,
        }}
      />
      <div
        style={{
          position: 'absolute',
          height: 1120,
          width: 2,
          backgroundColor: 'rgba(246,242,234,0.35)',
          transform: `translateX(${interpolate(spread, [0, 1], [320, -320])}px)`,
        }}
      />
      <div style={{ textAlign: 'center', direction: 'rtl' }}>
        <div style={{ color: PALETTE.goldBright, fontSize: 68, fontWeight: 900 }}>
          توازن الحبر والضوء
        </div>
        <div style={{ color: 'rgba(246,242,234,0.75)', fontSize: 32, marginTop: 14 }}>
          تدرج منضبط • حواف حادة
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene4Cube3D: React.FC = () => {
  const frame = useCurrentFrame();
  const rotY = interpolate(frame, [0, 120], [-28, 28]);
  const rotX = interpolate(frame, [0, 120], [18, -14]);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 45%, ${PALETTE.slate} 0%, ${PALETTE.navyDeep} 80%)`,
        justifyContent: 'center',
        alignItems: 'center',
        perspective: 1100,
        fontFamily: CAIRO,
      }}
    >
      <Audio src={staticFile('sfx/tick.wav')} volume={0.32} />
      <div
        style={{
          width: 440,
          height: 440,
          border: `3px solid ${PALETTE.gold}`,
          background: 'linear-gradient(135deg, rgba(184,155,94,0.22), rgba(13,21,32,0.92))',
          boxShadow: '0 40px 100px rgba(0,0,0,0.6)',
          transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <div style={{ color: PALETTE.ivory, fontSize: 120, fontWeight: 900, lineHeight: 1 }}>رقم</div>
        <div style={{ color: PALETTE.goldBright, fontSize: 24, letterSpacing: 9, marginTop: 16 }}>
          3D GEOMETRY
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene5PrintShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const shiftA = interpolate(frame, [0, 120], [-90, 90]);
  const shiftB = interpolate(frame, [0, 120], [90, -90]);

  const cardStyle = (bg: string, border: string): React.CSSProperties => ({
    width: 310,
    height: 420,
    backgroundColor: bg,
    border: `2px solid ${border}`,
    boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#101A27',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 36,
        flexDirection: 'row',
        fontFamily: CAIRO,
      }}
    >
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.22} />
      <div style={{ ...cardStyle(PALETTE.ivory, PALETTE.gold), transform: `translateY(${shiftA * 0.45}px)` }}>
        <span style={{ color: PALETTE.navy, fontSize: 64, fontWeight: 900 }}>رقم</span>
      </div>
      <div style={{ ...cardStyle(PALETTE.navy, PALETTE.goldBright), transform: `translateY(${shiftB * 0.45}px)` }}>
        <span style={{ color: PALETTE.goldBright, fontSize: 30, letterSpacing: 6, direction: 'ltr' }}>
          RAQAM
        </span>
      </div>
    </AbsoluteFill>
  );
};

const Scene6FinishDetail: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 20 } });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(165deg, #FBF8F2 0%, ${PALETTE.ivory} 65%, #E7DEC9 100%)`,
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: CAIRO,
        direction: 'rtl',
      }}
    >
      <Audio src={staticFile('sfx/tick.wav')} volume={0.3} />
      <div
        style={{
          opacity: enter,
          transform: `scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
          textAlign: 'center',
          padding: '64px 72px',
          border: `1.5px solid ${PALETTE.gold}`,
        }}
      >
        <div style={{ color: PALETTE.navy, fontSize: 82, fontWeight: 900 }}>أثرٌ يُحسّ</div>
        <div style={{ width: 220, height: 3, backgroundColor: PALETTE.gold, margin: '28px auto' }} />
        <div style={{ color: PALETTE.slate, fontSize: 34, fontWeight: 700 }}>
          وضوح في التفاصيل • ثبات في الهوية
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene7Signature: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.navyDeep,
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: CAIRO,
        direction: 'rtl',
      }}
    >
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
      <FrameGuides color={PALETTE.gold} opacity={0.55} />
      <div
        style={{
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [36, 0])}px)`,
          textAlign: 'center',
          border: `2px solid ${PALETTE.gold}`,
          padding: '54px 86px',
          backgroundColor: PALETTE.navy,
        }}
      >
        <Img
          src={staticFile('raqam/logo.png')}
          style={{
            width: 240,
            height: 'auto',
            objectFit: 'contain',
            margin: '0 auto 24px',
            display: 'block',
          }}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        <div style={{ color: PALETTE.ivory, fontSize: 94, fontWeight: 900, lineHeight: 1.1 }}>
          مطبعة رقم
        </div>
        <div style={{ height: 2, backgroundColor: PALETTE.gold, margin: '28px 0 24px' }} />
        <div
          style={{
            color: PALETTE.goldBright,
            fontSize: 36,
            fontWeight: 700,
            letterSpacing: 12,
            direction: 'ltr',
          }}
        >
          RAQAM PRINT
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const RaqamLuxuryAd: React.FC = () => {
  const t = linearTiming({ durationInFrames: 16 });
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={121}>
        <Scene1Spark />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t} />
      <TransitionSeries.Sequence durationInFrames={136}>
        <Scene2PaperLayers />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: 'from-left' })} timing={t} />
      <TransitionSeries.Sequence durationInFrames={136}>
        <Scene3InkPhysics />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t} />
      <TransitionSeries.Sequence durationInFrames={136}>
        <Scene4Cube3D />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: 'from-right' })} timing={t} />
      <TransitionSeries.Sequence durationInFrames={136}>
        <Scene5PrintShowcase />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t} />
      <TransitionSeries.Sequence durationInFrames={136}>
        <Scene6FinishDetail />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t} />
      <TransitionSeries.Sequence durationInFrames={136}>
        <Scene7Signature />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
