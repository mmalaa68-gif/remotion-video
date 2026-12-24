import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { wipe } from '@remotion/transitions/wipe';
import { loadFont as loadAlexandria } from '@remotion/google-fonts/Alexandria';

// 140+140+130+140+170 - 4*15 = 660 frames (22s @ 30fps)
export const RAQAM_LUXURY_DURATION = 660;

const { fontFamily: ALEX } = loadAlexandria('normal', {
  weights: ['500', '700', '800'],
  subsets: ['arabic', 'latin'],
});

const B = {
  navy: '#0F1B2D',
  navyDeep: '#09111D',
  cotton: '#F5F2EC',
  foil: '#C2A467',
  graphite: '#2A2E35',
};

/** Subtle real print-press crop & registration marks */
const CropMarks: React.FC<{ color: string; opacity?: number }> = ({ color, opacity = 0.55 }) => {
  const m = 48;
  const len = 34;
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity }}>
      {/* Top-Left */}
      <div style={{ position: 'absolute', top: m, left: m, width: len, height: 2, backgroundColor: color }} />
      <div style={{ position: 'absolute', top: m, left: m, width: 2, height: len, backgroundColor: color }} />
      {/* Top-Right */}
      <div style={{ position: 'absolute', top: m, right: m, width: len, height: 2, backgroundColor: color }} />
      <div style={{ position: 'absolute', top: m, right: m, width: 2, height: len, backgroundColor: color }} />
      {/* Bottom-Left */}
      <div style={{ position: 'absolute', bottom: m, left: m, width: len, height: 2, backgroundColor: color }} />
      <div style={{ position: 'absolute', bottom: m, left: m, width: 2, height: len, backgroundColor: color }} />
      {/* Bottom-Right */}
      <div style={{ position: 'absolute', bottom: m, right: m, width: len, height: 2, backgroundColor: color }} />
      <div style={{ position: 'absolute', bottom: m, right: m, width: 2, height: len, backgroundColor: color }} />
    </div>
  );
};

/** Geometric Kufic-inspired emblem faithful to RAQAM PRINT brand lockup (no SVG <text>) */
const RaqamEmblem: React.FC<{ color: string; size?: number; progress?: number }> = ({
  color,
  size = 180,
  progress = 1,
}) => {
  const op = Math.min(1, Math.max(0, progress));
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      style={{ opacity: op, transform: `scale(${0.92 + 0.08 * op})` }}
    >
      {/* Two square dots above ق */}
      <rect x="64" y="8" width="14" height="14" fill={color} />
      <rect x="84" y="8" width="14" height="14" fill={color} />
      {/* Outer vertical right stroke + bottom L-bar */}
      <rect x="92" y="30" width="14" height="74" fill={color} />
      <rect x="26" y="90" width="80" height="14" fill={color} />
      {/* Inner geometric ق loop */}
      <rect x="52" y="30" width="32" height="14" fill={color} />
      <rect x="52" y="30" width="14" height="38" fill={color} />
      <rect x="52" y="54" width="32" height="14" fill={color} />
      {/* م square & descender */}
      <rect x="14" y="54" width="30" height="14" fill={color} />
      <rect x="14" y="54" width="14" height="58" fill={color} />
      <rect x="14" y="72" width="66" height="12" fill={color} />
    </svg>
  );
};

const ArabicLineWipe: React.FC<{
  text: string;
  start?: number;
  style?: React.CSSProperties;
}> = ({ text, start = 0, style }) => {
  const frame = useCurrentFrame();
  const words = text.split(' ');
  return (
    <div dir="rtl" style={{ display: 'flex', flexWrap: 'wrap', gap: '0 0.28em', ...style }}>
      {words.map((w, i) => {
        const t = Math.max(0, frame - (start + i * 7));
        const pct = interpolate(t, [0, 14], [100, 0], {
          easing: Easing.out(Easing.cubic),
          extrapolateRight: 'clamp',
        });
        const y = interpolate(t, [0, 14], [18, 0], {
          easing: Easing.out(Easing.cubic),
          extrapolateRight: 'clamp',
        });
        return (
          <span
            key={`${w}-${i}`}
            style={{
              display: 'inline-block',
              clipPath: `inset(0 0 0 ${pct}%)`,
              transform: `translateY(${y}px)`,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/* Beat 1: Macro Cotton Paper & Gold Foil Seam (140f) */
const PaperBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 140], [1.03, 1.11], { extrapolateRight: 'clamp' });
  const sheen = interpolate(frame, [20, 115], [-40, 140], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill dir="rtl" style={{ backgroundColor: B.navy, fontFamily: ALEX, overflow: 'hidden' }}>
      <Img
        src={staticFile('raqam/paper.jpg')}
        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})` }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(15,27,45,0.28) 0%, rgba(15,27,45,0.18) 42%, rgba(15,27,45,0.88) 100%)',
        }}
      />
      {/* Subtle sweeping foil light */}
      <div
        style={{
          position: 'absolute',
          top: -200,
          bottom: -200,
          left: `${sheen}%`,
          width: 180,
          background: 'linear-gradient(90deg, transparent 0%, rgba(194,164,103,0.18) 50%, transparent 100%)',
          transform: 'rotate(22deg)',
          pointerEvents: 'none',
        }}
      />
      <CropMarks color={B.foil} opacity={0.7} />

      <div style={{ position: 'absolute', bottom: 138, right: 78, left: 78 }}>
        <div style={{ width: 64, height: 3, backgroundColor: B.foil, marginBottom: 24 }} />
        <ArabicLineWipe
          text="الفكرة… تصبح ملمساً"
          start={14}
          style={{
            fontSize: 82,
            fontWeight: 800,
            color: B.cotton,
            lineHeight: 1.25,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* Beat 2: Precision Metallic Foil Press Roller (140f) */
const PressBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 140], [1.08, 1.01], { extrapolateRight: 'clamp' });
  const panX = interpolate(frame, [0, 140], [-14, 14], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill dir="rtl" style={{ backgroundColor: B.navyDeep, fontFamily: ALEX, overflow: 'hidden' }}>
      <Img
        src={staticFile('raqam/press.jpg')}
        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale}) translateX(${panX}px)` }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(9,17,29,0.82) 0%, rgba(9,17,29,0.22) 48%, rgba(9,17,29,0.88) 100%)',
        }}
      />
      <CropMarks color={B.cotton} opacity={0.5} />

      <div style={{ position: 'absolute', top: 136, right: 78, left: 78 }}>
        <div style={{ width: 64, height: 3, backgroundColor: B.foil, marginBottom: 22 }} />
        <ArabicLineWipe
          text="دقة تُرى… وتُلمس"
          start={12}
          style={{
            fontSize: 82,
            fontWeight: 800,
            color: B.cotton,
            lineHeight: 1.25,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* Beat 3: Material Triad Shutter — ورق • حبر • ذهب (130f) */
const TriadBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cols = [
    { label: 'ورق', sub: 'COTTON', bg: B.cotton, fg: B.navy, bar: B.navy },
    { label: 'حبر', sub: 'MIDNIGHT', bg: B.navy, fg: B.cotton, bar: B.foil },
    { label: 'ذهب', sub: 'FOIL', bg: B.foil, fg: B.navy, bar: B.navy },
  ];

  return (
    <AbsoluteFill dir="rtl" style={{ backgroundColor: B.navyDeep, fontFamily: ALEX, display: 'flex', flexDirection: 'column' }}>
      {cols.map((c, i) => {
        const p = spring({
          frame: Math.max(0, frame - i * 14),
          fps,
          config: { damping: 16, stiffness: 105 },
        });
        return (
          <div
            key={c.label}
            style={{
              flex: 1,
              backgroundColor: c.bg,
              color: c.fg,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '0 84px',
              clipPath: `inset(0 ${interpolate(p, [0, 1], [100, 0])}% 0 0)`,
            }}
          >
            <span style={{ fontSize: 112, fontWeight: 800 }}>{c.label}</span>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12 }}>
              <div style={{ width: 72, height: 3, backgroundColor: c.bar }} />
              <span dir="ltr" style={{ fontSize: 28, fontWeight: 700, letterSpacing: 6, opacity: 0.78 }}>
                {c.sub}
              </span>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* Beat 4: Midnight Monolith Foil-Stamp Brand Reveal (140f) */
const FoilRevealBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 15, stiffness: 95 } });
  const sweep = interpolate(frame, [28, 108], [-35, 135], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill dir="rtl" style={{ backgroundColor: B.navy, fontFamily: ALEX, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' }}>
      <CropMarks color={B.foil} opacity={0.62} />
      {/* Subtle light sweep across emblem */}
      <div
        style={{
          position: 'absolute',
          top: -150,
          bottom: -150,
          left: `${sweep}%`,
          width: 240,
          background: 'linear-gradient(90deg, transparent 0%, rgba(194,164,103,0.16) 50%, transparent 100%)',
          transform: 'rotate(20deg)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44 }}>
        <RaqamEmblem color={B.foil} size={220} progress={p} />
        <div
          style={{
            textAlign: 'center',
            opacity: p,
            transform: `translateY(${interpolate(p, [0, 1], [22, 0])}px)`,
          }}
        >
          <div style={{ fontSize: 92, fontWeight: 800, color: B.cotton, lineHeight: 1.15 }}>
            مطبعة رقم
          </div>
          <div
            dir="ltr"
            style={{
              fontSize: 38,
              fontWeight: 700,
              color: B.foil,
              letterSpacing: 10,
              marginTop: 14,
            }}
          >
            RAQAM PRINT
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* Beat 5: Museum Cotton Signature Closing (170f) */
const ClosingBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 100 } });
  const rule = interpolate(frame, [24, 64], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill dir="rtl" style={{ backgroundColor: B.cotton, fontFamily: ALEX, justifyContent: 'center', alignItems: 'center' }}>
      <CropMarks color={B.navy} opacity={0.35} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 38, opacity: p }}>
        <RaqamEmblem color={B.navy} size={170} progress={p} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 78, fontWeight: 800, color: B.navy, lineHeight: 1.2 }}>
            مطبعة رقم
          </div>
          <div
            dir="ltr"
            style={{
              fontSize: 34,
              fontWeight: 700,
              color: B.graphite,
              letterSpacing: 9,
              marginTop: 10,
            }}
          >
            RAQAM PRINT
          </div>
        </div>
        <div
          style={{
            width: 240,
            height: 3,
            backgroundColor: B.foil,
            transform: `scaleX(${rule})`,
          }}
        />
        <div style={{ fontSize: 36, fontWeight: 700, color: B.navy, opacity: rule }}>
          الأثر يبقى
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const RaqamLuxuryAd: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: B.navy }}>
      {/* Existing brand soundtrack with gentle fade in/out */}
      <Audio
        src={staticFile('assets/raqam-ink/music.mp3')}
        volume={(f) =>
          interpolate(f, [0, 24, RAQAM_LUXURY_DURATION - 48, RAQAM_LUXURY_DURATION], [0, 0.72, 0.72, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        }
      />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={140}>
          <PaperBeat />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: 'from-left' })}
          timing={linearTiming({ durationInFrames: 15 })}
        />

        <TransitionSeries.Sequence durationInFrames={140}>
          <PressBeat />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 15 })}
        />

        <TransitionSeries.Sequence durationInFrames={130}>
          <TriadBeat />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: 'from-bottom' })}
          timing={linearTiming({ durationInFrames: 15 })}
        />

        <TransitionSeries.Sequence durationInFrames={140}>
          <FoilRevealBeat />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: 15 })}
        />

        <TransitionSeries.Sequence durationInFrames={170}>
          <ClosingBeat />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};

export default RaqamLuxuryAd;
