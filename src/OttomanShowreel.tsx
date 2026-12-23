import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const EASE_SNAP = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_WHIP = Easing.bezier(0.76, 0, 0.24, 1);

const FONT_HEAD = "'Alexandria', 'Noto Sans Arabic', system-ui, sans-serif";
const FONT_SERIF = "'Amiri', 'Noto Naskh Arabic', serif";
const FONT_BODY = "'IBM Plex Sans Arabic', 'Noto Sans Arabic', system-ui, sans-serif";

const C = {
  obsidian: '#061418',
  emerald: '#0f3632',
  emeraldBright: '#2da882',
  crimson: '#d1523c',
  gold: '#d4a648',
  goldLight: '#f6df9d',
  ivory: '#faf4e6',
};

export const OTTOMAN_SHOWREEL_DURATION = 1080; // 36 ثانية مريحة للقراءة @ 30fps

const GoogleFonts: React.FC = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Alexandria:wght@600;700;800;900&family=Amiri:wght@700&family=IBM+Plex+Sans+Arabic:wght@500;700&display=swap');
  `}</style>
);

// ============ BEAT 1: Year Roll + Expanding Gold Shockwaves (0 -> 65f) ============
const Beat1YearMorph: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const years = ['1071م', '1299م', '1453م', '1517م', '1821م', '1924م'];
  const idx = Math.min(years.length - 1, Math.floor(frame / 25));
  const localF = frame % 25;
  const pop = spring({ frame: localF, fps, config: { damping: 12, stiffness: 280, mass: 0.45 } });

  const isInvert = frame >= 126 && frame < 138;
  const ring1 = interpolate(frame, [0, 120], [0.2, 2.4], { easing: EASE_SNAP, extrapolateRight: 'clamp' });
  const ring2 = interpolate(frame, [20, 150], [0.15, 2.1], { easing: EASE_SNAP, extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isInvert ? C.ivory : C.obsidian,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        direction: 'rtl',
      }}
    >
      {/* موجات دائرية ذهبية */}
      <div
        style={{
          position: 'absolute',
          width: 680,
          height: 680,
          borderRadius: '50%',
          border: `4px solid ${isInvert ? C.obsidian : C.gold}`,
          opacity: interpolate(ring1, [0.2, 2.4], [0.85, 0]),
          transform: `scale(${ring1})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 560,
          height: 560,
          borderRadius: '50%',
          border: `3px solid ${isInvert ? C.crimson : C.emeraldBright}`,
          opacity: interpolate(ring2, [0.15, 2.1], [0.7, 0]),
          transform: `scale(${ring2})`,
        }}
      />

      {/* خطوط زوايا سريعة */}
      <div
        style={{
          position: 'absolute',
          width: 1400,
          height: 2,
          backgroundColor: isInvert ? C.obsidian : 'rgba(212,166,72,0.35)',
          transform: `rotate(${interpolate(frame, [0, 165], [-18, 8])}deg)`,
        }}
      />

      <div style={{ fontFamily: FONT_HEAD, fontSize: 34, fontWeight: 700, color: isInvert ? C.obsidian : C.goldLight, marginBottom: 24, letterSpacing: 2 }}>
        دولة الخلافة العثمانية
      </div>

      <div
        style={{
          fontFamily: FONT_HEAD,
          fontSize: 168,
          fontWeight: 900,
          color: isInvert ? C.obsidian : C.ivory,
          lineHeight: 1,
          transform: `scale(${interpolate(pop, [0, 1], [1.32, 1])})`,
          textShadow: isInvert ? 'none' : '0 10px 45px rgba(212,166,72,0.4)',
        }}
      >
        {years[idx]}
      </div>

      <div
        style={{
          marginTop: 34,
          height: 8,
          width: interpolate(frame, [0, 145], [60, 420], { easing: EASE_SNAP, extrapolateRight: 'clamp' }),
          borderRadius: 999,
          background: `linear-gradient(90deg, ${C.crimson}, ${C.goldLight}, ${C.emeraldBright})`,
        }}
      />
    </AbsoluteFill>
  );
};

// ============ BEAT 2: Split-Screen Editorial Whip (65 -> 140f) ============
const Beat2SplitVersus: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const topX = interpolate(frame, [0, 32], [110, 0], { easing: EASE_SNAP, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const botX = interpolate(frame, [10, 42], [-110, 0], { easing: EASE_SNAP, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const badgePop = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 11, stiffness: 200, mass: 0.6 } });
  const rot = interpolate(frame, [14, 52], [-180, 0], { easing: EASE_SNAP, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const wipeOut = interpolate(frame, [175, 195], [0, 100], { easing: EASE_WHIP, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ overflow: 'hidden', direction: 'rtl', clipPath: `inset(0% ${wipeOut}% 0% 0%)` }}>
      {/* النصف العلوي: سيفرز */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '50%',
          background: `linear-gradient(135deg, #541711 0%, ${C.crimson} 100%)`,
          transform: `translateX(${topX}%)`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          paddingInline: 60,
        }}
      >
        <div style={{ fontFamily: FONT_HEAD, fontSize: 36, fontWeight: 700, color: '#ffd1c7', marginBottom: 12 }}>
          أغسطس 1920م
        </div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 128, fontWeight: 900, color: C.ivory, lineHeight: 1.1 }}>
          سيفرز
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 40, fontWeight: 700, color: '#ffe6df', marginTop: 18 }}>
          تمزيق الدولة · نزع سلاح المضائق
        </div>
      </div>

      {/* النصف السفلي: لوزان */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '50%',
          background: `linear-gradient(135deg, #0b2b27 0%, ${C.emeraldBright} 100%)`,
          transform: `translateX(${botX}%)`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          paddingInline: 60,
        }}
      >
        <div style={{ fontFamily: FONT_HEAD, fontSize: 36, fontWeight: 700, color: '#c4ffe9', marginBottom: 12 }}>
          1923م
        </div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 128, fontWeight: 900, color: C.ivory, lineHeight: 1.1 }}>
          لوزان
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 40, fontWeight: 700, color: '#e6fff5', marginTop: 18 }}>
          بديلة لسيفرز · حيدة المضايق
        </div>
      </div>

      {/* شارة × وسطية دوارة */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: 170,
          height: 170,
          borderRadius: '50%',
          backgroundColor: C.goldLight,
          border: `10px solid ${C.obsidian}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT_HEAD,
          fontSize: 96,
          fontWeight: 900,
          color: C.obsidian,
          transform: `translate(-50%, -50%) scale(${badgePop}) rotate(${rot}deg)`,
          boxShadow: '0 20px 60px rgba(0,0,0,0.45)',
        }}
      >
        ×
      </div>
    </AbsoluteFill>
  );
};

// ============ BEAT 3: Live SVG Bezier Constellation Path (140 -> 225f) ============
const Beat3Constellation: React.FC = () => {
  const frame = useCurrentFrame();
  const drawP = interpolate(frame, [0, 140], [0, 1], { easing: EASE_SNAP, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const nodes = [
    { x: 240, y: 380, year: '1299م', label: 'تأسيس السلطنة', t: 18 },
    { x: 820, y: 740, year: '1453م', label: 'فتح القسطنطينية', t: 52 },
    { x: 250, y: 1140, year: '1517م', label: 'الريدانية والخلافة', t: 86 },
    { x: 780, y: 1520, year: '1924م', label: 'إلغاء الخلافة', t: 120 },
  ];

  const pathLen = 2600;

  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, ${C.emerald} 0%, ${C.obsidian} 75%)`, direction: 'rtl' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <path
          d="M 240 380 C 620 420, 820 520, 820 740 C 820 960, 250 920, 250 1140 C 250 1350, 560 1420, 780 1520"
          fill="none"
          stroke={C.gold}
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={pathLen}
          strokeDashoffset={pathLen * (1 - drawP)}
        />
      </svg>

      {nodes.map((n, i) => {
        const p = interpolate(frame, [n.t, n.t + 16], [0, 1], { easing: EASE_SNAP, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const pulse = 1 + 0.14 * Math.sin(frame * 0.25 + i);
        const alignLeft = n.x > 540;
        return (
          <div key={n.year} style={{ position: 'absolute', left: n.x, top: n.y }}>
            {/* هالة نبض */}
            <div
              style={{
                position: 'absolute',
                width: 84,
                height: 84,
                borderRadius: '50%',
                border: `3px solid ${C.goldLight}`,
                transform: `translate(-50%, -50%) scale(${p * pulse})`,
                opacity: p * 0.55,
              }}
            />
            <div
              style={{
                position: 'absolute',
                width: 40,
                height: 40,
                borderRadius: '50%',
                backgroundColor: C.goldLight,
                border: `6px solid ${C.obsidian}`,
                transform: `translate(-50%, -50%) scale(${p})`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: -54,
                [alignLeft ? 'right' : 'left']: 52,
                whiteSpace: 'nowrap',
                opacity: p,
                transform: `translateX(${interpolate(p, [0, 1], [alignLeft ? 28 : -28, 0])}px)`,
                textAlign: alignLeft ? 'right' : 'left',
              }}
            >
              <div style={{ fontFamily: FONT_HEAD, fontSize: 56, fontWeight: 900, color: C.goldLight, lineHeight: 1.05 }}>
                {n.year}
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 40, fontWeight: 700, color: C.ivory }}>
                {n.label}
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ============ BEAT 4: 3D Tilted Kinetic Marquee Ribbons (225 -> 305f) ============
const Beat4MarqueeRibbons: React.FC = () => {
  const frame = useCurrentFrame();
  const s1 = interpolate(frame, [0, 180], [160, -260]);
  const s2 = interpolate(frame, [0, 180], [-280, 140]);
  const s3 = interpolate(frame, [0, 180], [120, -240]);

  const Ribbon: React.FC<{ text: string; x: number; bg: string; fg: string; top: number; rot: number }> = ({
    text, x, bg, fg, top, rot,
  }) => (
    <div
      style={{
        position: 'absolute',
        top,
        left: -420,
        width: 2100,
        padding: '38px 0',
        backgroundColor: bg,
        color: fg,
        fontFamily: FONT_HEAD,
        fontSize: 78,
        fontWeight: 900,
        whiteSpace: 'nowrap',
        transform: `rotate(${rot}deg) translateX(${x}px)`,
        boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
        textAlign: 'center',
      }}
    >
      {text}
    </div>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: C.obsidian, overflow: 'hidden', perspective: 1200 }}>
      <Ribbon
        text="دولة الخلافة العثمانية  •  دولة الخلافة العثمانية  •  دولة الخلافة العثمانية"
        x={s1}
        bg={C.goldLight}
        fg={C.obsidian}
        top={420}
        rot={-8}
      />
      <Ribbon
        text="1821م فتح السودان  •  1516م مرج دابق  •  1821م فتح السودان"
        x={s2}
        bg={C.emeraldBright}
        fg={C.ivory}
        top={840}
        rot={6}
      />
      <Ribbon
        text="تاريخ ثالث ثانوي  •  السودان  •  تاريخ ثالث ثانوي"
        x={s3}
        bg={C.crimson}
        fg={C.ivory}
        top={1260}
        rot={-6}
      />
    </AbsoluteFill>
  );
};

// ============ BEAT 5: Rotating HUD Counter Burst (305 -> 375f) ============
const Beat5HudBurst: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const count = Math.round(
    interpolate(frame, [0, 78], [0, 625], { easing: EASE_SNAP, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
  );
  const rot1 = frame * 0.95;
  const rot2 = -frame * 0.65;
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 180, mass: 0.65 } });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 50%, #15423c 0%, ${C.obsidian} 70%)`,
        justifyContent: 'center',
        alignItems: 'center',
        direction: 'rtl',
      }}
    >
      <svg width={820} height={820} style={{ position: 'absolute', transform: `rotate(${rot1}deg)` }}>
        <circle cx={410} cy={410} r={340} fill="none" stroke={C.gold} strokeWidth={6} strokeDasharray="80 44 18 44" opacity={0.75} />
      </svg>
      <svg width={680} height={680} style={{ position: 'absolute', transform: `rotate(${rot2}deg)` }}>
        <circle cx={340} cy={340} r={270} fill="none" stroke={C.emeraldBright} strokeWidth={5} strokeDasharray="24 20" opacity={0.8} />
      </svg>

      <div style={{ textAlign: 'center', transform: `scale(${pop})` }}>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 196, fontWeight: 900, color: C.goldLight, lineHeight: 0.95 }}>
          {count}
        </div>
        <div style={{ fontFamily: FONT_HEAD, fontSize: 54, fontWeight: 800, color: C.ivory, marginTop: 18 }}>
          عاماً من التاريخ
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 34, fontWeight: 700, color: C.emeraldBright, marginTop: 16 }}>
          من 1299م حتى 1924م
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ============ BEAT 6: Clean Luxury Lockup + Gold Shimmer (375 -> 450f) ============
const Beat6Lockup: React.FC = () => {
  const frame = useCurrentFrame();
  const drawP = interpolate(frame, [0, 52], [0, 1], { easing: EASE_SNAP, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const shimmerX = interpolate(frame, [38, 110], [-120, 120], { easing: EASE_SNAP, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const textP = interpolate(frame, [14, 48], [0, 1], { easing: EASE_SNAP, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.obsidian,
        justifyContent: 'center',
        alignItems: 'center',
        paddingInline: 80,
        textAlign: 'center',
        direction: 'rtl',
      }}
    >
      {/* إطار ذهبي يُرسم حول العنوان */}
      <svg width={940} height={560} style={{ position: 'absolute' }}>
        <rect
          x={12}
          y={12}
          width={916}
          height={536}
          rx={36}
          fill="none"
          stroke={C.gold}
          strokeWidth={4}
          strokeDasharray={3000}
          strokeDashoffset={3000 * (1 - drawP)}
        />
      </svg>

      <div style={{ position: 'relative', overflow: 'hidden', padding: '18px 24px', opacity: textP }}>
        <div style={{ fontFamily: FONT_SERIF, fontSize: 82, fontWeight: 700, color: C.ivory, lineHeight: 1.3 }}>
          دولة الخلافة العثمانية
        </div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 38, fontWeight: 700, color: C.goldLight, marginTop: 18 }}>
          راجعها الآن أوفلاين بالبطاقات والاختبارات
        </div>
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${shimmerX}%`,
            width: '32%',
            background: 'linear-gradient(105deg, transparent 0%, rgba(246,223,157,0.34) 50%, transparent 100%)',
            pointerEvents: 'none',
          }}
        />
      </div>

      <div
        style={{
          marginTop: 48,
          fontFamily: FONT_HEAD,
          fontSize: 30,
          fontWeight: 700,
          color: C.goldLight,
          backgroundColor: 'rgba(212,166,72,0.14)',
          border: `2px solid ${C.gold}`,
          borderRadius: 999,
          padding: '18px 38px',
          direction: 'ltr',
          opacity: textP,
        }}
      >
        mmalaa68-gif.github.io/ottoman-review
      </div>
    </AbsoluteFill>
  );
};

export const OttomanShowreel: React.FC = () => (
  <AbsoluteFill>
    <GoogleFonts />
    <Sequence from={0} durationInFrames={165}>
      <Beat1YearMorph />
    </Sequence>
    <Sequence from={165} durationInFrames={195}>
      <Beat2SplitVersus />
    </Sequence>
    <Sequence from={360} durationInFrames={210}>
      <Beat3Constellation />
    </Sequence>
    <Sequence from={570} durationInFrames={180}>
      <Beat4MarqueeRibbons />
    </Sequence>
    <Sequence from={750} durationInFrames={165}>
      <Beat5HudBurst />
    </Sequence>
    <Sequence from={915} durationInFrames={165}>
      <Beat6Lockup />
    </Sequence>
  </AbsoluteFill>
);
