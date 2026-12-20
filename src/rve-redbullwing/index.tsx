import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Composition,
  Easing,
  Img,
  Sequence,
  interpolate,
  registerRoot,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import T from './timeline.json';

const Streamlines: React.FC<{speed?: number; accent?: string}> = ({
  speed = 1,
  accent = T.colors.crimson,
}) => {
  const frame = useCurrentFrame();
  const rows = [280, 520, 760, 1020, 1280, 1520];
  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
    >
      {rows.map((y, idx) => {
        const shift = ((frame * 14 * speed + idx * 170) % 1400) - 320;
        const stroke = idx % 3 === 0 ? accent : 'rgba(238, 242, 247, 0.14)';
        const width = idx % 3 === 0 ? 3.5 : 1.5;
        return (
          <path
            key={y}
            d={`M ${shift - 260} ${y} C ${shift + 180} ${y - 65}, ${shift + 520} ${y + 65}, ${shift + 980} ${y - 18}`}
            fill="none"
            stroke={stroke}
            strokeWidth={width}
          />
        );
      })}
    </svg>
  );
};

const CanSilhouette: React.FC<{liftY?: number; scale?: number}> = ({
  liftY = 0,
  scale = 1,
}) => (
  <svg
    viewBox="0 0 360 720"
    style={{
      width: 320,
      height: 640,
      transform: `translateY(${liftY}px) scale(${scale})`,
    }}
  >
    <defs>
      <linearGradient id="canMetal" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#1B2A4A" />
        <stop offset="32%" stopColor="#DCE6F5" />
        <stop offset="56%" stopColor="#263B66" />
        <stop offset="85%" stopColor="#C5D1E3" />
        <stop offset="100%" stopColor="#101829" />
      </linearGradient>
    </defs>
    <rect x="44" y="48" width="272" height="624" rx="44" fill="url(#canMetal)" />
    <rect x="44" y="210" width="272" height="295" fill={T.colors.crimson} opacity={0.92} />
    <rect x="64" y="44" width="232" height="22" rx="11" fill="#E8EEF7" />
    <rect x="64" y="654" width="232" height="22" rx="11" fill="#B7C4D6" />
    <polygon points="180,295 270,355 180,335 90,355" fill={T.colors.gold} />
  </svg>
);

const SceneIgnition: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sc = T.scenes[0];
  const s = spring({frame, fps, config: {damping: 14, stiffness: 170}});
  const bpm = Math.round(
    interpolate(frame, [0, 60], [0, sc.metricTarget ?? 120], {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: '170px 80px 240px 80px',
      }}
    >
      <div
        style={{
          color: T.colors.gold,
          fontSize: 30,
          letterSpacing: 10,
          fontWeight: 700,
          opacity: interpolate(s, [0, 1], [0, 1]),
        }}
      >
        {sc.kicker}
      </div>
      <div
        style={{
          color: T.colors.silver,
          fontSize: 132,
          fontWeight: 900,
          letterSpacing: 6,
          transform: `translateY(${interpolate(s, [0, 1], [70, 0])}px)`,
        }}
      >
        {sc.headline}
      </div>
      <div
        style={{
          marginTop: 48,
          display: 'flex',
          alignItems: 'baseline',
          gap: 18,
          borderTop: `2px solid ${T.colors.crimson}`,
          paddingTop: 24,
        }}
      >
        <span style={{color: T.colors.silver, fontSize: 96, fontWeight: 800}}>{bpm}</span>
        <span style={{color: T.colors.muted, fontSize: 34, letterSpacing: 4}}>
          {sc.metricUnit}
        </span>
      </div>
    </AbsoluteFill>
  );
};

const SceneTunnel: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sc = T.scenes[1];
  const specs = sc.specs ?? [];

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        padding: '170px 80px 240px 80px',
        gap: 36,
      }}
    >
      <div style={{color: T.colors.crimson, fontSize: 30, letterSpacing: 8, fontWeight: 700}}>
        {sc.kicker}
      </div>
      <div style={{color: T.colors.silver, fontSize: 112, fontWeight: 900, letterSpacing: 3}}>
        {sc.headline}
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 22, marginTop: 18}}>
        {specs.map((item, i) => {
          const sp = spring({
            frame: Math.max(0, frame - i * 15),
            fps,
            config: {damping: 15, stiffness: 160},
          });
          return (
            <div
              key={item}
              style={{
                padding: '22px 30px',
                backgroundColor: 'rgba(19, 28, 46, 0.88)',
                borderLeft: `6px solid ${i === 0 ? T.colors.gold : T.colors.crimson}`,
                color: T.colors.silver,
                fontSize: 40,
                fontWeight: 700,
                letterSpacing: 4,
                transform: `translateX(${interpolate(sp, [0, 1], [-120, 0])}px)`,
                opacity: interpolate(sp, [0, 1], [0, 1]),
              }}
            >
              {item}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const SceneCanLock: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sc = T.scenes[2];
  const sp = spring({frame, fps, config: {damping: 13, stiffness: 140}});
  const liftY = interpolate(sp, [0, 1], [140, -18]);
  const scale = interpolate(sp, [0, 1], [0.84, 1.04]);

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: '170px 80px 240px 80px',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 190,
          color: T.colors.gold,
          fontSize: 30,
          letterSpacing: 9,
          fontWeight: 700,
        }}
      >
        {sc.kicker}
      </div>
      <CanSilhouette liftY={liftY} scale={scale} />
      <div style={{marginTop: 24, textAlign: 'center'}}>
        <div style={{color: T.colors.silver, fontSize: 78, fontWeight: 900, letterSpacing: 5}}>
          {sc.headline}
        </div>
        <div style={{color: T.colors.muted, fontSize: 32, letterSpacing: 5, marginTop: 8}}>
          {sc.subline}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SceneSurge: React.FC = () => {
  const frame = useCurrentFrame();
  const sc = T.scenes[3];
  const val = Math.round(
    interpolate(frame, [0, 45], [0, sc.metricTarget ?? 100], {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const barW = interpolate(frame, [0, 45], [0, 100], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        padding: '170px 80px 240px 80px',
      }}
    >
      <div style={{color: T.colors.gold, fontSize: 30, letterSpacing: 8, fontWeight: 700}}>
        {sc.kicker}
      </div>
      <div style={{color: T.colors.silver, fontSize: 184, fontWeight: 900, lineHeight: 1}}>
        {val}
      </div>
      <div style={{color: T.colors.crimson, fontSize: 44, fontWeight: 800, letterSpacing: 6}}>
        {sc.metricUnit}
      </div>
      <div
        style={{
          marginTop: 48,
          height: 16,
          backgroundColor: T.colors.slate,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${barW}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${T.colors.crimson}, ${T.colors.gold})`,
          }}
        />
      </div>
      <div
        style={{
          marginTop: 34,
          color: T.colors.silver,
          fontSize: 64,
          fontWeight: 800,
          letterSpacing: 4,
        }}
      >
        {sc.headline}
      </div>
    </AbsoluteFill>
  );
};

const SceneLockup: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sc = T.scenes[4];
  const sp = spring({frame, fps, config: {damping: 16, stiffness: 130}});

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: '170px 80px 240px 80px',
        textAlign: 'center',
      }}
    >
      <CanSilhouette liftY={-30} scale={0.62} />
      <div
        style={{
          marginTop: 28,
          color: T.colors.silver,
          fontSize: 108,
          fontWeight: 900,
          letterSpacing: 6,
          transform: `scale(${interpolate(sp, [0, 1], [0.88, 1])})`,
        }}
      >
        {sc.brand}
      </div>
      <div
        style={{
          marginTop: 14,
          padding: '14px 36px',
          backgroundColor: T.colors.crimson,
          color: T.colors.silver,
          fontSize: 42,
          fontWeight: 800,
          letterSpacing: 5,
        }}
      >
        {sc.tagline}
      </div>
      <div style={{marginTop: 36, color: T.colors.gold, fontSize: 32, letterSpacing: 6}}>
        {sc.cta}
      </div>
    </AbsoluteFill>
  );
};

const MainComp: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, T.totalFrames], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: T.colors.obsidian,
        fontFamily: 'system-ui, -apple-system, sans-serif',
        overflow: 'hidden',
      }}
    >
      <Audio src={staticFile('rve-redbullwing/soundtrack.wav')} />
      <Streamlines speed={frame > 510 ? 1.8 : 1.0} />

      <Img
        src={staticFile('rve-redbullwing/grain.png')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.08,
          mixBlendMode: 'overlay',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: 120,
          left: 80,
          right: 80,
          height: 4,
          backgroundColor: T.colors.slate,
        }}
      >
        <div style={{width: `${progress}%`, height: '100%', backgroundColor: T.colors.gold}} />
      </div>

      <Sequence from={T.scenes[0].start} durationInFrames={T.scenes[0].duration}>
        <SceneIgnition />
      </Sequence>
      <Sequence from={T.scenes[1].start} durationInFrames={T.scenes[1].duration}>
        <SceneTunnel />
      </Sequence>
      <Sequence from={T.scenes[2].start} durationInFrames={T.scenes[2].duration}>
        <SceneCanLock />
      </Sequence>
      <Sequence from={T.scenes[3].start} durationInFrames={T.scenes[3].duration}>
        <SceneSurge />
      </Sequence>
      <Sequence from={T.scenes[4].start} durationInFrames={T.scenes[4].duration}>
        <SceneLockup />
      </Sequence>
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id={T.compId}
    component={MainComp}
    durationInFrames={T.totalFrames}
    fps={T.fps}
    width={T.width}
    height={T.height}
  />
);

registerRoot(RemotionRoot);
