import React from 'react';
import {
  AbsoluteFill,
  Img,
  Loop,
  Video,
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
  weights: ['600', '700', '800', '900'],
  subsets: ['arabic', 'latin'],
});

const ROAST = {
  espresso: '#120B07',
  roast: '#2A180E',
  gold: '#D4A359',
  goldSoft: '#E8C589',
  cream: '#FFF8EE',
  creamMuted: '#F3E5CE',
};

const RoastFrame: React.FC<{ progress: number }> = ({ progress }) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <div
      style={{
        background:
          'linear-gradient(180deg, rgba(18,11,7,0.58) 0%, rgba(18,11,7,0.16) 44%, rgba(18,11,7,0.92) 100%)',
        position: 'absolute',
        inset: 0,
      }}
    />
    <div
      style={{
        position: 'absolute',
        inset: 38,
        border: '1px solid rgba(212, 163, 89, 0.34)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        left: 0,
        bottom: 0,
        height: 6,
        width: `${Math.min(100, Math.max(0, progress * 100))}%`,
        background: `linear-gradient(90deg, ${ROAST.gold}, ${ROAST.goldSoft})`,
      }}
    />
  </AbsoluteFill>
);

const SceneSignPhoto: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = interpolate(frame, [0, 180], [1.02, 1.12], { extrapolateRight: 'clamp' });
  const enter = spring({ frame, fps, config: { damping: 18 } });

  return (
    <AbsoluteFill style={{ fontFamily: CAIRO, direction: 'rtl', backgroundColor: ROAST.espresso }}>
      <Img
        src={staticFile('mahboba/sign.jpg')}
        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})` }}
      />
      <RoastFrame progress={frame / 540} />
      <AbsoluteFill style={{ justifyContent: 'space-between', padding: '92px 68px 180px' }}>
        <div
          style={{
            alignSelf: 'flex-start',
            backgroundColor: 'rgba(18, 11, 7, 0.78)',
            border: `1px solid ${ROAST.gold}`,
            color: ROAST.goldSoft,
            padding: '10px 24px',
            fontSize: 28,
            fontWeight: 700,
          }}
        >
          شمبات • تحميص يومي
        </div>
        <div
          style={{
            opacity: enter,
            transform: `translateY(${interpolate(enter, [0, 1], [36, 0])}px)`,
            borderRight: `6px solid ${ROAST.gold}`,
            paddingRight: 28,
          }}
        >
          <div style={{ color: ROAST.goldSoft, fontSize: 34, fontWeight: 700, lineHeight: 1.4 }}>
            محمصة قهوة • عبق أصيل
          </div>
          <div style={{ color: ROAST.cream, fontSize: 92, fontWeight: 900, lineHeight: 1.15 }}>
            محمصة بن حبوبه
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SceneSignVideoSlow: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 165], [1.04, 1.11], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ fontFamily: CAIRO, direction: 'rtl', backgroundColor: ROAST.espresso }}>
      <Loop durationInFrames={55} times={3}>
        <Video
          src={staticFile('mahboba/sign-clip.mp4')}
          muted
          style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})` }}
        />
      </Loop>
      <RoastFrame progress={(162 + frame) / 540} />
      <AbsoluteFill style={{ justifyContent: 'flex-end', padding: '0 68px 168px' }}>
        <div
          style={{
            backgroundColor: 'rgba(18, 11, 7, 0.86)',
            borderRight: `6px solid ${ROAST.gold}`,
            borderTop: '1px solid rgba(212,163,89,0.35)',
            padding: '26px 36px',
          }}
        >
          <div style={{ color: ROAST.goldSoft, fontSize: 28, fontWeight: 700, marginBottom: 6 }}>
            هوية المحمصة
          </div>
          <div style={{ color: ROAST.cream, fontSize: 48, fontWeight: 800, lineHeight: 1.3 }}>
            بنّ يُحمّص بعناية ليصل طازجاً
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ScenePumpLocation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18 } });

  return (
    <AbsoluteFill style={{ fontFamily: CAIRO, direction: 'rtl', backgroundColor: ROAST.espresso }}>
      <Loop durationInFrames={75} times={4}>
        <Video
          src={staticFile('mahboba/pump-clip.mp4')}
          muted
          style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.06)' }}
        />
      </Loop>
      <RoastFrame progress={(309 + frame) / 540} />
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 64 }}>
        <div
          style={{
            opacity: enter,
            transform: `scale(${interpolate(enter, [0, 1], [0.94, 1])})`,
            backgroundColor: 'rgba(18, 11, 7, 0.9)',
            border: `2px solid ${ROAST.gold}`,
            padding: '64px 56px',
            textAlign: 'center',
            width: '100%',
            boxShadow: '0 28px 80px rgba(0, 0, 0, 0.55)',
          }}
        >
          <div style={{ color: ROAST.goldSoft, fontSize: 32, fontWeight: 700, marginBottom: 12 }}>
            العلامة المرجعية
          </div>
          <div style={{ color: ROAST.cream, fontSize: 70, fontWeight: 900, lineHeight: 1.25 }}>
            محطة وقود ماثيو
          </div>
          <div style={{ color: ROAST.creamMuted, fontSize: 46, fontWeight: 800, marginTop: 14, lineHeight: 1.35 }}>
            شمبات — غرب الطرمبة
          </div>
          <div style={{ width: 190, height: 3, backgroundColor: ROAST.gold, margin: '34px auto' }} />
          <div style={{ color: ROAST.goldSoft, fontSize: 40, fontWeight: 900 }}>
            محمصة بن حبوبه
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const MahbobaIntro: React.FC = () => {
  const timing = linearTiming({ durationInFrames: 18 });
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={180}>
        <SceneSignPhoto />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={timing} />
      <TransitionSeries.Sequence durationInFrames={165}>
        <SceneSignVideoSlow />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={timing} />
      <TransitionSeries.Sequence durationInFrames={231}>
        <ScenePumpLocation />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
