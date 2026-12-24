import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export const SEVRES_EDITORIAL_DURATION = 1110; // 37s @ 30fps

const P = {
  paper: '#F4EDE2',
  paperDeep: '#EAE0D0',
  ink: '#121212',
  muted: '#4A463F',
  crimson: '#A62626',
  crimsonSoft: '#F2DDDD',
  emerald: '#165B3F',
  emeraldSoft: '#DCEAE3',
  rule: 'rgba(18, 18, 18, 0.22)',
  font: "'Cairo', 'Noto Sans Arabic', 'Segoe UI', Tahoma, Arial, sans-serif",
};

/** Arabic RTL Word-by-Word Wipe (never splits Arabic letters) */
const ArabicWordWipe: React.FC<{
  text: string;
  startFrame?: number;
  stagger?: number;
  style?: React.CSSProperties;
}> = ({ text, startFrame = 0, stagger = 5, style }) => {
  const frame = useCurrentFrame();
  const words = text.split(' ');
  return (
    <div
      dir="rtl"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0 0.28em',
        ...style,
      }}
    >
      {words.map((w, i) => {
        const local = Math.max(0, frame - (startFrame + i * stagger));
        const pct = interpolate(local, [0, 12], [100, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const y = interpolate(local, [0, 12], [18, 0], {
          extrapolateLeft: 'clamp',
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

/** Subtle archival paper dot grid (pure CSS, zero network) */
const PaperCanvas: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill
    dir="rtl"
    style={{
      backgroundColor: P.paper,
      fontFamily: P.font,
      color: P.ink,
      overflow: 'hidden',
      backgroundImage:
        'radial-gradient(rgba(18,18,18,0.06) 1.5px, transparent 1.5px)',
      backgroundSize: '28px 28px',
    }}
  >
    {/* Thin editorial print frame */}
    <div
      style={{
        position: 'absolute',
        inset: '46px 40px',
        border: `2px solid ${P.rule}`,
        pointerEvents: 'none',
      }}
    />
    {children}
  </AbsoluteFill>
);

/* Scene 1: Editorial Masthead & RTL Word Wipe (0 - 5s = 150 frames) */
const MastheadScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ruleScale = interpolate(frame, [4, 28], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const stamp = spring({
    frame: Math.max(0, frame - 52),
    fps,
    config: { damping: 14, stiffness: 150 },
  });

  return (
    <PaperCanvas>
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} />
      <AbsoluteFill
        style={{
          padding: '96px 76px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {/* Top Masthead */}
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 28,
              fontWeight: 800,
              color: P.muted,
              marginBottom: 18,
            }}
          >
            <span>الأرشيف التاريخي • عدد خاص</span>
            <span>تاريخ الثالث ثانوي</span>
          </div>
          <div
            style={{
              height: 5,
              width: '100%',
              backgroundColor: P.ink,
              transformOrigin: 'right center',
              transform: `scaleX(${ruleScale})`,
            }}
          />
          <div
            style={{
              height: 2,
              width: '100%',
              backgroundColor: P.ink,
              marginTop: 6,
              transformOrigin: 'right center',
              transform: `scaleX(${ruleScale})`,
            }}
          />
        </div>

        {/* Center Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
          <div
            style={{
              display: 'inline-flex',
              alignSelf: 'flex-start',
              backgroundColor: P.crimson,
              color: P.paper,
              padding: '10px 28px',
              fontSize: 30,
              fontWeight: 800,
              letterSpacing: 0.5,
            }}
          >
            ملف المقارنة الدبلوماسية
          </div>

          <ArabicWordWipe
            text="معاهدتان غيّرتا مصير الخلافة"
            startFrame={10}
            stagger={7}
            style={{
              fontSize: 94,
              fontWeight: 900,
              lineHeight: 1.2,
              color: P.ink,
            }}
          />

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 28,
              marginTop: 12,
              opacity: stamp,
              transform: `scale(${interpolate(stamp, [0, 1], [1.18, 1])})`,
              transformOrigin: 'right center',
            }}
          >
            <div
              style={{
                border: `5px solid ${P.crimson}`,
                color: P.crimson,
                padding: '16px 34px',
                fontSize: 54,
                fontWeight: 900,
                transform: 'rotate(-2deg)',
              }}
            >
              سيفرز 1920م
            </div>
            <div style={{ fontSize: 58, fontWeight: 900, color: P.muted }}>×</div>
            <div
              style={{
                border: `5px solid ${P.emerald}`,
                color: P.emerald,
                padding: '16px 34px',
                fontSize: 54,
                fontWeight: 900,
                transform: 'rotate(2deg)',
              }}
            >
              لوزان 1923م
            </div>
          </div>
        </div>

        {/* Bottom Index */}
        <div
          style={{
            borderTop: `2px solid ${P.rule}`,
            paddingTop: 22,
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 28,
            fontWeight: 700,
            color: P.muted,
          }}
        >
          <span>الوحدة الثالثة • الدولة العثمانية</span>
          <span>1920 — 1924م</span>
        </div>
      </AbsoluteFill>
    </PaperCanvas>
  );
};

/* Scene 2: Sliding Comparison Wipe (5 - 13s = 240 frames) */
const ComparisonSliderScene: React.FC = () => {
  const frame = useCurrentFrame();
  // Smooth dramatic sweep: starts showing Sevres, sweeps across to reveal Lausanne, settles at 50/50 split!
  const splitPct = interpolate(
    frame,
    [0, 35, 95, 165],
    [15, 86, 18, 50],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill dir="rtl" style={{ fontFamily: P.font, overflow: 'hidden' }}>
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} />

      {/* Bottom Layer: Lausanne (Right/Emerald) */}
      <AbsoluteFill
        style={{
          backgroundColor: P.emeraldSoft,
          padding: '120px 68px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          color: P.emerald,
        }}
      >
        <div style={{ fontSize: 32, fontWeight: 800 }}>البديل الدبلوماسي</div>
        <div style={{ textAlign: 'left', marginLeft: 0 }}>
          <div style={{ fontSize: 168, fontWeight: 900, lineHeight: 0.95 }}>1923</div>
          <div style={{ fontSize: 78, fontWeight: 900, color: P.ink, marginTop: 12 }}>
            معاهدة لوزان
          </div>
          <div
            style={{
              fontSize: 44,
              fontWeight: 700,
              color: P.ink,
              marginTop: 28,
              lineHeight: 1.5,
              maxWidth: 430,
              marginRight: 'auto',
            }}
          >
            أبرمت مع مصطفى كمال أتاتورك بديلةً لسيفرز
          </div>
        </div>
        <div style={{ fontSize: 30, fontWeight: 800, color: P.emerald }}>
          نتيجتها: قيام تركيا الحديثة
        </div>
      </AbsoluteFill>

      {/* Top Clipped Layer: Sevres (Left/Crimson) */}
      <AbsoluteFill
        style={{
          backgroundColor: P.crimsonSoft,
          clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
          padding: '120px 68px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          color: P.crimson,
        }}
      >
        <div style={{ fontSize: 32, fontWeight: 800 }}>المرحلة الأولى</div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 168, fontWeight: 900, lineHeight: 0.95 }}>1920</div>
          <div style={{ fontSize: 78, fontWeight: 900, color: P.ink, marginTop: 12 }}>
            معاهدة سيفرز
          </div>
          <div
            style={{
              fontSize: 44,
              fontWeight: 700,
              color: P.ink,
              marginTop: 28,
              lineHeight: 1.5,
              maxWidth: 430,
            }}
          >
            وقّعت بفرنسا بعد هزيمة تركيا لتمزيق الخلافة
          </div>
        </div>
        <div style={{ fontSize: 30, fontWeight: 800, color: P.crimson }}>
          نتيجتها: إذلال وتقسيم الدولة
        </div>
      </AbsoluteFill>

      {/* Vertical Ink Divider Handle */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          right: `${splitPct}%`,
          width: 8,
          backgroundColor: P.ink,
          transform: 'translateX(50%)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 78,
            height: 78,
            borderRadius: 999,
            backgroundColor: P.ink,
            color: P.paper,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 34,
            fontWeight: 900,
          }}
        >
          ⇆
        </div>
      </div>

      {/* Top Centered Header Badge */}
      <div
        style={{
          position: 'absolute',
          top: 76,
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: P.ink,
          color: P.paper,
          padding: '14px 36px',
          fontSize: 30,
          fontWeight: 800,
          whiteSpace: 'nowrap',
        }}
      >
        الظرف التاريخي والهدف
      </div>
    </AbsoluteFill>
  );
};

/* Scene 3: 3D Perspective Card Flip (13 - 21s = 240 frames) */
const CardFlipScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const flipProgress = spring({
    frame: Math.max(0, frame - 92),
    fps,
    config: { damping: 16, stiffness: 85 },
  });
  const rotY = interpolate(flipProgress, [0, 1], [0, 180]);

  return (
    <PaperCanvas>
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
      <AbsoluteFill
        style={{
          padding: '110px 72px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 44,
        }}
      >
        <div style={{ fontSize: 32, fontWeight: 800, color: P.muted }}>
          البند الأول في الامتحان
        </div>
        <div style={{ fontSize: 64, fontWeight: 900, color: P.ink, textAlign: 'center', lineHeight: 1.25 }}>
          أدرنة وأزمير والأناضول
        </div>

        {/* 3D Flip Container */}
        <div
          style={{
            width: '100%',
            height: 820,
            perspective: 1600,
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              transformStyle: 'preserve-3d',
              transform: `rotateY(${rotY}deg)`,
            }}
          >
            {/* Front: Sevres */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backfaceVisibility: 'hidden',
                backgroundColor: P.crimson,
                color: P.paper,
                padding: '64px 56px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                border: `4px solid ${P.ink}`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 34, fontWeight: 800 }}>
                <span>في معاهدة سيفرز</span>
                <span>1920م</span>
              </div>
              <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.4 }}>
                مُنحت أدرنة وأزمير لليونان، وقُسّمت بقية أراضي الأناضول.
              </div>
              <div style={{ fontSize: 32, fontWeight: 700, borderTop: '2px solid rgba(255,255,255,0.35)', paddingTop: 22 }}>
                النتيجة: تمزيق قلب الدولة التركية
              </div>
            </div>

            {/* Back: Lausanne */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
                backgroundColor: P.emerald,
                color: P.paper,
                padding: '64px 56px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                border: `4px solid ${P.ink}`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 34, fontWeight: 800 }}>
                <span>في معاهدة لوزان</span>
                <span>1923م</span>
              </div>
              <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.4 }}>
                احتفظت تركيا بالقسطنطينية وشرق تراقيا وأزمير والأناضول.
              </div>
              <div style={{ fontSize: 32, fontWeight: 700, borderTop: '2px solid rgba(255,255,255,0.35)', paddingTop: 22 }}>
                النتيجة: استعادة السيادة على الأناضول
              </div>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </PaperCanvas>
  );
};

/* Scene 4: Swiss Editorial Grid (Straits & Arab Lands) (21 - 29s = 240 frames) */
const EditorialGridScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const row1 = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 18, stiffness: 120 } });
  const row2 = spring({ frame: Math.max(0, frame - 68), fps, config: { damping: 18, stiffness: 120 } });

  return (
    <PaperCanvas>
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.3} />
      <AbsoluteFill
        style={{
          padding: '104px 72px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 50,
        }}
      >
        <div>
          <div style={{ fontSize: 28, fontWeight: 800, color: P.crimson, marginBottom: 10 }}>
            البندان الثاني والثالث
          </div>
          <div style={{ fontSize: 66, fontWeight: 900, color: P.ink, lineHeight: 1.2 }}>
            المضايق والبلاد العربية
          </div>
          <div style={{ height: 5, width: 140, backgroundColor: P.ink, marginTop: 18 }} />
        </div>

        {/* Row 1: Straits */}
        <div
          style={{
            borderTop: `3px solid ${P.ink}`,
            borderBottom: `2px solid ${P.rule}`,
            padding: '36px 0',
            opacity: row1,
            transform: `translateY(${interpolate(row1, [0, 1], [24, 0])}px)`,
          }}
        >
          <div style={{ fontSize: 38, fontWeight: 900, color: P.ink, marginBottom: 24 }}>
            01 • المضايق البحرية
          </div>
          <div style={{ display: 'flex', gap: 28 }}>
            <div style={{ flex: 1, borderRight: `6px solid ${P.crimson}`, paddingRight: 22 }}>
              <div style={{ fontSize: 26, fontWeight: 800, color: P.crimson, marginBottom: 6 }}>سيفرز 1920م</div>
              <div style={{ fontSize: 38, fontWeight: 700, lineHeight: 1.45 }}>
                إشراف الحلفاء ونزع السلاح عن المضايق
              </div>
            </div>
            <div style={{ flex: 1, borderRight: `6px solid ${P.emerald}`, paddingRight: 22 }}>
              <div style={{ fontSize: 26, fontWeight: 800, color: P.emerald, marginBottom: 6 }}>لوزان 1923م</div>
              <div style={{ fontSize: 38, fontWeight: 700, lineHeight: 1.45 }}>
                حيدة المضايق وحرية المرور للجميع
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: Arab Lands */}
        <div
          style={{
            borderBottom: `3px solid ${P.ink}`,
            padding: '10px 0 40px 0',
            opacity: row2,
            transform: `translateY(${interpolate(row2, [0, 1], [24, 0])}px)`,
          }}
        >
          <div style={{ fontSize: 38, fontWeight: 900, color: P.ink, marginBottom: 24 }}>
            02 • البلاد العربية ومصر والسودان
          </div>
          <div style={{ display: 'flex', gap: 28 }}>
            <div style={{ flex: 1, borderRight: `6px solid ${P.crimson}`, paddingRight: 22 }}>
              <div style={{ fontSize: 26, fontWeight: 800, color: P.crimson, marginBottom: 6 }}>سيفرز 1920م</div>
              <div style={{ fontSize: 38, fontWeight: 700, lineHeight: 1.45 }}>
                استقلال الحجاز ودعم الحماية البريطانية على مصر
              </div>
            </div>
            <div style={{ flex: 1, borderRight: `6px solid ${P.emerald}`, paddingRight: 22 }}>
              <div style={{ fontSize: 26, fontWeight: 800, color: P.emerald, marginBottom: 6 }}>لوزان 1923م</div>
              <div style={{ fontSize: 38, fontWeight: 700, lineHeight: 1.45 }}>
                تنازل تركيا عن الشام والعراق وفلسطين والجزيرة وسيادتها الاسمية بمصر والسودان
              </div>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </PaperCanvas>
  );
};

/* Scene 5: Clock Wipe + Archival Verdict Stamp (29 - 37s = 240 frames) */
const VerdictStampScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stamp = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: { damping: 12, stiffness: 140 },
  });
  const revealAngle = interpolate(frame, [0, 26], [0, 360], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <PaperCanvas>
      <Audio src={staticFile('sfx/correct.wav')} volume={0.45} />
      <AbsoluteFill
        style={{
          backgroundColor: P.ink,
          color: P.paper,
          clipPath: `polygon(50% 50%, 50% -50%, ${revealAngle > 90 ? '150% 50%,' : ''}${revealAngle > 180 ? '50% 150%,' : ''}${revealAngle > 270 ? '-50% 50%,' : ''}${50 + 100 * Math.sin((revealAngle * Math.PI) / 180)}% ${50 - 100 * Math.cos((revealAngle * Math.PI) / 180)}%)`,
        }}
      />
      <AbsoluteFill
        style={{
          padding: '108px 72px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          color: P.paper,
        }}
      >
        <div style={{ fontSize: 30, fontWeight: 800, color: '#E5B45B', textAlign: 'center' }}>
          الخلاصة الرسمية للامتحان
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 38, alignItems: 'center', textAlign: 'center' }}>
          <div style={{ display: 'flex', gap: 22, width: '100%' }}>
            {[
              { yr: '1920م', label: 'سيفرز', c: '#F07B7B' },
              { yr: '1923م', label: 'لوزان', c: '#6EE7B7' },
              { yr: '1924م', label: 'إلغاء الخلافة', c: '#E5B45B' },
            ].map((item) => (
              <div
                key={item.yr}
                style={{
                  flex: 1,
                  border: `3px solid ${item.c}`,
                  padding: '32px 16px',
                  transform: `scale(${interpolate(stamp, [0, 1], [0.85, 1])})`,
                }}
              >
                <div style={{ fontSize: 56, fontWeight: 900, color: item.c }}>{item.yr}</div>
                <div style={{ fontSize: 34, fontWeight: 800, marginTop: 10 }}>{item.label}</div>
              </div>
            ))}
          </div>

          <div
            style={{
              fontSize: 52,
              fontWeight: 900,
              lineHeight: 1.45,
              maxWidth: 880,
              opacity: stamp,
            }}
          >
            لوزان لم تلغِ الخلافة —
            <br />
            <span style={{ color: '#E5B45B' }}>إلغاء الخلافة تمّ عام 1924م</span>
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#6EE7B7',
            color: P.ink,
            padding: '24px 32px',
            textAlign: 'center',
            fontSize: 34,
            fontWeight: 900,
          }}
        >
          راجع الأسئلة الآن: mmalaa68-gif.github.io/ottoman-review
        </div>
      </AbsoluteFill>
    </PaperCanvas>
  );
};

export const SevresLausanneEditorial: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: P.paper }}>
      <Sequence from={0} durationInFrames={150}>
        <MastheadScene />
      </Sequence>
      <Sequence from={150} durationInFrames={240}>
        <ComparisonSliderScene />
      </Sequence>
      <Sequence from={390} durationInFrames={240}>
        <CardFlipScene />
      </Sequence>
      <Sequence from={630} durationInFrames={240}>
        <EditorialGridScene />
      </Sequence>
      <Sequence from={870} durationInFrames={240}>
        <VerdictStampScene />
      </Sequence>
    </AbsoluteFill>
  );
};

export default SevresLausanneEditorial;
