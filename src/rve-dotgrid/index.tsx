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

const SelectionBox: React.FC<{
  children: React.ReactNode;
  accent?: string;
}> = ({children, accent = T.colors.inkDark}) => (
  <div
    style={{
      position: 'relative',
      padding: '34px 42px',
      border: `2.5px dashed ${accent}`,
      backgroundColor: 'rgba(255, 255, 255, 0.72)',
      boxShadow: '0 22px 48px rgba(20, 22, 25, 0.14)',
    }}
  >
    {[
      {top: -8, left: -8},
      {top: -8, right: -8},
      {bottom: -8, left: -8},
      {bottom: -8, right: -8},
    ].map((pos, idx) => (
      <div
        key={idx}
        style={{
          position: 'absolute',
          width: 16,
          height: 16,
          borderRadius: 999,
          backgroundColor: accent,
          ...pos,
        }}
      />
    ))}
    {children}
  </div>
);

const CutoutBand: React.FC<{angleDeg?: number; top?: number; height?: number}> = ({
  angleDeg = -16,
  top = 780,
  height = 240,
}) => (
  <div
    style={{
      position: 'absolute',
      left: -220,
      right: -220,
      top,
      height,
      backgroundColor: T.colors.inkSlate,
      transform: `rotate(${angleDeg}deg)`,
      boxShadow: '0 26px 60px rgba(20, 22, 25, 0.25)',
      pointerEvents: 'none',
    }}
  />
);

const SceneOrigin: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sc = T.scenes[0];
  const sp = spring({frame, fps, config: {damping: 15, stiffness: 150}});
  const yearVal = Math.round(
    interpolate(frame, [0, 54], [1996, sc.year ?? 2001], {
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
        padding: '160px 80px 230px 80px',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 190,
          left: -90,
          width: 340,
          height: 140,
          borderRadius: 999,
          backgroundColor: T.colors.inkDark,
          boxShadow: '0 20px 44px rgba(0, 0, 0, 0.24)',
          transform: `translateY(${interpolate(sp, [0, 1], [-40, 0])}px)`,
        }}
      />
      <SelectionBox>
        <div style={{fontSize: 142, fontWeight: 800, color: T.colors.inkDark, lineHeight: 1.44}}>
          <LTR>{yearVal}</LTR>
        </div>
        <div style={{fontSize: 56, fontWeight: 700, color: T.colors.inkSlate, lineHeight: 1.52}}>
          {sc.title}
        </div>
        <div style={{fontSize: 36, color: T.colors.muted, marginTop: 10, lineHeight: 1.55}}>
          {sc.subtitle}
        </div>
      </SelectionBox>
    </AbsoluteFill>
  );
};

const ScenePause: React.FC = () => {
  const frame = useCurrentFrame();
  const sc = T.scenes[1];
  const shift = interpolate(frame, [0, 36], [90, 0], {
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
      <CutoutBand angleDeg={-18} top={860} height={220} />
      <div style={{position: 'relative', transform: `translateY(${shift}px)`}}>
        <div
          style={{
            fontSize: 78,
            fontWeight: 800,
            color: '#FFFFFF',
            lineHeight: 1.48,
          }}
        >
          <LTR>{sc.date}</LTR>
        </div>
        <div
          style={{
            fontSize: 56,
            fontWeight: 700,
            color: '#FFFFFF',
            marginTop: 10,
            lineHeight: 1.52,
          }}
        >
          {sc.title}
        </div>
        <div style={{fontSize: 36, color: '#D8DCE0', marginTop: 10, lineHeight: 1.55}}>
          {sc.subtitle}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SceneRelaunch: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sc = T.scenes[2];
  const sp = spring({frame, fps, config: {damping: 14, stiffness: 145}});

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        padding: '160px 78px 230px 78px',
        textAlign: 'center',
      }}
    >
      <SelectionBox accent={T.colors.accent}>
        <div style={{fontSize: 118, fontWeight: 800, color: T.colors.accent, lineHeight: 1.44}}>
          <LTR>{sc.year}</LTR>
        </div>
        <div
          style={{
            fontSize: 94,
            fontWeight: 800,
            color: T.colors.inkDark,
            transform: `scale(${interpolate(sp, [0, 1], [0.9, 1])})`,
            lineHeight: 1.46,
          }}
        >
          {sc.title}
        </div>
        <div
          style={{
            fontSize: 36,
            fontWeight: 600,
            color: T.colors.inkSlate,
            letterSpacing: 5,
            lineHeight: 1.48,
          }}
        >
          <LTR>{sc.enTitle}</LTR>
        </div>
        <div style={{fontSize: 40, color: T.colors.inkDark, marginTop: 26, lineHeight: 1.52}}>
          {sc.subtitle}
        </div>
        <div
          style={{
            marginTop: 14,
            padding: '10px 24px',
            backgroundColor: T.colors.inkDark,
            color: '#FFFFFF',
            fontSize: 30,
            lineHeight: 1.48,
          }}
        >
          <LTR>{sc.coords}</LTR>
        </div>
      </SelectionBox>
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
          fontSize: 62,
          fontWeight: 800,
          color: T.colors.inkDark,
          marginBottom: 34,
          textAlign: 'right',
          lineHeight: 1.48,
        }}
      >
        {sc.title}
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 22}}>
        {items.map((item, i) => {
          const f = Math.max(0, frame - i * 18);
          const sp = spring({frame: f, fps, config: {damping: 16, stiffness: 150}});
          return (
            <div
              key={item}
              style={{
                padding: '22px 28px',
                backgroundColor: '#FFFFFF',
                borderRight: `8px solid ${i === 0 ? T.colors.accent : T.colors.inkDark}`,
                boxShadow: '0 14px 28px rgba(20, 22, 25, 0.12)',
                color: T.colors.inkDark,
                fontSize: 39,
                fontWeight: 700,
                textAlign: 'right',
                lineHeight: 1.5,
                transform: `translateX(${interpolate(sp, [0, 1], [65, 0])}px)`,
                opacity: interpolate(f, [0, 8], [0, 1], {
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
    </AbsoluteFill>
  );
};

const SceneProof: React.FC = () => {
  const frame = useCurrentFrame();
  const sc = T.scenes[4];
  const val = Math.round(
    interpolate(frame, [0, 24], [sc.statStart ?? 20, sc.statTarget ?? 25], {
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
      <SelectionBox accent={T.colors.accent}>
        <div style={{fontSize: 154, fontWeight: 800, color: T.colors.inkDark, lineHeight: 1.44}}>
          <LTR>{`+${val}`}</LTR>
        </div>
        <div style={{fontSize: 54, fontWeight: 700, color: T.colors.accent, lineHeight: 1.5}}>
          {sc.title}
        </div>
      </SelectionBox>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 14,
          marginTop: 40,
        }}
      >
        {sectors.map((sec) => (
          <div
            key={sec}
            style={{
              padding: '10px 24px',
              backgroundColor: T.colors.inkDark,
              color: '#FFFFFF',
              fontSize: 32,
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
      <div style={{fontSize: 64, fontWeight: 800, color: T.colors.inkDark, lineHeight: 1.48}}>
        {sc.brandAr}
      </div>
      <div
        style={{
          fontSize: 30,
          fontWeight: 700,
          color: T.colors.accent,
          letterSpacing: 4,
          marginBottom: 40,
          lineHeight: 1.48,
        }}
      >
        <LTR>{sc.brandEn}</LTR>
      </div>

      <div style={{display: 'flex', flexDirection: 'row', gap: 44, marginBottom: 46}}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              padding: 14,
              boxShadow: '0 14px 30px rgba(0, 0, 0, 0.14)',
            }}
          >
            <Img src={staticFile('rve-dotgrid/qr_whatsapp.png')} style={{width: 280, height: 280}} />
          </div>
          <div style={{color: T.colors.inkDark, fontSize: 28, fontWeight: 700, marginTop: 14, lineHeight: 1.48}}>
            واتساب واتصال
          </div>
        </div>

        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              padding: 14,
              boxShadow: '0 14px 30px rgba(0, 0, 0, 0.14)',
            }}
          >
            <Img src={staticFile('rve-dotgrid/qr_location.png')} style={{width: 280, height: 280}} />
          </div>
          <div style={{color: T.colors.inkDark, fontSize: 28, fontWeight: 700, marginTop: 14, lineHeight: 1.48}}>
            الموقع — الخرطوم بحري
          </div>
        </div>
      </div>

      <div
        style={{
          backgroundColor: T.colors.inkDark,
          border: `3px solid ${T.colors.accent}`,
          padding: '22px 44px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{fontSize: 44, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.46}}>
          <LTR>{sc.whatsapp}</LTR>
          <span style={{fontSize: 28, color: '#D8DCE0', marginRight: 16}}>واتساب واتصال</span>
        </div>
        <div style={{fontSize: 44, fontWeight: 700, color: '#FFFFFF', lineHeight: 1.46}}>
          <LTR>{sc.phoneOnly}</LTR>
          <span style={{fontSize: 28, color: '#D8DCE0', marginRight: 16}}>اتصال فقط</span>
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
      `url(${staticFile('rve-dotgrid/Alexandria.ttf')})`,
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
        backgroundColor: T.colors.canvas,
        backgroundImage: `radial-gradient(${T.colors.gridDot} 1.6px, transparent 1.6px)`,
        backgroundSize: '36px 36px',
        fontFamily: 'Alexandria, sans-serif',
        direction: 'rtl',
        overflow: 'hidden',
      }}
    >
      <Audio src={staticFile('rve-dotgrid/soundtrack.wav')} />
      <Img
        src={staticFile('rve-dotgrid/grain.png')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.06,
          mixBlendMode: 'multiply',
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
          backgroundColor: 'rgba(20, 22, 25, 0.16)',
        }}
      >
        <div style={{width: `${progress}%`, height: '100%', backgroundColor: T.colors.accent}} />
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
