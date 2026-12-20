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

const GuillotineBlade: React.FC<{sceneFrame: number}> = ({sceneFrame}) => {
  const bladeY = interpolate(sceneFrame, [0, 18, 36], [-120, 960, 2060], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const op = interpolate(sceneFrame, [0, 4, 32, 40], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: bladeY,
        height: 16,
        backgroundColor: T.colors.blade,
        boxShadow: `0 0 28px ${T.colors.teal}`,
        opacity: op,
        pointerEvents: 'none',
      }}
    />
  );
};

const SceneOrigin: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sc = T.scenes[0];
  const yr = Math.round(
    interpolate(frame, [20, 75], [1995, sc.year ?? 2001], {
      easing: Easing.out(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const sp = spring({frame: Math.max(0, frame - 20), fps, config: {damping: 16, stiffness: 150}});

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: '160px 80px 230px 80px',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          padding: '8px 26px',
          border: `2px solid ${T.colors.teal}`,
          color: T.colors.teal,
          fontSize: 28,
          fontWeight: 700,
          lineHeight: 1.46,
        }}
      >
        <LTR>EST. 2001</LTR>
      </div>
      <div
        style={{
          fontSize: 156,
          fontWeight: 800,
          color: T.colors.silver,
          marginTop: 22,
          lineHeight: 1.44,
        }}
      >
        <LTR>{yr}</LTR>
      </div>
      <div
        style={{
          fontSize: 58,
          fontWeight: 700,
          color: T.colors.silver,
          transform: `translateY(${interpolate(sp, [0, 1], [50, 0])}px)`,
          lineHeight: 1.52,
        }}
      >
        {sc.title}
      </div>
      <div style={{fontSize: 36, color: T.colors.muted, marginTop: 14, lineHeight: 1.55}}>
        {sc.subtitle}
      </div>
      <GuillotineBlade sceneFrame={frame} />
    </AbsoluteFill>
  );
};

const ScenePause: React.FC = () => {
  const frame = useCurrentFrame();
  const sc = T.scenes[1];
  const ruleW = interpolate(frame, [10, 45], [0, 620], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: '160px 80px 230px 80px',
        textAlign: 'center',
      }}
    >
      <div style={{fontSize: 78, fontWeight: 800, color: T.colors.silver, lineHeight: 1.48}}>
        <LTR>{sc.date}</LTR>
      </div>
      <div style={{width: ruleW, height: 3, backgroundColor: T.colors.teal, margin: '28px auto'}} />
      <div style={{fontSize: 58, fontWeight: 700, color: T.colors.silver, lineHeight: 1.52}}>
        {sc.title}
      </div>
      <div style={{fontSize: 38, color: T.colors.muted, marginTop: 14, lineHeight: 1.55}}>
        {sc.subtitle}
      </div>
      <GuillotineBlade sceneFrame={frame} />
    </AbsoluteFill>
  );
};

const SceneRelaunch: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sc = T.scenes[2];
  const sp = spring({frame: Math.max(0, frame - 15), fps, config: {damping: 15, stiffness: 145}});

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: '160px 80px 230px 80px',
        textAlign: 'center',
      }}
    >
      <div style={{fontSize: 120, fontWeight: 800, color: T.colors.teal, lineHeight: 1.44}}>
        <LTR>{sc.year}</LTR>
      </div>
      <div
        style={{
          fontSize: 96,
          fontWeight: 800,
          color: T.colors.silver,
          transform: `scale(${interpolate(sp, [0, 1], [0.88, 1])})`,
          lineHeight: 1.46,
          marginTop: 12,
        }}
      >
        {sc.title}
      </div>
      <div
        style={{
          fontSize: 38,
          fontWeight: 600,
          color: T.colors.teal,
          letterSpacing: 5,
          lineHeight: 1.48,
        }}
      >
        <LTR>{sc.enTitle}</LTR>
      </div>
      <div style={{fontSize: 42, color: T.colors.silver, marginTop: 34, lineHeight: 1.52}}>
        {sc.subtitle}
      </div>
      <div
        style={{
          marginTop: 14,
          padding: '10px 26px',
          backgroundColor: T.colors.panel,
          border: `1px solid ${T.colors.teal}`,
          color: T.colors.silver,
          fontSize: 30,
          lineHeight: 1.48,
        }}
      >
        <LTR>{sc.coords}</LTR>
      </div>
      <GuillotineBlade sceneFrame={frame} />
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
        padding: '160px 80px 230px 80px',
      }}
    >
      <div
        style={{
          fontSize: 64,
          fontWeight: 800,
          color: T.colors.teal,
          marginBottom: 38,
          textAlign: 'right',
          lineHeight: 1.48,
        }}
      >
        {sc.title}
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 24}}>
        {items.map((item, i) => {
          const f = Math.max(0, frame - i * 20);
          const sp = spring({frame: f, fps, config: {damping: 16, stiffness: 150}});
          return (
            <div
              key={item}
              style={{
                padding: '22px 28px',
                backgroundColor: T.colors.panel,
                borderRight: `6px solid ${T.colors.teal}`,
                color: T.colors.silver,
                fontSize: 40,
                fontWeight: 600,
                textAlign: 'right',
                lineHeight: 1.5,
                transform: `translateX(${interpolate(sp, [0, 1], [70, 0])}px)`,
                opacity: interpolate(f, [0, 10], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
              }}
            >
              {item}
            </div>
          );
        })}
      </div>
      <GuillotineBlade sceneFrame={frame} />
    </AbsoluteFill>
  );
};

const SceneProof: React.FC = () => {
  const frame = useCurrentFrame();
  const sc = T.scenes[4];
  const count = Math.round(
    interpolate(frame, [0, 35], [10, sc.statTarget ?? 25], {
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
        padding: '160px 80px 230px 80px',
        textAlign: 'center',
      }}
    >
      <div style={{fontSize: 164, fontWeight: 800, color: T.colors.teal, lineHeight: 1.44}}>
        <LTR>{`+${count}`}</LTR>
      </div>
      <div style={{fontSize: 56, fontWeight: 700, color: T.colors.silver, lineHeight: 1.5}}>
        {sc.title}
      </div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 16,
          marginTop: 42,
        }}
      >
        {sectors.map((sec) => (
          <div
            key={sec}
            style={{
              padding: '10px 24px',
              backgroundColor: T.colors.panel,
              border: `1px solid ${T.colors.muted}`,
              color: T.colors.silver,
              fontSize: 32,
              lineHeight: 1.48,
            }}
          >
            {sec}
          </div>
        ))}
      </div>
      <GuillotineBlade sceneFrame={frame} />
    </AbsoluteFill>
  );
};

const SceneCTA: React.FC = () => {
  const sc = T.scenes[5];

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: '156px 76px 226px 76px',
        textAlign: 'center',
      }}
    >
      <div style={{fontSize: 66, fontWeight: 800, color: T.colors.silver, lineHeight: 1.48}}>
        {sc.brandAr}
      </div>
      <div
        style={{
          fontSize: 30,
          fontWeight: 600,
          color: T.colors.teal,
          letterSpacing: 4,
          marginBottom: 42,
          lineHeight: 1.48,
        }}
      >
        <LTR>{sc.brandEn}</LTR>
      </div>

      <div style={{display: 'flex', flexDirection: 'row', gap: 44, marginBottom: 48}}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{backgroundColor: '#FFFFFF', padding: 14}}>
            <Img
              src={staticFile('rve-guillotine/qr_whatsapp.png')}
              style={{width: 280, height: 280}}
            />
          </div>
          <div style={{color: T.colors.silver, fontSize: 28, marginTop: 14, lineHeight: 1.48}}>
            واتساب واتصال
          </div>
        </div>

        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{backgroundColor: '#FFFFFF', padding: 14}}>
            <Img
              src={staticFile('rve-guillotine/qr_location.png')}
              style={{width: 280, height: 280}}
            />
          </div>
          <div style={{color: T.colors.silver, fontSize: 28, marginTop: 14, lineHeight: 1.48}}>
            الموقع — الخرطوم بحري
          </div>
        </div>
      </div>

      <div
        style={{
          backgroundColor: T.colors.panel,
          border: `2px solid ${T.colors.teal}`,
          padding: '22px 44px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{fontSize: 44, fontWeight: 700, color: T.colors.silver, lineHeight: 1.46}}>
          <LTR>{sc.whatsapp}</LTR>
          <span style={{fontSize: 28, color: T.colors.muted, marginRight: 16}}>واتساب واتصال</span>
        </div>
        <div style={{fontSize: 44, fontWeight: 700, color: T.colors.silver, lineHeight: 1.46}}>
          <LTR>{sc.phoneOnly}</LTR>
          <span style={{fontSize: 28, color: T.colors.muted, marginRight: 16}}>اتصال فقط</span>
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
      `url(${staticFile('rve-guillotine/Alexandria.ttf')})`,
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

  const progress = interpolate(frame, [0, T.totalFrames], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: T.colors.chassis,
        fontFamily: 'Alexandria, sans-serif',
        direction: 'rtl',
        overflow: 'hidden',
      }}
    >
      <Audio src={staticFile('rve-guillotine/soundtrack.wav')} />
      <Img
        src={staticFile('rve-guillotine/grain.png')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.07,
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
          height: 3,
          backgroundColor: T.colors.panel,
        }}
      >
        <div style={{width: `${progress}%`, height: '100%', backgroundColor: T.colors.teal}} />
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
