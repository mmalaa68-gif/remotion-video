import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill,
  Audio,
  Composition,
  Easing,
  Img,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  registerRoot,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import T from './timeline.json';

const LTR: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({
  children,
  style,
}) => (
  <span
    style={{
      direction: 'ltr',
      unicodeBidi: 'isolate',
      display: 'inline-block',
      ...style,
    }}
  >
    {children}
  </span>
);

const StampMark: React.FC<{
  label: string;
  frame: number;
  delay?: number;
  color?: string;
}> = ({label, frame, delay = 0, color = T.colors.terracotta}) => {
  const {fps} = useVideoConfig();
  const s = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: {damping: 12, stiffness: 180, mass: 0.9},
  });
  const scale = interpolate(s, [0, 1], [1.9, 1.0]);
  const opacity = interpolate(frame - delay, [0, 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '10px 28px',
        border: `4px solid ${color}`,
        color,
        fontSize: 32,
        fontWeight: 700,
        letterSpacing: 2,
        transform: `scale(${scale}) rotate(-2deg)`,
        opacity,
        lineHeight: 1.44,
      }}
    >
      <LTR>{label}</LTR>
    </div>
  );
};

const SceneOrigin: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sc = T.scenes[0];

  const enter = spring({
    frame,
    fps,
    config: {damping: 16, stiffness: 120},
  });
  const yearVal = Math.round(
    interpolate(frame, [0, 60], [1995, 2001], {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const titleY = interpolate(enter, [0, 1], [60, 0]);

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: '160px 80px 240px 80px',
        textAlign: 'center',
      }}
    >
      <StampMark label="EST. 2001" frame={frame} delay={20} />
      <div
        style={{
          fontSize: 150,
          fontWeight: 800,
          color: T.colors.sand,
          marginTop: 28,
          lineHeight: 1.44,
        }}
      >
        <LTR>{yearVal}</LTR>
      </div>
      <div
        style={{
          fontSize: 58,
          fontWeight: 700,
          color: T.colors.sand,
          transform: `translateY(${titleY}px)`,
          lineHeight: 1.52,
          marginTop: 12,
        }}
      >
        {sc.title}
      </div>
      <div
        style={{
          fontSize: 36,
          fontWeight: 400,
          color: T.colors.mutedSand,
          marginTop: 18,
          lineHeight: 1.55,
        }}
      >
        {sc.subtitle}
      </div>
    </AbsoluteFill>
  );
};

const ScenePause: React.FC = () => {
  const frame = useCurrentFrame();
  const sc = T.scenes[1];
  const lineW = interpolate(frame, [0, 40], [0, 640], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fade = interpolate(frame, [0, 18], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: '160px 80px 240px 80px',
        textAlign: 'center',
      }}
    >
      <StampMark label="PAUSE" frame={frame} delay={20} color={T.colors.mutedSand} />
      <div
        style={{
          fontSize: 78,
          fontWeight: 700,
          color: T.colors.sand,
          marginTop: 34,
          opacity: fade,
          lineHeight: 1.48,
        }}
      >
        <LTR>{sc.date}</LTR>
      </div>
      <div
        style={{
          width: lineW,
          height: 3,
          backgroundColor: T.colors.terracotta,
          margin: '28px auto',
        }}
      />
      <div
        style={{
          fontSize: 56,
          fontWeight: 700,
          color: T.colors.sand,
          opacity: fade,
          lineHeight: 1.52,
        }}
      >
        {sc.title}
      </div>
      <div
        style={{
          fontSize: 38,
          color: T.colors.mutedSand,
          marginTop: 12,
          opacity: fade,
          lineHeight: 1.55,
        }}
      >
        {sc.subtitle}
      </div>
    </AbsoluteFill>
  );
};

const SceneRelaunch: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sc = T.scenes[2];

  const pop = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: {damping: 14, stiffness: 130},
  });
  const scale = interpolate(pop, [0, 1], [0.85, 1]);

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: '160px 76px 240px 76px',
        textAlign: 'center',
      }}
    >
      <StampMark label="2026" frame={frame} delay={20} />
      <div
        style={{
          transform: `scale(${scale})`,
          marginTop: 36,
        }}
      >
        <div
          style={{
            fontSize: 96,
            fontWeight: 800,
            color: T.colors.sand,
            lineHeight: 1.46,
          }}
        >
          {sc.title}
        </div>
        <div
          style={{
            fontSize: 40,
            fontWeight: 600,
            color: T.colors.terracotta,
            letterSpacing: 6,
            marginTop: 6,
            lineHeight: 1.48,
          }}
        >
          <LTR>{sc.enTitle}</LTR>
        </div>
      </div>
      <div
        style={{
          fontSize: 40,
          color: T.colors.sand,
          marginTop: 40,
          lineHeight: 1.54,
        }}
      >
        {sc.subtitle}
      </div>
      <div
        style={{
          fontSize: 30,
          color: T.colors.mutedSand,
          marginTop: 12,
          padding: '10px 24px',
          border: `1px solid ${T.colors.mutedSand}`,
          lineHeight: 1.48,
        }}
      >
        <LTR>{sc.coords}</LTR>
      </div>
    </AbsoluteFill>
  );
};

const SceneServices: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sc = T.scenes[3];
  const items = sc.items ?? [];

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        padding: '160px 80px 240px 80px',
      }}
    >
      <div
        style={{
          fontSize: 64,
          fontWeight: 800,
          color: T.colors.terracotta,
          marginBottom: 42,
          textAlign: 'right',
          lineHeight: 1.48,
        }}
      >
        {sc.title}
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 28}}>
        {items.map((item, idx) => {
          const itemFrame = Math.max(0, frame - idx * 20);
          const s = spring({
            frame: itemFrame,
            fps,
            config: {damping: 16, stiffness: 140},
          });
          const tx = interpolate(s, [0, 1], [60, 0]);
          const op = interpolate(itemFrame, [0, 12], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <div
              key={item}
              style={{
                display: 'flex',
                flexDirection: 'row-reverse',
                alignItems: 'center',
                gap: 20,
                paddingBottom: 18,
                borderBottom: `2px solid ${T.colors.graphite}`,
                transform: `translateX(${tx}px)`,
                opacity: op,
              }}
            >
              <div
                style={{
                  width: 14,
                  height: 14,
                  backgroundColor: T.colors.terracotta,
                  flexShrink: 0,
                }}
              />
              <div
                style={{
                  fontSize: 40,
                  fontWeight: 600,
                  color: T.colors.sand,
                  textAlign: 'right',
                  lineHeight: 1.5,
                }}
              >
                {item}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const SceneProof: React.FC = () => {
  const frame = useCurrentFrame();
  const sc = T.scenes[4];
  const count = Math.round(
    interpolate(frame, [0, 50], [0, 25], {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const sectors = sc.sectors ?? [];

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: '160px 80px 240px 80px',
        textAlign: 'center',
      }}
    >
      <StampMark label="VERIFIED" frame={frame} delay={20} />
      <div
        style={{
          fontSize: 168,
          fontWeight: 800,
          color: T.colors.sand,
          marginTop: 28,
          lineHeight: 1.44,
        }}
      >
        <LTR>{`+${count}`}</LTR>
      </div>
      <div
        style={{
          fontSize: 54,
          fontWeight: 700,
          color: T.colors.terracotta,
          lineHeight: 1.5,
        }}
      >
        {sc.title}
      </div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 16,
          marginTop: 44,
        }}
      >
        {sectors.map((sec) => (
          <div
            key={sec}
            style={{
              padding: '10px 24px',
              border: `2px solid ${T.colors.mutedSand}`,
              color: T.colors.sand,
              fontSize: 32,
              fontWeight: 500,
              lineHeight: 1.48,
            }}
          >
            {sec}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const SceneCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const sc = T.scenes[5];
  const fade = interpolate(frame, [0, 14], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: '156px 74px 226px 74px',
        textAlign: 'center',
        opacity: fade,
      }}
    >
      <div
        style={{
          fontSize: 64,
          fontWeight: 800,
          color: T.colors.sand,
          lineHeight: 1.48,
        }}
      >
        مطبعة رقم
      </div>
      <div
        style={{
          fontSize: 30,
          fontWeight: 600,
          color: T.colors.terracotta,
          letterSpacing: 4,
          marginBottom: 42,
          lineHeight: 1.48,
        }}
      >
        <LTR>MATBAAT RAQAM</LTR>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'center',
          gap: 44,
          marginBottom: 48,
        }}
      >
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{backgroundColor: '#FFFFFF', padding: 14}}>
            <Img
              src={staticFile('rve-terraseal/qr_whatsapp.png')}
              style={{width: 280, height: 280}}
            />
          </div>
          <div
            style={{
              color: T.colors.sand,
              fontSize: 28,
              fontWeight: 600,
              marginTop: 14,
              lineHeight: 1.48,
            }}
          >
            واتساب واتصال
          </div>
        </div>

        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{backgroundColor: '#FFFFFF', padding: 14}}>
            <Img
              src={staticFile('rve-terraseal/qr_location.png')}
              style={{width: 280, height: 280}}
            />
          </div>
          <div
            style={{
              color: T.colors.sand,
              fontSize: 28,
              fontWeight: 600,
              marginTop: 14,
              lineHeight: 1.48,
            }}
          >
            الموقع — الخرطوم بحري
          </div>
        </div>
      </div>

      <div
        style={{
          backgroundColor: T.colors.graphite,
          border: `2px solid ${T.colors.terracotta}`,
          padding: '22px 44px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{fontSize: 44, fontWeight: 700, color: T.colors.sand, lineHeight: 1.46}}>
          <LTR>{sc.whatsapp}</LTR>
          <span style={{fontSize: 28, color: T.colors.mutedSand, marginRight: 16}}>
            {' '}
            واتساب واتصال
          </span>
        </div>
        <div style={{fontSize: 44, fontWeight: 700, color: T.colors.sand, lineHeight: 1.46}}>
          <LTR>{sc.phoneOnly}</LTR>
          <span style={{fontSize: 28, color: T.colors.mutedSand, marginRight: 16}}>
            {' '}
            اتصال فقط
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const MainComp: React.FC = () => {
  const [fontHandle] = useState(() => delayRender('Loading Alexandria font'));
  const frame = useCurrentFrame();

  useEffect(() => {
    const face = new FontFace(
      'Alexandria',
      `url(${staticFile('rve-terraseal/Alexandria.ttf')})`,
      {weight: '100 900'}
    );
    face
      .load()
      .then((loaded) => {
        document.fonts.add(loaded);
        continueRender(fontHandle);
      })
      .catch((err) => {
        console.error('Font load failed:', err);
        continueRender(fontHandle);
      });
  }, [fontHandle]);

  const progressW = interpolate(frame, [0, T.totalFrames], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: T.colors.obsidian,
        fontFamily: 'Alexandria, sans-serif',
        direction: 'rtl',
        overflow: 'hidden',
      }}
    >
      <Audio src={staticFile('rve-terraseal/soundtrack.wav')} />

      {/* Static subtle grain generated via numpy */}
      <Img
        src={staticFile('rve-terraseal/grain.png')}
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

      {/* Safe top progress rule */}
      <div
        style={{
          position: 'absolute',
          top: 120,
          left: 80,
          right: 80,
          height: 3,
          backgroundColor: T.colors.graphite,
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressW}%`,
            backgroundColor: T.colors.terracotta,
          }}
        />
      </div>

      <Sequence from={T.scenes[0].start} durationInFrames={T.scenes[0].duration}>
        <SceneOrigin />
      </Sequence>
      <Sequence from={T.scenes[1].start} durationInFrames={T.scenes[1].duration}>
        <ScenePause />
      </Sequence>
      <Sequence from={T.scenes[2].start} durationInFrames={T.scenes[2].duration}>
        <SceneRelaunch />
      </Sequence>
      <Sequence from={T.scenes[3].start} durationInFrames={T.scenes[3].duration}>
        <SceneServices />
      </Sequence>
      <Sequence from={T.scenes[4].start} durationInFrames={T.scenes[4].duration}>
        <SceneProof />
      </Sequence>
      <Sequence from={T.scenes[5].start} durationInFrames={T.scenes[5].duration}>
        <SceneCTA />
      </Sequence>
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id={T.compId}
      component={MainComp}
      durationInFrames={T.totalFrames}
      fps={T.fps}
      width={T.width}
      height={T.height}
    />
  );
};

registerRoot(RemotionRoot);
