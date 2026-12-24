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
  weights: ['600', '700', '900'],
  subsets: ['arabic', 'latin'],
});

const OverlayGrad: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        'linear-gradient(180deg, rgba(16,9,5,0.42) 0%, rgba(16,9,5,0.18) 48%, rgba(16,9,5,0.88) 100%)',
      pointerEvents: 'none',
    }}
  />
);

const SceneSignPhoto: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = interpolate(frame, [0, 180], [1.02, 1.13], { extrapolateRight: 'clamp' });
  const enter = spring({ frame, fps, config: { damping: 18 } });

  return (
    <AbsoluteFill style={{ fontFamily: CAIRO, direction: 'rtl', backgroundColor: '#120B07' }}>
      <Img
        src={staticFile('mahboba/sign.jpg')}
        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})` }}
      />
      <OverlayGrad />
      <AbsoluteFill style={{ justifyContent: 'flex-end', padding: '0 68px 190px' }}>
        <div
          style={{
            opacity: enter,
            transform: `translateY(${interpolate(enter, [0, 1], [36, 0])}px)`,
            borderRight: '6px solid #D4A359',
            paddingRight: 26,
          }}
        >
          <div style={{ color: '#E8C589', fontSize: 32, fontWeight: 700 }}>تحميص وطعم أصيل</div>
          <div style={{ color: '#FFF8EE', fontSize: 90, fontWeight: 900, lineHeight: 1.12 }}>
            محمصة بن حبوبه
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SceneSignVideoSlow: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 165], [1.04, 1.1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ fontFamily: CAIRO, direction: 'rtl', backgroundColor: '#120B07' }}>
      <Loop durationInFrames={55} times={3}>
        <Video
          src={staticFile('mahboba/sign-clip.mp4')}
          muted
          style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})` }}
        />
      </Loop>
      <OverlayGrad />
      <AbsoluteFill style={{ justifyContent: 'flex-end', padding: '0 68px 160px' }}>
        <div
          style={{
            backgroundColor: 'rgba(18, 11, 7, 0.82)',
            borderRight: '5px solid #D4A359',
            padding: '20px 32px',
            color: '#FFF8EE',
            fontSize: 46,
            fontWeight: 800,
          }}
        >
          اليافطة والحضور في قلب شمبات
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
    <AbsoluteFill style={{ fontFamily: CAIRO, direction: 'rtl', backgroundColor: '#120B07' }}>
      <Loop durationInFrames={75} times={4}>
        <Video
          src={staticFile('mahboba/pump-clip.mp4')}
          muted
          style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.06)' }}
        />
      </Loop>
      <OverlayGrad />
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 64 }}>
        <div
          style={{
            opacity: enter,
            transform: `scale(${interpolate(enter, [0, 1], [0.94, 1])})`,
            backgroundColor: 'rgba(18, 11, 7, 0.88)',
            border: '2px solid #D4A359',
            padding: '62px 54px',
            textAlign: 'center',
            width: '100%',
          }}
        >
          <div style={{ color: '#E8C589', fontSize: 34, fontWeight: 700, marginBottom: 14 }}>
            الوصف والموقع
          </div>
          <div style={{ color: '#FFF8EE', fontSize: 64, fontWeight: 900, lineHeight: 1.35 }}>
            شمبات
            <br />
            غرب طرمبة ماثيو
          </div>
          <div style={{ width: 180, height: 3, backgroundColor: '#D4A359', margin: '32px auto' }} />
          <div style={{ color: '#F3E5CE', fontSize: 38, fontWeight: 700 }}>محمصة بن حبوبه</div>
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
