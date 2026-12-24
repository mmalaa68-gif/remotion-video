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

const C = {
  navy: '#0D1520',
  navyDeep: '#060A10',
  gold: '#B89B5E',
  goldBright: '#E5CFA0',
  ivory: '#F6F2EA',
  paper: '#EFE9DC',
  paperDark: '#D8CEBA',
  ink: '#131C28',
};

const PaperGrainLayer: React.FC<{ opacity?: number }> = ({ opacity = 0.22 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      opacity,
      backgroundImage:
        'repeating-linear-gradient(12deg, rgba(13,21,32,0.03) 0px, rgba(13,21,32,0.03) 1px, transparent 1px, transparent 7px), radial-gradient(rgba(184,155,94,0.12) 1px, transparent 0)',
      backgroundSize: '100% 100%, 26px 26px',
    }}
  />
);

const Scene1FiberMacro: React.FC = () => {
  const frame = useCurrentFrame();
  const panX = interpolate(frame, [0, 121], [-180, 180]);
  const rakingLight = interpolate(frame, [0, 121], [-280, 1320]);

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(135deg, ${C.ivory} 0%, ${C.paperDark} 100%)`,
        overflow: 'hidden',
        fontFamily: CAIRO,
      }}
    >
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.28} />
      <PaperGrainLayer opacity={0.45} />

      <div
        style={{
          position: 'absolute',
          inset: -120,
          transform: `translateX(${panX * 0.35}px) scale(1.12)`,
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(13,21,32,0.05) 0 2px, transparent 2px 18px), repeating-linear-gradient(90deg, rgba(184,155,94,0.09) 0 1px, transparent 1px 28px)',
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          width: 240,
          transform: `translateX(${rakingLight}px) skewX(-22deg)`,
          background:
            'linear-gradient(90deg, transparent, rgba(255,252,245,0.65), transparent)',
        }}
      />

      <div
        style={{
          position: 'absolute',
          bottom: 140,
          right: 72,
          direction: 'rtl',
          backgroundColor: 'rgba(13,21,32,0.88)',
          color: C.ivory,
          padding: '18px 34px',
          borderRight: `6px solid ${C.gold}`,
          fontSize: 38,
          fontWeight: 700,
        }}
      >
        ألياف ورق عالية الكثافة
      </div>
    </AbsoluteFill>
  );
};

const Scene2PressCylinders: React.FC = () => {
  const frame = useCurrentFrame();
  const drumAngle = interpolate(frame, [0, 136], [0, 210]);
  const sheetY = interpolate(frame, [0, 136], [520, -480]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.navyDeep,
        justifyContent: 'center',
        alignItems: 'center',
        perspective: 1200,
        overflow: 'hidden',
        fontFamily: CAIRO,
      }}
    >
      <Audio src={staticFile('sfx/tick.wav')} volume={0.32} />

      <div
        style={{
          position: 'absolute',
          width: 780,
          height: 360,
          borderRadius: 180,
          background: `linear-gradient(180deg, #27384D 0%, ${C.navy} 48%, #05080D 100%)`,
          border: `2px solid ${C.gold}`,
          transform: `rotateX(${drumAngle * 0.25}deg) translateY(-190px)`,
          boxShadow: '0 30px 90px rgba(0,0,0,0.75)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          padding: '0 60px',
        }}
      >
        {[0, 1, 2, 3].map((k) => (
          <div
            key={k}
            style={{
              width: 18,
              height: 290,
              backgroundColor: k === 1 ? C.goldBright : 'rgba(246,242,234,0.22)',
            }}
          />
        ))}
      </div>

      <div
        style={{
          width: 660,
          height: 920,
          backgroundColor: C.ivory,
          borderTop: `10px solid ${C.gold}`,
          transform: `translateY(${sheetY * 0.42}px) rotateX(18deg)`,
          boxShadow: '0 30px 80px rgba(0,0,0,0.55)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 46,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', color: C.navy, fontWeight: 900, fontSize: 28 }}>
          <span>+</span>
          <span>PLATE REG</span>
          <span>+</span>
        </div>
        <div style={{ textAlign: 'center', color: C.navy, fontSize: 124, fontWeight: 900 }}>رقم</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: C.gold, fontWeight: 700, fontSize: 24 }}>
          <span>01</span>
          <span>RAQAM</span>
          <span>04</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene3InkTransfer: React.FC = () => {
  const frame = useCurrentFrame();
  const transfer = interpolate(frame, [12, 118], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const rollerX = interpolate(transfer, [0, 1], [860, -860]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#131C28',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        fontFamily: CAIRO,
      }}
    >
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.26} />

      <div
        style={{
          position: 'relative',
          width: 900,
          height: 1180,
          backgroundColor: C.ivory,
          boxShadow: '0 35px 100px rgba(0,0,0,0.6)',
          overflow: 'hidden',
        }}
      >
        <PaperGrainLayer opacity={0.35} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: `inset(0 ${Math.max(0, (1 - transfer) * 100)}% 0 0)`,
            background: `linear-gradient(90deg, ${C.navy} 0%, ${C.navy} 86%, ${C.gold} 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ color: C.ivory, fontSize: 180, fontWeight: 900 }}>رقم</span>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          width: 150,
          height: 1320,
          transform: `translateX(${rollerX}px)`,
          background: `linear-gradient(90deg, #05080D, ${C.gold}, ${C.navy}, #05080D)`,
          boxShadow: '0 0 60px rgba(0,0,0,0.85)',
        }}
      />
    </AbsoluteFill>
  );
};

const Scene4GuillotineTrim: React.FC = () => {
  const frame = useCurrentFrame();
  const bladeY = interpolate(frame, [0, 95], [160, 1760], { extrapolateRight: 'clamp' });
  const splitGap = interpolate(frame, [45, 125], [0, 52], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.navyDeep,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        fontFamily: CAIRO,
      }}
    >
      <Audio src={staticFile('sfx/tick.wav')} volume={0.34} />

      <div
        style={{
          width: 740,
          height: 520,
          backgroundColor: C.paper,
          borderLeft: `18px solid ${C.paperDark}`,
          borderBottom: `18px solid ${C.gold}`,
          transform: `translateY(${-splitGap}px)`,
          boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span style={{ color: C.navy, fontSize: 78, fontWeight: 900 }}>حواف مقصوصة بدقة</span>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 40,
          right: 40,
          top: bladeY,
          height: 10,
          background: `linear-gradient(90deg, ${C.goldBright}, #FFFFFF, ${C.gold})`,
          boxShadow: `0 0 28px ${C.goldBright}`,
        }}
      />
    </AbsoluteFill>
  );
};

const Scene5StudioProducts: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 18, stiffness: 90 } });
  const tilt = interpolate(frame, [0, 136], [-10, 10]);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 35%, #243448 0%, ${C.navyDeep} 82%)`,
        justifyContent: 'center',
        alignItems: 'center',
        perspective: 1400,
        fontFamily: CAIRO,
      }}
    >
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.24} />

      <div
        style={{
          position: 'relative',
          width: 820,
          height: 1080,
          transform: `rotateY(${tilt}deg) rotateX(12deg)`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 90,
            left: 80,
            width: 540,
            height: 740,
            backgroundColor: C.ivory,
            borderRight: `22px solid ${C.paperDark}`,
            boxShadow: '0 40px 90px rgba(0,0,0,0.65)',
            padding: 48,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ color: C.gold, fontSize: 24, letterSpacing: 8, fontWeight: 700 }}>
            CATALOGUE / EDITION
          </div>
          <div style={{ color: C.navy, fontSize: 120, fontWeight: 900, textAlign: 'center' }}>
            رقم
          </div>
          <div style={{ height: 4, backgroundColor: C.gold }} />
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: 110,
            right: 40,
            width: 490,
            height: 290,
            backgroundColor: C.navy,
            border: `2px solid ${C.gold}`,
            boxShadow: '0 32px 80px rgba(0,0,0,0.75)',
            transform: `translateY(${interpolate(p, [0, 1], [120, 0])}px)`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <div style={{ color: C.ivory, fontSize: 78, fontWeight: 900 }}>مطبعة رقم</div>
          <div style={{ color: C.goldBright, fontSize: 26, letterSpacing: 10, marginTop: 8 }}>
            RAQAM PRINT
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene6FoilMacro: React.FC = () => {
  const frame = useCurrentFrame();
  const glintX = interpolate(frame, [0, 136], [-500, 1200]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.ivory,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        fontFamily: CAIRO,
      }}
    >
      <Audio src={staticFile('sfx/tick.wav')} volume={0.3} />
      <PaperGrainLayer opacity={0.3} />

      <div
        style={{
          position: 'relative',
          width: 840,
          height: 520,
          backgroundColor: C.navy,
          border: `4px solid ${C.gold}`,
          boxShadow: '0 38px 95px rgba(13,21,32,0.35)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            color: C.goldBright,
            fontSize: 132,
            fontWeight: 900,
            textShadow: '0 4px 0 #6E582B, 0 18px 36px rgba(0,0,0,0.6)',
          }}
        >
          رقم
        </div>
        <div style={{ color: C.ivory, fontSize: 38, fontWeight: 700, marginTop: 12 }}>
          ختم ذهبي وتفاصيل بارزة
        </div>

        <div
          style={{
            position: 'absolute',
            top: -80,
            bottom: -80,
            width: 190,
            transform: `translateX(${glintX}px) skewX(-24deg)`,
            background:
              'linear-gradient(90deg, transparent, rgba(255,244,214,0.45), transparent)',
          }}
        />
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
        backgroundColor: C.navyDeep,
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: CAIRO,
        direction: 'rtl',
      }}
    >
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.32} />
      <div
        style={{
          opacity: enter,
          transform: `scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
          textAlign: 'center',
          padding: '64px 92px',
          border: `2px solid ${C.gold}`,
          background: `linear-gradient(180deg, ${C.navy} 0%, #091019 100%)`,
          boxShadow: '0 40px 110px rgba(0,0,0,0.75)',
        }}
      >
        <Img
          src={staticFile('raqam/logo.png')}
          style={{
            width: 260,
            height: 'auto',
            objectFit: 'contain',
            margin: '0 auto 24px',
            display: 'block',
          }}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        <div style={{ color: C.ivory, fontSize: 96, fontWeight: 900, lineHeight: 1.1 }}>
          مطبعة رقم
        </div>
        <div style={{ height: 2, backgroundColor: C.gold, margin: '28px 0 24px' }} />
        <div
          style={{
            color: C.goldBright,
            fontSize: 38,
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
        <Scene1FiberMacro />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t} />
      <TransitionSeries.Sequence durationInFrames={136}>
        <Scene2PressCylinders />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: 'from-left' })} timing={t} />
      <TransitionSeries.Sequence durationInFrames={136}>
        <Scene3InkTransfer />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t} />
      <TransitionSeries.Sequence durationInFrames={136}>
        <Scene4GuillotineTrim />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({ direction: 'from-right' })} timing={t} />
      <TransitionSeries.Sequence durationInFrames={136}>
        <Scene5StudioProducts />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t} />
      <TransitionSeries.Sequence durationInFrames={136}>
        <Scene6FoilMacro />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={t} />
      <TransitionSeries.Sequence durationInFrames={136}>
        <Scene7Signature />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
