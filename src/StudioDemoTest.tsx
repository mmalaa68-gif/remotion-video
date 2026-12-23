import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { slide } from '@remotion/transitions/slide';
import { fade } from '@remotion/transitions/fade';

const EASE_ED = Easing.bezier(0.16, 1, 0.3, 1);
const FONT_HEAD = "'Alexandria', 'Noto Sans Arabic', system-ui, sans-serif";
const FONT_BODY = "'IBM Plex Sans Arabic', 'Noto Sans Arabic', system-ui, sans-serif";

// إجمالي المدة بعد خصم 3 انتقالات × 15 فريم = 645 - 45 = 600 فريم = 20 ثانية بالضبط @ 30fps
export const STUDIO_DEMO_DURATION = 600;

const GoogleFonts: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@700;800;900&family=IBM+Plex+Sans+Arabic:wght@600;700&display=swap');
  `}</style>
);

// Scene 1: Studio Intro (120f = 4.0s)
const SceneIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 13, stiffness: 180, mass: 0.65 } });
  const subP = interpolate(frame, [20, 48], [0, 1], { easing: EASE_ED, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0b141a',
        justifyContent: 'center',
        alignItems: 'center',
        textAlign: 'center',
        paddingInline: 76,
        direction: 'rtl',
      }}
    >
      <div
        style={{
          fontFamily: FONT_HEAD,
          fontSize: 32,
          fontWeight: 800,
          color: '#0b141a',
          backgroundColor: '#e5b84b',
          padding: '12px 32px',
          borderRadius: 999,
          marginBottom: 42,
          transform: `scale(${pop})`,
        }}
      >
        اختبار الاستوديو الكامل
      </div>
      <div
        style={{
          fontFamily: FONT_HEAD,
          fontSize: 88,
          fontWeight: 900,
          color: '#f5f1e8',
          lineHeight: 1.25,
          transform: `scale(${interpolate(pop, [0, 1], [1.14, 1])})`,
        }}
      >
        مؤثرات صوتية
        <br />
        <span style={{ color: '#e5b84b' }}>وانتقالات حقيقية</span>
      </div>
      <div
        style={{
          fontFamily: FONT_BODY,
          fontSize: 38,
          fontWeight: 700,
          color: '#9fb0ba',
          marginTop: 34,
          opacity: subP,
        }}
      >
        @remotion/transitions · SFX · -14 LUFS
      </div>
    </AbsoluteFill>
  );
};

// Scene 2: Countdown + Correct Answer (210f = 7.0s)
const SceneCorrect: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const countStart = 30;
  const revealAt = 120; // 3 seconds countdown (30->60->90->120)
  const isCounting = frame >= countStart && frame < revealAt;
  const isRevealed = frame >= revealAt;
  const secLeft = Math.max(1, Math.ceil((revealAt - frame) / fps));
  const tickPop = isCounting
    ? spring({ frame: (frame - countStart) % fps, fps, config: { damping: 11, stiffness: 220, mass: 0.55 } })
    : 1;
  const revPop = isRevealed
    ? spring({ frame: frame - revealAt, fps, config: { damping: 12, stiffness: 180, mass: 0.65 } })
    : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isRevealed ? '#064e3b' : '#12202b',
        padding: '130px 72px 120px',
        direction: 'rtl',
        justifyContent: 'space-between',
        textAlign: 'center',
      }}
    >
      {/* صوت whoosh عند الدخول */}
      <Sequence from={0} durationInFrames={18}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.65} />
      </Sequence>
      {/* أصوات tick للعد التنازلي 3 - 2 - 1 */}
      <Sequence from={30} durationInFrames={10}><Audio src={staticFile('sfx/tick.wav')} volume={0.8} /></Sequence>
      <Sequence from={60} durationInFrames={10}><Audio src={staticFile('sfx/tick.wav')} volume={0.8} /></Sequence>
      <Sequence from={90} durationInFrames={10}><Audio src={staticFile('sfx/tick.wav')} volume={0.8} /></Sequence>
      {/* صوت الإجابة الصحيحة */}
      <Sequence from={revealAt} durationInFrames={20}><Audio src={staticFile('sfx/correct.wav')} volume={0.85} /></Sequence>

      <div style={{ fontFamily: FONT_HEAD, fontSize: 34, fontWeight: 800, color: '#e5b84b' }}>
        سؤال 01 · صح أم خطأ؟
      </div>

      <div style={{ fontFamily: FONT_HEAD, fontSize: 64, fontWeight: 900, color: '#f5f1e8', lineHeight: 1.45 }}>
        تم فتح السودان عام <span style={{ color: '#e5b84b' }}>1821م</span> باسم السلطان العثماني.
      </div>

      <div style={{ minHeight: 220, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        {!isRevealed && isCounting && (
          <div
            style={{
              width: 170,
              height: 170,
              borderRadius: '50%',
              border: '10px solid #e5b84b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT_HEAD,
              fontSize: 90,
              fontWeight: 900,
              color: '#e5b84b',
              transform: `scale(${interpolate(tickPop, [0, 1], [1.26, 1])})`,
            }}
          >
            {secLeft}
          </div>
        )}
        {isRevealed && (
          <div style={{ transform: `scale(${interpolate(revPop, [0, 1], [0.85, 1])})` }}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 82, fontWeight: 900, color: '#6ee7b7' }}>
              ✓ صح
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 40, fontWeight: 700, color: '#ecfdf5', marginTop: 18 }}>
              في عهد محمد علي باشا بموافقة السلطان محمود الثاني
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// Scene 3: Countdown + Wrong Answer (210f = 7.0s)
const SceneWrong: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const countStart = 30;
  const revealAt = 120;
  const isCounting = frame >= countStart && frame < revealAt;
  const isRevealed = frame >= revealAt;
  const secLeft = Math.max(1, Math.ceil((revealAt - frame) / fps));
  const tickPop = isCounting
    ? spring({ frame: (frame - countStart) % fps, fps, config: { damping: 11, stiffness: 220, mass: 0.55 } })
    : 1;
  const revPop = isRevealed
    ? spring({ frame: frame - revealAt, fps, config: { damping: 12, stiffness: 180, mass: 0.65 } })
    : 0;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isRevealed ? '#7f1d1d' : '#1b1d26',
        padding: '130px 72px 120px',
        direction: 'rtl',
        justifyContent: 'space-between',
        textAlign: 'center',
      }}
    >
      <Sequence from={0} durationInFrames={18}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.65} />
      </Sequence>
      <Sequence from={30} durationInFrames={10}><Audio src={staticFile('sfx/tick.wav')} volume={0.8} /></Sequence>
      <Sequence from={60} durationInFrames={10}><Audio src={staticFile('sfx/tick.wav')} volume={0.8} /></Sequence>
      <Sequence from={90} durationInFrames={10}><Audio src={staticFile('sfx/tick.wav')} volume={0.8} /></Sequence>
      <Sequence from={revealAt} durationInFrames={20}><Audio src={staticFile('sfx/wrong.wav')} volume={0.85} /></Sequence>

      <div style={{ fontFamily: FONT_HEAD, fontSize: 34, fontWeight: 800, color: '#e5b84b' }}>
        سؤال 02 · صح أم خطأ؟
      </div>

      <div style={{ fontFamily: FONT_HEAD, fontSize: 64, fontWeight: 900, color: '#f5f1e8', lineHeight: 1.45 }}>
        أُلغيت الخلافة الإسلامية رسمياً عام <span style={{ color: '#fca5a5' }}>1920م</span>.
      </div>

      <div style={{ minHeight: 220, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        {!isRevealed && isCounting && (
          <div
            style={{
              width: 170,
              height: 170,
              borderRadius: '50%',
              border: '10px solid #fca5a5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT_HEAD,
              fontSize: 90,
              fontWeight: 900,
              color: '#fca5a5',
              transform: `scale(${interpolate(tickPop, [0, 1], [1.26, 1])})`,
            }}
          >
            {secLeft}
          </div>
        )}
        {isRevealed && (
          <div style={{ transform: `scale(${interpolate(revPop, [0, 1], [0.85, 1])})` }}>
            <div style={{ fontFamily: FONT_HEAD, fontSize: 82, fontWeight: 900, color: '#fecaca' }}>
              ✗ خطأ
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 40, fontWeight: 700, color: '#fef2f2', marginTop: 18 }}>
              التصحيح: في 3 مارس عام 1924م
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// Scene 4: Clean Outro (105f = 3.5s)
const SceneOutro: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: '#0b141a',
      justifyContent: 'center',
      alignItems: 'center',
      textAlign: 'center',
      paddingInline: 76,
      direction: 'rtl',
    }}
  >
    <Sequence from={0} durationInFrames={18}>
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.65} />
    </Sequence>
    <div style={{ fontFamily: FONT_HEAD, fontSize: 72, fontWeight: 900, color: '#e5b84b', marginBottom: 24 }}>
      الاستوديو جاهز 100%
    </div>
    <div style={{ fontFamily: FONT_BODY, fontSize: 40, fontWeight: 700, color: '#f5f1e8', lineHeight: 1.6 }}>
      كل المؤثرات والانتقالات تعمل بسلاسة
    </div>
    <div
      style={{
        marginTop: 52,
        fontFamily: FONT_HEAD,
        fontSize: 30,
        fontWeight: 700,
        color: '#0b141a',
        backgroundColor: '#e5b84b',
        borderRadius: 999,
        padding: '18px 40px',
        direction: 'ltr',
      }}
    >
      mmalaa68-gif.github.io/ottoman-review
    </div>
  </AbsoluteFill>
);

export const StudioDemoTest: React.FC = () => (
  <AbsoluteFill>
    <GoogleFonts />
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={120}>
        <SceneIntro />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: 'from-left' })}
        timing={linearTiming({ durationInFrames: 15 })}
      />
      <TransitionSeries.Sequence durationInFrames={210}>
        <SceneCorrect />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: 'from-right' })}
        timing={linearTiming({ durationInFrames: 15 })}
      />
      <TransitionSeries.Sequence durationInFrames={210}>
        <SceneWrong />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: 15 })}
      />
      <TransitionSeries.Sequence durationInFrames={105}>
        <SceneOutro />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
