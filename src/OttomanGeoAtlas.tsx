import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { geoMercator, geoPath, geoGraticule10 } from 'd3-geo';
import { feature } from 'topojson-client';
import { getLength, getPointAtLength, getTangentAtLength } from '@remotion/paths';
import { loadFont as loadAmiri } from '@remotion/google-fonts/Amiri';
import { loadFont as loadCairo } from '@remotion/google-fonts/Cairo';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const worldData = require('world-atlas/countries-110m.json');

export const OTTOMAN_GEO_DURATION = 990; // 33s @ 30fps

const { fontFamily: AMIRI } = loadAmiri('normal', {
  weights: ['700'],
  subsets: ['arabic'],
});
const { fontFamily: CAIRO } = loadCairo('normal', {
  weights: ['600', '700', '800', '900'],
  subsets: ['arabic'],
});

const A = {
  sea: '#0B1D29',
  seaDeep: '#06121A',
  land: '#DDD1BC',
  landStroke: '#294254',
  graticule: 'rgba(217, 164, 65, 0.12)',
  brass: '#D9A441',
  gold: '#E7B963',
  vermilion: '#C84337',
  teal: '#1F8A70',
  ink: '#0E161E',
  parchment: '#F7F1E6',
  cardBg: 'rgba(6, 18, 26, 0.94)',
};

type BranchId = 'origin' | 'east' | 'levant' | 'europe';

interface Stop {
  id: string;
  year: string;
  city: string;
  region: string;
  title: string;
  leader: string;
  note: string;
  coords: [number, number]; // [lon, lat]
  color: string;
  branch: BranchId;
  zoom: number;
  labelOffset: { dx: number; dy: number; anchor: 'left' | 'right' };
}

const STOPS: Stop[] = [
  {
    id: 'sogut',
    year: '1299م',
    city: 'سكوت',
    region: 'غرب الأناضول',
    title: 'تأسيس الدولة',
    leader: 'عثمان بن أرطغرل',
    note: 'إعلان قيام الإمارة العثمانية على تخوم الدولة البيزنطية.',
    coords: [30.18, 40.02],
    color: A.brass,
    branch: 'origin',
    zoom: 1.95,
    labelOffset: { dx: 20, dy: 28, anchor: 'left' },
  },
  {
    id: 'bursa',
    year: '1326م',
    city: 'بورصة',
    region: 'شمال غرب الأناضول',
    title: 'أول عاصمة منظمة',
    leader: 'أورخان غازي',
    note: 'تحوّلت الإمارة إلى دولة مستقرة ذات إدارة وجيش منظمين.',
    coords: [29.06, 40.18],
    color: A.brass,
    branch: 'origin',
    zoom: 1.95,
    labelOffset: { dx: -22, dy: 30, anchor: 'right' },
  },
  {
    id: 'constantinople',
    year: '1453م',
    city: 'القسطنطينية',
    region: 'مضيق البسفور',
    title: 'الفتح العظيم',
    leader: 'محمد الفاتح',
    note: 'سقوط الإمبراطورية البيزنطية واتخاذ المدينة عاصمة للخلافة.',
    coords: [28.98, 41.01],
    color: A.teal,
    branch: 'origin',
    zoom: 1.85,
    labelOffset: { dx: -20, dy: -66, anchor: 'right' },
  },
  {
    id: 'chaldiran',
    year: '1514م',
    city: 'جالديران',
    region: 'شرق الأناضول',
    title: 'معركة جالديران',
    leader: 'سليم الأول',
    note: 'تفوق المدفعية العثمانية ووقف التمدد الصفوي شرقاً.',
    coords: [44.08, 39.09],
    color: A.gold,
    branch: 'east',
    zoom: 1.65,
    labelOffset: { dx: 20, dy: -22, anchor: 'left' },
  },
  {
    id: 'marj',
    year: '1516م',
    city: 'مرج دابق',
    region: 'شمال حلب • الشام',
    title: 'ضم بلاد الشام',
    leader: 'سليم الأول',
    note: 'انتصار حاسم على المماليك فتح الطريق مباشرة نحو مصر.',
    coords: [37.25, 36.57],
    color: A.teal,
    branch: 'levant',
    zoom: 1.65,
    labelOffset: { dx: 20, dy: -16, anchor: 'left' },
  },
  {
    id: 'raydaniyya',
    year: '1517م',
    city: 'الريدانية',
    region: 'القاهرة • مصر',
    title: 'انتقال الخلافة',
    leader: 'سليم الأول',
    note: 'نهاية دولة المماليك وخضوع مصر والحجاز للدولة العثمانية.',
    coords: [31.24, 30.04],
    color: A.teal,
    branch: 'levant',
    zoom: 1.55,
    labelOffset: { dx: -22, dy: -16, anchor: 'right' },
  },
  {
    id: 'vienna',
    year: '1529م',
    city: 'فيينا',
    region: 'قلب أوروبا',
    title: 'حصار فيينا الأول',
    leader: 'سليمان القانوني',
    note: 'أقصى امتداد للجيوش العثمانية في القارة الأوروبية.',
    coords: [16.37, 48.21],
    color: A.vermilion,
    branch: 'europe',
    zoom: 1.6,
    labelOffset: { dx: -22, dy: -56, anchor: 'right' },
  },
  {
    id: 'sudan',
    year: '1821م',
    city: 'السودان',
    region: 'وادي النيل',
    title: 'دخول الحكم التركي المصري',
    leader: 'محمد علي باشا',
    note: 'ربط تاريخ السودان الحديث بالتطورات العثمانية في المنطقة.',
    coords: [32.56, 15.5],
    color: A.vermilion,
    branch: 'levant',
    zoom: 1.48,
    labelOffset: { dx: 22, dy: -22, anchor: 'left' },
  },
];

// Clean curved quadratic path helper (no overlapping straight spaghetti!)
function quadCurve(
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  bend: number
) {
  const mx = (p1.x + p2.x) / 2;
  const my = (p1.y + p2.y) / 2;
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const cx = mx + nx * bend;
  const cy = my + ny * bend;
  return {
    d: `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`,
    cx,
    cy,
  };
}

const INTRO_END = 90;  // 0 - 3s
const PER_STOP = 95;   // 8 * 95 = 760 frames (3 - 28.3s)
const OUTRO_START = INTRO_END + STOPS.length * PER_STOP; // 850 (28.3 - 33s)

export const OttomanGeoAtlas: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const map = useMemo(() => {
    const projection = geoMercator()
      .center([30.5, 33.0])
      .scale(1060)
      .translate([width * 0.5, height * 0.44]);

    const pathGen = geoPath(projection);
    const countries = (feature(worldData, worldData.objects.countries) as any).features;
    const graticule = pathGen(geoGraticule10()) || '';

    const pts = STOPS.map((s) => {
      const xy = projection(s.coords) || [width / 2, height / 2];
      return { ...s, x: xy[0], y: xy[1] };
    });

    const byId = Object.fromEntries(pts.map((p) => [p.id, p]));

    // Separate historically accurate campaign arcs originating from Constantinople
    const segments = [
      { id: 's1', fromStop: 0, toStop: 1, branch: 'origin' as BranchId, color: A.brass, d: quadCurve(byId.sogut, byId.bursa, -16).d },
      { id: 's2', fromStop: 1, toStop: 2, branch: 'origin' as BranchId, color: A.brass, d: quadCurve(byId.bursa, byId.constantinople, -18).d },
      { id: 's3', fromStop: 2, toStop: 3, branch: 'east' as BranchId, color: A.gold, d: quadCurve(byId.constantinople, byId.chaldiran, -55).d },
      { id: 's4', fromStop: 2, toStop: 4, branch: 'levant' as BranchId, color: A.teal, d: quadCurve(byId.constantinople, byId.marj, 38).d },
      { id: 's5', fromStop: 4, toStop: 5, branch: 'levant' as BranchId, color: A.teal, d: quadCurve(byId.marj, byId.raydaniyya, 28).d },
      { id: 's6', fromStop: 2, toStop: 6, branch: 'europe' as BranchId, color: A.vermilion, d: quadCurve(byId.constantinople, byId.vienna, -42).d },
      { id: 's7', fromStop: 5, toStop: 7, branch: 'levant' as BranchId, color: A.vermilion, d: quadCurve(byId.raydaniyya, byId.sudan, 44).d },
    ].map((seg) => ({ ...seg, length: getLength(seg.d) }));

    return { countries, pathGen, graticule, pts, segments };
  }, [width, height]);

  const isIntro = frame < INTRO_END;
  const isOutro = frame >= OUTRO_START;

  const activeIdx = Math.min(
    STOPS.length - 1,
    Math.max(0, Math.floor((frame - INTRO_END) / PER_STOP))
  );
  const activeStop = map.pts[activeIdx];
  const localFrame = Math.max(0, frame - (INTRO_END + activeIdx * PER_STOP));

  // Smooth cinematic camera glide targeting the active geographic coordinates!
  const camera = useMemo(() => {
    const centerX = width * 0.5;
    const centerY = height * 0.42;

    if (isIntro) {
      return {
        x: centerX,
        y: centerY,
        zoom: interpolate(frame, [0, INTRO_END], [0.98, 1.05], {
          easing: Easing.out(Easing.cubic),
          extrapolateRight: 'clamp',
        }),
      };
    }
    if (isOutro) {
      const prev = map.pts[STOPS.length - 1];
      const t = interpolate(frame, [OUTRO_START, OUTRO_START + 55], [0, 1], {
        easing: Easing.inOut(Easing.cubic),
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      return {
        x: interpolate(t, [0, 1], [prev.x, centerX]),
        y: interpolate(t, [0, 1], [prev.y, centerY]),
        zoom: interpolate(t, [0, 1], [prev.zoom, 1.0]),
      };
    }

    const fromPt =
      activeIdx === 0
        ? { x: centerX, y: centerY, zoom: 1.05 }
        : map.pts[activeIdx - 1];
    const toPt = map.pts[activeIdx];
    const glide = interpolate(localFrame, [0, 34], [0, 1], {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    return {
      x: interpolate(glide, [0, 1], [fromPt.x, toPt.x]),
      y: interpolate(glide, [0, 1], [fromPt.y, toPt.y]),
      zoom: interpolate(glide, [0, 1], [fromPt.zoom, toPt.zoom]),
    };
  }, [frame, isIntro, isOutro, activeIdx, localFrame, map.pts, width, height]);

  // Inverse scale so map labels remain razor-crisp and evenly sized regardless of zoom
  const labelScale = 1 / Math.pow(camera.zoom, 0.72);

  const introPop = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const cardPop = spring({ frame: Math.max(0, localFrame - 10), fps, config: { damping: 17, stiffness: 115 } });
  const outroPop = spring({ frame: Math.max(0, frame - OUTRO_START - 20), fps, config: { damping: 16, stiffness: 105 } });

  const camTx = width * 0.5 - camera.x * camera.zoom;
  const camTy = height * 0.42 - camera.y * camera.zoom;

  return (
    <AbsoluteFill dir="rtl" style={{ backgroundColor: A.sea, fontFamily: CAIRO, overflow: 'hidden' }}>
      {/* Audio Design */}
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.32} />
      {STOPS.map((_, i) => (
        <Sequence key={`t-${i}`} from={INTRO_END + i * PER_STOP + 8} durationInFrames={16}>
          <Audio src={staticFile('sfx/tick.wav')} volume={0.28} />
        </Sequence>
      ))}
      <Sequence from={OUTRO_START + 12} durationInFrames={45}>
        <Audio src={staticFile('sfx/correct.wav')} volume={0.44} />
      </Sequence>

      {/* Dynamic Camera Rig Layer */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width,
          height,
          transformOrigin: '0 0',
          transform: `translate(${camTx}px, ${camTy}px) scale(${camera.zoom})`,
        }}
      >
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <defs>
            <radialGradient id="oceanV2" cx="50%" cy="42%" r="72%">
              <stop offset="0%" stopColor="#133346" />
              <stop offset="100%" stopColor={A.seaDeep} />
            </radialGradient>
          </defs>
          <rect x={-600} y={-600} width={width + 1200} height={height + 1200} fill="url(#oceanV2)" />

          {/* Graticule lines */}
          <path d={map.graticule} fill="none" stroke={A.graticule} strokeWidth={1.1 / camera.zoom + 0.5} />

          {/* Natural Earth Countries */}
          {map.countries.map((f: any, idx: number) => (
            <path
              key={f.id || idx}
              d={map.pathGen(f) || ''}
              fill={A.land}
              fillOpacity={0.93}
              stroke={A.landStroke}
              strokeWidth={1.3 / Math.sqrt(camera.zoom)}
            />
          ))}

          {/* Non-crossing curved campaign arcs */}
          {map.segments.map((seg) => {
            const segStart = INTRO_END + seg.toStop * PER_STOP - 10;
            const visible = isOutro || (!isIntro && frame >= segStart);
            if (!visible) return null;

            const isCurrent = !isOutro && activeIdx === seg.toStop;
            const drawPct = isOutro
              ? 1
              : interpolate(frame, [segStart, segStart + 38], [0, 1], {
                  easing: Easing.out(Easing.cubic),
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
            const drawnLen = Math.max(0.01, seg.length * drawPct);
            const pt = getPointAtLength(seg.d, drawnLen);
            const tan = getTangentAtLength(seg.d, drawnLen);
            const angle = (Math.atan2(tan.y, tan.x) * 180) / Math.PI;

            return (
              <g key={seg.id} opacity={isCurrent || isOutro ? 1 : 0.42}>
                <path
                  d={seg.d}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={(isCurrent ? 6.2 : 4.0) / Math.sqrt(camera.zoom)}
                  strokeLinecap="round"
                  strokeDasharray={seg.length}
                  strokeDashoffset={seg.length - drawnLen}
                />
                {isCurrent && (
                  <g transform={`translate(${pt.x}, ${pt.y}) rotate(${angle}) scale(${1 / Math.sqrt(camera.zoom)})`}>
                    <polygon points="15,0 -10,-8 -5,0 -10,8" fill={A.brass} stroke={A.ink} strokeWidth="2.2" />
                  </g>
                )}
              </g>
            );
          })}

          {/* Markers + Cinematic Shockwave Ring */}
          {map.pts.map((p, i) => {
            const reached = isOutro || (!isIntro && frame >= INTRO_END + i * PER_STOP);
            const isActive = !isIntro && !isOutro && i === activeIdx;
            if (!reached) return null;

            const inv = 1 / Math.sqrt(camera.zoom);
            const pulse = (localFrame % 32) / 32;

            return (
              <g key={p.id}>
                {isActive && (
                  <>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={(16 + pulse * 30) * inv}
                      fill="none"
                      stroke={p.color}
                      strokeWidth={3.2 * inv}
                      opacity={Math.max(0.08, 1 - pulse)}
                    />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={(12 + ((pulse + 0.5) % 1) * 24) * inv}
                      fill="none"
                      stroke={A.parchment}
                      strokeWidth={1.6 * inv}
                      opacity={Math.max(0.08, 0.7 - ((pulse + 0.5) % 1) * 0.7)}
                    />
                  </>
                )}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={(isActive ? 11.5 : 6.8) * inv}
                  fill={isActive ? p.color : A.ink}
                  stroke={A.parchment}
                  strokeWidth={(isActive ? 3.2 : 2.2) * inv}
                />
              </g>
            );
          })}
        </svg>

        {/* Counter-scaled Crisp HTML dir="rtl" Map Labels */}
        {!isIntro &&
          map.pts.map((p, i) => {
            const reached = isOutro || frame >= INTRO_END + i * PER_STOP;
            const isActive = !isOutro && i === activeIdx;
            if (!reached) return null;

            // Show subtle city labels on non-active stops to avoid clutter
            const showFull = isActive || isOutro;

            return (
              <div
                key={`lbl-${p.id}`}
                style={{
                  position: 'absolute',
                  left: p.labelOffset.anchor === 'left' ? p.x + p.labelOffset.dx : undefined,
                  right: p.labelOffset.anchor === 'right' ? width - p.x - p.labelOffset.dx : undefined,
                  top: p.y + p.labelOffset.dy,
                  transform: `scale(${labelScale})`,
                  transformOrigin: p.labelOffset.anchor === 'left' ? 'left center' : 'right center',
                  backgroundColor: isActive ? p.color : 'rgba(6, 18, 26, 0.86)',
                  color: isActive ? A.ink : A.parchment,
                  border: `1.5px solid ${isActive ? A.ink : 'rgba(217,164,65,0.65)'}`,
                  borderRadius: 10,
                  padding: showFull ? '6px 14px' : '4px 10px',
                  fontSize: showFull ? 23 : 17,
                  fontWeight: 800,
                  whiteSpace: 'nowrap',
                  opacity: isActive ? 1 : isOutro ? 0.92 : 0.56,
                  lineHeight: 1.2,
                }}
              >
                {showFull ? `${p.year} • ${p.city}` : p.city}
              </div>
            );
          })}
      </div>

      {/* Subtle Vignette + Crisp Outer Frame */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 42%, transparent 48%, rgba(6,18,26,0.58) 100%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: '36px 32px',
          border: '1.8px solid rgba(217, 164, 65, 0.5)',
          pointerEvents: 'none',
        }}
      />

      {/* Top HUD Bar */}
      <div
        style={{
          position: 'absolute',
          top: 64,
          right: 56,
          left: 56,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            backgroundColor: A.cardBg,
            border: `1.5px solid ${A.brass}`,
            borderRadius: 12,
            padding: '10px 26px',
            color: A.brass,
            fontSize: 25,
            fontWeight: 800,
          }}
        >
          أطلس التمدد العثماني
        </div>
        {!isIntro && !isOutro && (
          <div
            style={{
              backgroundColor: A.cardBg,
              border: `1.5px solid ${activeStop.color}99`,
              borderRadius: 12,
              padding: '10px 22px',
              color: A.parchment,
              fontSize: 24,
              fontWeight: 800,
            }}
          >
            {activeStop.region}
          </div>
        )}
      </div>

      {/* Intro Overlay */}
      {isIntro && (
        <AbsoluteFill
          style={{
            background: 'linear-gradient(180deg, rgba(6,18,26,0.54) 0%, rgba(6,18,26,0.82) 100%)',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '0 72px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 800, color: A.brass, marginBottom: 18, opacity: introPop }}>
            الوحدة الثالثة • تاريخ الثالث ثانوي
          </div>
          <div
            style={{
              fontFamily: AMIRI,
              fontSize: 112,
              fontWeight: 700,
              color: A.parchment,
              lineHeight: 1.24,
              opacity: introPop,
              transform: `translateY(${interpolate(introPop, [0, 1], [28, 0])}px)`,
            }}
          >
            أطلس الدولة العثمانية
          </div>
          <div style={{ fontSize: 38, fontWeight: 700, color: '#D7E2E9', marginTop: 24, opacity: introPop }}>
            8 محطات جغرافية من سكوت حتى فيينا والسودان
          </div>
        </AbsoluteFill>
      )}

      {/* Sleek Lower Cinematic Dossier Card */}
      {!isIntro && !isOutro && (
        <div
          style={{
            position: 'absolute',
            bottom: 84,
            right: 52,
            left: 52,
            backgroundColor: A.cardBg,
            border: `1.5px solid ${activeStop.color}88`,
            borderRight: `10px solid ${activeStop.color}`,
            borderRadius: 22,
            overflow: 'hidden',
            opacity: cardPop,
            transform: `translateY(${interpolate(cardPop, [0, 1], [26, 0])}px)`,
          }}
        >
          <div style={{ padding: '30px 36px 26px 36px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
                <span style={{ fontFamily: AMIRI, fontSize: 64, fontWeight: 700, color: activeStop.color, lineHeight: 1 }}>
                  {activeStop.year}
                </span>
                <span style={{ fontSize: 40, fontWeight: 900, color: A.parchment }}>
                  {activeStop.title}
                </span>
              </div>
              <div
                style={{
                  backgroundColor: activeStop.color,
                  color: A.ink,
                  padding: '7px 20px',
                  borderRadius: 10,
                  fontSize: 25,
                  fontWeight: 900,
                }}
              >
                {activeStop.leader}
              </div>
            </div>

            <div style={{ fontSize: 33, fontWeight: 700, color: '#E8EFF3', lineHeight: 1.48 }}>
              {activeStop.note}
            </div>
          </div>

          {/* Minimal Bottom Progress Strip */}
          <div style={{ height: 6, width: '100%', backgroundColor: 'rgba(255,255,255,0.12)' }}>
            <div
              style={{
                height: '100%',
                width: `${((activeIdx + Math.min(1, localFrame / PER_STOP)) / STOPS.length) * 100}%`,
                backgroundColor: activeStop.color,
              }}
            />
          </div>
        </div>
      )}

      {/* Outro Three-Continent Panorama Card */}
      {isOutro && (
        <div
          style={{
            position: 'absolute',
            bottom: 84,
            right: 52,
            left: 52,
            backgroundColor: A.cardBg,
            border: `2px solid ${A.brass}`,
            borderRadius: 24,
            padding: '36px 40px',
            textAlign: 'center',
            opacity: outroPop,
            transform: `translateY(${interpolate(outroPop, [0, 1], [24, 0])}px)`,
          }}
        >
          <div style={{ fontFamily: AMIRI, fontSize: 60, fontWeight: 700, color: A.brass, marginBottom: 10 }}>
            أربع جبهات على خريطة واحدة
          </div>
          <div style={{ fontSize: 30, fontWeight: 700, color: A.parchment, marginBottom: 20 }}>
            الأناضول • شرق المتوسط والصفويون • قلب أوروبا • وادي النيل والسودان
          </div>
          <div
            style={{
              display: 'inline-block',
              backgroundColor: A.teal,
              color: A.parchment,
              padding: '12px 34px',
              borderRadius: 999,
              fontSize: 27,
              fontWeight: 800,
            }}
          >
            اختبر حفظك: mmalaa68-gif.github.io/ottoman-review
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

export default OttomanGeoAtlas;
