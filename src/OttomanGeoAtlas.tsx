import React, { useMemo } from 'react';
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
import { geoMercator, geoPath, geoGraticule10 } from 'd3-geo';
import { feature } from 'topojson-client';
import { getLength, getPointAtLength, getTangentAtLength } from '@remotion/paths';
import { loadFont as loadAmiri } from '@remotion/google-fonts/Amiri';
import { loadFont as loadCairo } from '@remotion/google-fonts/Cairo';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const worldData = require('world-atlas/countries-110m.json');

export const OTTOMAN_GEO_DURATION = 960; // 32s @ 30fps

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
  seaDeep: '#07141D',
  land: '#DCD0BA',
  landStroke: '#2E495C',
  graticule: 'rgba(217, 164, 65, 0.14)',
  brass: '#D9A441',
  vermilion: '#C84337',
  teal: '#1F8A70',
  ink: '#0F1720',
  parchment: '#F7F1E6',
  cardBg: 'rgba(7, 20, 29, 0.94)',
};

interface Stop {
  id: string;
  year: string;
  city: string;
  title: string;
  leader: string;
  note: string;
  coords: [number, number]; // [lon, lat]
  color: string;
  align: 'right' | 'left';
  dy: number;
}

const STOPS: Stop[] = [
  {
    id: 'sogut',
    year: '1299م',
    city: 'سكوت • الأناضول',
    title: 'التأسيس',
    leader: 'عثمان بن أرطغرل',
    note: 'انطلاقة الإمارة العثمانية على حدود الدولة البيزنطية.',
    coords: [30.18, 40.02],
    color: A.brass,
    align: 'right',
    dy: 26,
  },
  {
    id: 'bursa',
    year: '1326م',
    city: 'بورصة',
    title: 'أول عاصمة',
    leader: 'أورخان غازي',
    note: 'تحوّلت الإمارة إلى دولة مستقرة ومنظمة.',
    coords: [29.06, 40.18],
    color: A.brass,
    align: 'left',
    dy: -70,
  },
  {
    id: 'constantinople',
    year: '1453م',
    city: 'القسطنطينية',
    title: 'الفتح العظيم',
    leader: 'محمد الفاتح',
    note: 'سقوط بيزنطة واتخاذ المدينة عاصمةً للخلافة.',
    coords: [28.98, 41.01],
    color: A.teal,
    align: 'right',
    dy: -76,
  },
  {
    id: 'chaldiran',
    year: '1514م',
    city: 'جالديران',
    title: 'تأمين الشرق',
    leader: 'سليم الأول',
    note: 'وقف التمدد الصفوي بالمدفعية والبنادق.',
    coords: [44.08, 39.09],
    color: A.brass,
    align: 'left',
    dy: -60,
  },
  {
    id: 'marj',
    year: '1516م',
    city: 'مرج دابق',
    title: 'ضم بلاد الشام',
    leader: 'سليم الأول',
    note: 'انتصار العثمانيين على المماليك وفتح الطريق نحو مصر.',
    coords: [37.25, 36.57],
    color: A.teal,
    align: 'left',
    dy: 18,
  },
  {
    id: 'raydaniyya',
    year: '1517م',
    city: 'الريدانية • مصر',
    title: 'انتقال الخلافة',
    leader: 'سليم الأول',
    note: 'نهاية المماليك وخضوع مصر والحجاز للدولة العثمانية.',
    coords: [31.24, 30.04],
    color: A.teal,
    align: 'left',
    dy: 18,
  },
  {
    id: 'vienna',
    year: '1529م',
    city: 'فيينا • أوروبا',
    title: 'ذروة التوسع',
    leader: 'سليمان القانوني',
    note: 'أقصى امتداد للجيوش العثمانية في قلب القارة الأوروبية.',
    coords: [16.37, 48.21],
    color: A.vermilion,
    align: 'right',
    dy: -78,
  },
  {
    id: 'sudan',
    year: '1821م',
    city: 'وادي النيل • السودان',
    title: 'دخول السودان',
    leader: 'محمد علي باشا',
    note: 'دخول الحكم التركي المصري وربط السودان بالتاريخ العثماني.',
    coords: [32.56, 15.50],
    color: A.vermilion,
    align: 'left',
    dy: -18,
  },
];

// Frame timeline per stop
const INTRO_END = 90;        // 0 - 3s
const PER_STOP = 90;         // 8 * 90 = 720 frames (3 - 27s)
const OUTRO_START = INTRO_END + STOPS.length * PER_STOP; // 810 (27 - 32s)

export const OttomanGeoAtlas: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // Compute exact offline Mercator projection framing Sudan -> Anatolia -> Vienna
  const map = useMemo(() => {
    const projection = geoMercator()
      .center([31.5, 32.5])
      .scale(1080)
      .translate([width * 0.5, height * 0.44]);

    const pathGen = geoPath(projection);
    const countries = (feature(worldData, worldData.objects.countries) as any).features;
    const graticule = pathGen(geoGraticule10()) || '';

    const projectedStops = STOPS.map((s) => {
      const pt = projection(s.coords) || [width / 2, height / 2];
      return { ...s, x: pt[0], y: pt[1] };
    });

    // Build smooth route path connecting stops sequentially
    const routeD = projectedStops
      .map((p, i) => (i === 0 ? `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}` : `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`))
      .join(' ');

    const routeLength = getLength(routeD);

    return { countries, pathGen, graticule, projectedStops, routeD, routeLength };
  }, [width, height]);

  const isIntro = frame < INTRO_END;
  const isOutro = frame >= OUTRO_START;
  const activeIdx = Math.min(
    STOPS.length - 1,
    Math.max(0, Math.floor((frame - INTRO_END) / PER_STOP))
  );
  const activeStop = map.projectedStops[activeIdx];
  const localStopFrame = Math.max(0, frame - (INTRO_END + activeIdx * PER_STOP));

  // Route progress smoothly tracks active stop arrival
  const progressRaw = isIntro
    ? 0
    : isOutro
    ? 1
    : interpolate(
        frame,
        [INTRO_END, OUTRO_START - 20],
        [0, 1],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      );

  const drawnLen = Math.max(0.01, map.routeLength * progressRaw);
  const headPt = getPointAtLength(map.routeD, drawnLen);
  const headTan = getTangentAtLength(map.routeD, drawnLen);
  const headAngle = (Math.atan2(headTan.y, headTan.x) * 180) / Math.PI;

  const introPop = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const cardPop = spring({
    frame: localStopFrame,
    fps,
    config: { damping: 16, stiffness: 120 },
  });
  const outroPop = spring({
    frame: Math.max(0, frame - OUTRO_START),
    fps,
    config: { damping: 15, stiffness: 100 },
  });

  // Subtle slow atlas camera zoom
  const camScale = isIntro
    ? interpolate(frame, [0, INTRO_END], [1.0, 1.04], { extrapolateRight: 'clamp' })
    : isOutro
    ? interpolate(frame, [OUTRO_START, OTTOMAN_GEO_DURATION], [1.04, 1.0], { extrapolateRight: 'clamp' })
    : 1.04;

  return (
    <AbsoluteFill dir="rtl" style={{ backgroundColor: A.sea, fontFamily: CAIRO, overflow: 'hidden' }}>
      {/* Audio Cues (sparse, purposeful) */}
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} />
      {STOPS.map((_, i) => (
        <Sequence key={`tick-${i}`} from={INTRO_END + i * PER_STOP} durationInFrames={18}>
          <Audio src={staticFile('sfx/tick.wav')} volume={0.32} />
        </Sequence>
      ))}
      <Sequence from={OUTRO_START} durationInFrames={45}>
        <Audio src={staticFile('sfx/correct.wav')} volume={0.45} />
      </Sequence>

      {/* REAL d3-geo + world-atlas SVG MAP (ZERO SVG <text>!) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${camScale})`,
          transformOrigin: '50% 44%',
        }}
      >
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <defs>
            <radialGradient id="atlasSea" cx="50%" cy="42%" r="70%">
              <stop offset="0%" stopColor="#123042" />
              <stop offset="100%" stopColor={A.seaDeep} />
            </radialGradient>
          </defs>
          <rect width={width} height={height} fill="url(#atlasSea)" />

          {/* Lat/Lon Graticule */}
          <path d={map.graticule} fill="none" stroke={A.graticule} strokeWidth="1.2" />

          {/* Real Countries from Natural Earth / world-atlas */}
          {map.countries.map((f: any, idx: number) => (
            <path
              key={f.id || idx}
              d={map.pathGen(f) || ''}
              fill={A.land}
              fillOpacity={0.92}
              stroke={A.landStroke}
              strokeWidth="1.6"
            />
          ))}

          {/* Route ghost guide */}
          <path
            d={map.routeD}
            fill="none"
            stroke="rgba(15, 23, 32, 0.28)"
            strokeWidth="6"
            strokeDasharray="10 10"
          />

          {/* Active evolving @remotion/paths route */}
          <path
            d={map.routeD}
            fill="none"
            stroke={A.vermilion}
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={map.routeLength}
            strokeDashoffset={map.routeLength - drawnLen}
          />

          {/* Passed & active city pins */}
          {map.projectedStops.map((p, i) => {
            const reached = isOutro || (!isIntro && frame >= INTRO_END + i * PER_STOP);
            const isActive = !isIntro && !isOutro && i === activeIdx;
            if (!reached) return null;
            return (
              <g key={p.id}>
                {isActive && (
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={22 + (localStopFrame % 24) * 0.7}
                    fill="none"
                    stroke={p.color}
                    strokeWidth="3.5"
                    opacity={Math.max(0.15, 1 - (localStopFrame % 24) / 24)}
                  />
                )}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isActive ? 13 : 9}
                  fill={isActive ? p.color : A.ink}
                  stroke={A.parchment}
                  strokeWidth="3.5"
                />
              </g>
            );
          })}

          {/* Rotating Brass Compass Arrow following exact route tangent */}
          {!isIntro && !isOutro && (
            <g transform={`translate(${headPt.x}, ${headPt.y}) rotate(${headAngle})`}>
              <polygon
                points="18,0 -12,-10 -6,0 -12,10"
                fill={A.brass}
                stroke={A.ink}
                strokeWidth="2.5"
              />
            </g>
          )}
        </svg>

        {/* Crisp HTML dir="rtl" Map Pin Labels (NEVER SVG <text>!) */}
        {!isIntro &&
          map.projectedStops.map((p, i) => {
            const reached = isOutro || frame >= INTRO_END + i * PER_STOP;
            const isActive = !isOutro && i === activeIdx;
            if (!reached) return null;
            return (
              <div
                key={`lbl-${p.id}`}
                style={{
                  position: 'absolute',
                  left: p.align === 'right' ? p.x + 18 : undefined,
                  right: p.align === 'left' ? width - p.x + 18 : undefined,
                  top: p.y + p.dy,
                  backgroundColor: isActive ? p.color : 'rgba(7, 20, 29, 0.88)',
                  color: isActive ? A.ink : A.parchment,
                  border: `1.5px solid ${isActive ? A.ink : A.brass}`,
                  borderRadius: 10,
                  padding: '6px 14px',
                  fontSize: isActive ? 24 : 20,
                  fontWeight: 800,
                  whiteSpace: 'nowrap',
                  lineHeight: 1.25,
                }}
              >
                {p.year} • {p.city.split('•')[0].trim()}
              </div>
            );
          })}
      </div>

      {/* Double Brass Atlas Frame */}
      <div
        style={{
          position: 'absolute',
          inset: '38px 34px',
          border: '2px solid rgba(217, 164, 65, 0.55)',
          pointerEvents: 'none',
        }}
      />

      {/* Top Atlas Title Bar */}
      <div
        style={{
          position: 'absolute',
          top: 66,
          right: 60,
          left: 60,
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
            fontSize: 26,
            fontWeight: 800,
          }}
        >
          أطلس التمدد العثماني • خريطة حقيقية
        </div>
        {!isIntro && !isOutro && (
          <div
            dir="ltr"
            style={{
              backgroundColor: A.cardBg,
              border: '1.5px solid rgba(255,255,255,0.22)',
              borderRadius: 12,
              padding: '10px 22px',
              color: A.parchment,
              fontSize: 26,
              fontWeight: 800,
            }}
          >
            0{activeIdx + 1} / 0{STOPS.length}
          </div>
        )}
      </div>

      {/* Intro Overlay */}
      {isIntro && (
        <AbsoluteFill
          style={{
            background: 'linear-gradient(180deg, rgba(7,20,29,0.58) 0%, rgba(7,20,29,0.82) 100%)',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '0 72px',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: 30,
              fontWeight: 800,
              color: A.brass,
              marginBottom: 20,
              opacity: introPop,
            }}
          >
            الوحدة الثالثة • تاريخ الثالث ثانوي
          </div>
          <div
            style={{
              fontFamily: AMIRI,
              fontSize: 108,
              fontWeight: 700,
              color: A.parchment,
              lineHeight: 1.25,
              opacity: introPop,
              transform: `translateY(${interpolate(introPop, [0, 1], [30, 0])}px)`,
            }}
          >
            أطلس الدولة العثمانية
          </div>
          <div
            style={{
              fontSize: 40,
              fontWeight: 700,
              color: '#D8E3EA',
              marginTop: 26,
              lineHeight: 1.5,
              opacity: introPop,
            }}
          >
            8 محطات جغرافية من الأناضول حتى فيينا والسودان
          </div>
        </AbsoluteFill>
      )}

      {/* Active Stop Lower Atlas Dossier Card */}
      {!isIntro && !isOutro && (
        <div
          style={{
            position: 'absolute',
            bottom: 84,
            right: 54,
            left: 54,
            backgroundColor: A.cardBg,
            border: `2px solid ${activeStop.color}`,
            borderRight: `12px solid ${activeStop.color}`,
            borderRadius: 24,
            padding: '34px 40px',
            opacity: cardPop,
            transform: `translateY(${interpolate(cardPop, [0, 1], [28, 0])}px)`,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
              <span style={{ fontFamily: AMIRI, fontSize: 66, fontWeight: 700, color: activeStop.color, lineHeight: 1 }}>
                {activeStop.year}
              </span>
              <span style={{ fontSize: 42, fontWeight: 900, color: A.parchment }}>
                {activeStop.title}
              </span>
            </div>
            <div
              style={{
                backgroundColor: activeStop.color,
                color: A.ink,
                padding: '8px 22px',
                borderRadius: 12,
                fontSize: 26,
                fontWeight: 900,
              }}
            >
              {activeStop.leader}
            </div>
          </div>

          <div style={{ fontSize: 36, fontWeight: 700, color: '#E8EFF3', lineHeight: 1.5 }}>
            {activeStop.note}
          </div>
        </div>
      )}

      {/* Outro Panorama Card */}
      {isOutro && (
        <div
          style={{
            position: 'absolute',
            bottom: 84,
            right: 54,
            left: 54,
            backgroundColor: A.cardBg,
            border: `2px solid ${A.brass}`,
            borderRadius: 26,
            padding: '38px 42px',
            textAlign: 'center',
            opacity: outroPop,
            transform: `translateY(${interpolate(outroPop, [0, 1], [28, 0])}px)`,
          }}
        >
          <div style={{ fontFamily: AMIRI, fontSize: 58, fontWeight: 700, color: A.brass, marginBottom: 12 }}>
            ثلاث قارات على خريطة واحدة
          </div>
          <div style={{ fontSize: 32, fontWeight: 700, color: A.parchment, marginBottom: 22 }}>
            من سكوت 1299م إلى القسطنطينية وفيينا والخرطوم 1821م
          </div>
          <div
            style={{
              display: 'inline-block',
              backgroundColor: A.teal,
              color: A.parchment,
              padding: '14px 36px',
              borderRadius: 999,
              fontSize: 28,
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
