import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { loadFont as loadCairo } from '@remotion/google-fonts/Cairo';

const { fontFamily: CAIRO } = loadCairo('normal', {
  weights: ['400', '700', '900'],
  subsets: ['arabic', 'latin'],
});

const PALETTE = {
  navy: '#0D1520',
  navyDeep: '#070C12',
  gold: '#B89B5E',
  goldLight: '#E5CFA0',
  ivory: '#F6F2EA',
  inkSoft: 'rgba(13, 21, 32, 0.72)',
};

const CropMarks: React.FC<{ color: string; opacity?: number }> = ({
  color,
  opacity = 0.45,
}) => {
  const len = 46;
  const off = 58;
  const line = (style: React.CSSProperties) => (
    <div style={{ position: 'absolute', backgroundColor: color, opacity, ...style }} />
  );
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {line({ top: off, left: off, width: len, height: 2 })}
      {line({ top: off, left: off, width: 2, height: len })}
      {line({ top: off, right: off, width: len, height: 2 })}
      {line({ top: off, right: off, width: 2, height: len })}
      {line({ bottom: off, left: off, width: len, height: 2 })}
      {line({ bottom: off, left: off, width: 2, height: len })}
      {line({ bottom: off, right: off, width: len, height: 2 })}
      {line({ bottom: off, right: off, width: 2, height: len })}
    </AbsoluteFill>
  );
};

const Scene1Precision: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scanY = interpolate(frame, [0, 75], [220, 1700], {
    extrapolateRight: 'clamp',
  });
  const lock = spring({ frame: frame - 18, fps, config: { damping: 16, stiffness: 120 } });
  const textIn = spring({ frame: frame - 26, fps, config: { damping: 18 } });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 42%, #152233 0%, ${PALETTE.navyDeep} 78%)`,
        fontFamily: CAIRO,
        direction: 'rtl',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.28} />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(184,155,94,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(184,155,94,0.08) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          opacity: 0.55,
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 80,
          right: 80,
          top: scanY,
          height: 2,
          background: `linear-gradient(90deg, transparent, ${PALETTE.goldLight}, transparent)`,
          boxShadow: `0 0 22px ${PALETTE.gold}`,
        }}
      />

      <CropMarks color={PALETTE.gold} opacity={0.65} />

      <div
        style={{
          transform: `scale(${interpolate(lock, [0, 1], [0.88, 1])})`,
          opacity: textIn,
          textAlign: 'center',
          padding: '0 80px',
        }}
      >
        <div
          style={{
            color: PALETTE.gold,
            fontSize: 30,
            letterSpacing: 10,
            fontWeight: 700,
            marginBottom: 22,
            direction: 'ltr',
          }}
        >
          PRECISION • PRINT
        </div>
        <div
          style={{
            color: PALETTE.ivory,
            fontSize: 66,
            fontWeight: 900,
            lineHeight: 1.25,
          }}
        >
          كل ملّيمتر..
          <br />
          يصنع الفارق
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene2Monogram: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const reveal = spring({ frame, fps, config: { damping: 18, stiffness: 90 } });
  const sweepX = interpolate(frame, [10, 95], [-600, 1400], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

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
      <Audio src={staticFile('sfx/tick.wav')} volume={0.35} />

      <div
        style={{
          position: 'absolute',
          width: 760,
          height: 760,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(184,155,94,0.22) 0%, rgba(184,155,94,0) 68%)',
          transform: `scale(${interpolate(reveal, [0, 1], [0.7, 1.08])})`,
        }}
      />

      <CropMarks color={PALETTE.gold} opacity={0.38} />

      <div
        style={{
          position: 'relative',
          width: 420,
          height: 420,
          border: `3px solid ${PALETTE.gold}`,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          transform: `scale(${interpolate(reveal, [0, 1], [0.85, 1])})`,
          boxShadow: '0 32px 90px rgba(0,0,0,0.48)',
          overflow: 'hidden',
          backgroundColor: '#0A111A',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: -120,
            transform: `translateX(${sweepX}px) rotate(22deg)`,
            width: 140,
            background:
              'linear-gradient(90deg, transparent, rgba(229,207,160,0.34), transparent)',
          }}
        />
        <div
          dir="rtl"
          style={{
            color: PALETTE.ivory,
            fontSize: 138,
            fontWeight: 900,
            letterSpacing: -2,
          }}
        >
          رقم
        </div>
      </div>

      <div
        style={{
          marginTop: 54,
          color: PALETTE.goldLight,
          fontSize: 28,
          letterSpacing: 12,
          fontWeight: 700,
          opacity: reveal,
          direction: 'ltr',
        }}
      >
        RAQAM PRINT
      </div>
    </AbsoluteFill>
  );
};

const Scene3PaperTactile: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 20, stiffness: 100 } });
  const barW = interpolate(frame, [10, 65], [0, 320], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, #FBF8F3 0%, ${PALETTE.ivory} 60%, #EAE2D3 100%)`,
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: CAIRO,
        direction: 'rtl',
      }}
    >
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.22} />
      <CropMarks color={PALETTE.navy} opacity={0.28} />

      <div
        style={{
          textAlign: 'center',
          transform: `translateY(${interpolate(enter, [0, 1], [48, 0])}px)`,
          opacity: enter,
          padding: '0 90px',
        }}
      >
        <div
          style={{
            color: PALETTE.navy,
            fontSize: 78,
            fontWeight: 900,
            lineHeight: 1.22,
          }}
        >
          دقّة تُرى..
          <br />
          وتُلمَس
        </div>

        <div
          style={{
            width: barW,
            height: 4,
            background: `linear-gradient(90deg, ${PALETTE.gold}, ${PALETTE.navy})`,
            margin: '42px auto',
          }}
        />

        <div
          style={{
            color: PALETTE.inkSoft,
            fontSize: 36,
            fontWeight: 700,
            lineHeight: 1.5,
          }}
        >
          حضور طباعي يليق بهويتك
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene4Lockup: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 100 } });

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
      <CropMarks color={PALETTE.gold} opacity={0.5} />

      <div
        style={{
          textAlign: 'center',
          opacity: enter,
          transform: `scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            border: `2px solid ${PALETTE.gold}`,
            padding: '44px 72px',
            backgroundColor: PALETTE.navy,
            boxShadow: '0 28px 80px rgba(0,0,0,0.45)',
          }}
        >
          <div
            style={{
              color: PALETTE.ivory,
              fontSize: 92,
              fontWeight: 900,
              lineHeight: 1.1,
            }}
          >
            مطبعة رقم
          </div>
          <div
            style={{
              height: 2,
              backgroundColor: PALETTE.gold,
              margin: '28px 0 24px',
            }}
          />
          <div
            style={{
              color: PALETTE.goldLight,
              fontSize: 36,
              fontWeight: 700,
              letterSpacing: 12,
              direction: 'ltr',
            }}
          >
            RAQAM PRINT
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const RaqamLuxuryAd: React.FC = () => {
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={115}>
        <Scene1Precision />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: 18 })}
      />

      <TransitionSeries.Sequence durationInFrames={125}>
        <Scene2Monogram />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: 18 })}
      />

      <TransitionSeries.Sequence durationInFrames={125}>
        <Scene3PaperTactile />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: 18 })}
      />

      <TransitionSeries.Sequence durationInFrames={139}>
        <Scene4Lockup />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
