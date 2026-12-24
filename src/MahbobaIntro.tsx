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
  gold: '#D4A359',
  goldSoft: '#E8C589',
  cream: '#FFF8EE',
  creamMuted: '#F3E5CE',
};

const RoastBeansAmbient: React.FC<{ opacity?: number }> = ({ opacity = 0.22 }) => {
  const frame = useCurrentFrame();
  const beans = [
    { x: 140, y: 260, r: -24, s: 1.0, spd: 0.35 },
    { x: 890, y: 340, r: 32, s: 0.85, spd: -0.3 },
    { x: 220, y: 1420, r: 18, s: 1.15, spd: 0.25 },
    { x: 840, y: 1360, r: -40, s: 0.95, spd: -0.4 },
  ];

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity }}>
      <svg viewBox="0 0 1080 1920" width="1080" height="1920">
        {beans.map((b, i) => {
          const dy = Math.sin((frame + i * 25) * 0.05) * 14;
          const rot = b.r + frame * b.spd;
          return (
            <g
              key={i}
              transform={`translate(${b.x}, ${b.y + dy}) rotate(${rot}) scale(${b.s})`}
            >
              <ellipse cx="0" cy="0" rx="34" ry="22" fill="#4A2B18" stroke={ROAST.gold} strokeWidth="2" />
              <path
                d="M -28 0 Q 0 -10 28 0"
                fill="none"
                stroke={ROAST.espresso}
                strokeWidth="4"
                strokeLinecap="round"
              />
            </g>
          );
        })}
        {[0, 1, 2].map((w) => {
          const yShift = ((frame * 2.2 + w * 90) % 260) - 130;
          const wOp = interpolate(Math.abs(yShift), [0, 130], [0.35, 0.02]);
          return (
            <path
              key={w}
              d={`M ${340 + w * 180} ${1180 - yShift} Q ${365 + w * 180} ${1110 - yShift} ${340 + w * 180} ${1040 - yShift}`}
              fill="none"
              stroke={ROAST.goldSoft}
              strokeWidth="3"
              strokeLinecap="round"
              opacity={wOp}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

const RoastScaleBar: React.FC = () => (
  <div style={{ display: 'flex', gap: 8, marginTop: 18 }}>
    {['#C99A5B', '#8C5832', '#522E17', '#26140A'].map((c, idx) => (
      <div
        key={idx}
        style={{
          flex: 1,
          height: 8,
          borderRadius: 999,
          backgroundColor: c,
          border: '1px solid rgba(232,197,137,0.35)',
        }}
      />
    ))}
  </div>
);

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
      <RoastBeansAmbient opacity={0.18} />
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
          <RoastScaleBar />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ScenePumpLocation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, 165], [1.03, 1.1], { extrapolateRight: 'clamp' });
  const enter = spring({ frame, fps, config: { damping: 18 } });

  return (
    <AbsoluteFill style={{ fontFamily: CAIRO, direction: 'rtl', backgroundColor: ROAST.espresso }}>
      <Loop durationInFrames={75} times={3}>
        <Video
          src={staticFile('mahboba/pump-clip.mp4')}
          muted
          style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})` }}
        />
      </Loop>
      <RoastFrame progress={(162 + frame) / 540} />
      <AbsoluteFill style={{ justifyContent: 'flex-end', padding: '0 68px 168px' }}>
        <div
          style={{
            opacity: enter,
            transform: `translateY(${interpolate(enter, [0, 1], [28, 0])}px)`,
            backgroundColor: 'rgba(18, 11, 7, 0.88)',
            borderRight: `6px solid ${ROAST.gold}`,
            borderTop: '1px solid rgba(212,163,89,0.35)',
            padding: '28px 36px',
          }}
        >
          <div style={{ color: ROAST.goldSoft, fontSize: 28, fontWeight: 700, marginBottom: 6 }}>
            العلامة المرجعية للموقع
          </div>
          <div style={{ color: ROAST.cream, fontSize: 52, fontWeight: 900, lineHeight: 1.28 }}>
            شرق محطة وقود ماثيو — شمبات
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SceneSignVideoRoast: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18 } });

  return (
    <AbsoluteFill style={{ fontFamily: CAIRO, direction: 'rtl', backgroundColor: ROAST.espresso }}>
      <Loop durationInFrames={55} times={5}>
        <Video
          src={staticFile('mahboba/sign-clip.mp4')}
          muted
          style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.06)' }}
        />
      </Loop>
      <RoastBeansAmbient opacity={0.28} />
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
            تحميص • طحن • مذاق
          </div>
          <div style={{ color: ROAST.cream, fontSize: 76, fontWeight: 900, lineHeight: 1.2 }}>
            محمصة بن حبوبه
          </div>
          <div style={{ color: ROAST.creamMuted, fontSize: 40, fontWeight: 800, marginTop: 14, lineHeight: 1.35 }}>
            شرق محطة وقود ماثيو — شمبات
          </div>
          <RoastScaleBar />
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
        <ScenePumpLocation />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={timing} />
      <TransitionSeries.Sequence durationInFrames={231}>
        <SceneSignVideoRoast />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
