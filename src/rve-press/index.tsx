import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill, Audio, Composition, Easing, Img, continueRender, delayRender,
  interpolate, registerRoot, spring, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';
import T from './timeline.json';

/* ============ الهوية: فرخ طباعة — أحبار CMYK على ورق ============ */
const C = {paper: '#F8F5EE', sheet: '#E6DFCD', k: '#121212', c: '#00A3D9', m: '#E5007D', y: '#FFD400', mute: '#7A7466'};
const INKS = [C.c, C.m, C.y, C.k];
const FONT = "'AlexandriaRQ','Alexandria','Noto Sans Arabic',sans-serif";
const BEAT = T.beat;
const outCubic = Easing.out(Easing.cubic);
const camEase = Easing.bezier(0.7, 0, 0.2, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pulse = (f: number, amt = 0.02) => 1 + amt * Math.exp(-(f % BEAT) / 3.5);

/* ============ العالم: 3×2 لوحات على فرخ واحد ============ */
const PW = 1080, PH = 1920, G = 200, M = 200;
const GRID: Record<string, [number, number]> = {
  hook: [0, 0], path: [1, 0], services: [2, 0], proof: [2, 1], contact: [1, 1], bars: [0, 1],
};
const WW = 3 * PW + 2 * G + 2 * M;
const WH = 2 * PH + G + 2 * M;
const origin = (id: string) => ({x: M + GRID[id][0] * (PW + G), y: M + GRID[id][1] * (PH + G)});
const centerOf = (id: string) => {
  if (id === 'wide') return {x: WW / 2, y: WH / 2, s: 0.92 * Math.min(1080 / WW, 1920 / WH)};
  const o = origin(id);
  return {x: o.x + PW / 2, y: o.y + PH / 2, s: 1};
};

type KF = {f: number; t: string; tilt?: number};
const camAt = (f: number) => {
  const K = T.camera as KF[];
  let i = 0;
  while (i < K.length - 2 && f >= K[i + 1].f) i++;
  const a = K[i], b = K[i + 1];
  const p = interpolate(f, [a.f, b.f], [0, 1], clamp);
  const e = camEase(p);
  const A = centerOf(a.t), B = centerOf(b.t);
  return {
    x: A.x + (B.x - A.x) * e,
    y: A.y + (B.y - A.y) * e,
    s: A.s * Math.pow(B.s / A.s, e),
    r: (b.tilt ?? 0) * Math.sin(Math.PI * p),
  };
};

/* ============ أدوات الحركة (كلها على الإطار المطلق من timeline.json) ============ */
const LTR: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block', ...style}}>{children}</span>
);

const useHit = (at: number, damping = 13) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < at) return 0;
  return spring({frame: f - at, fps, config: {damping, stiffness: 210, mass: 0.55}});
};

const Slam: React.FC<{at: number; dy?: number; s0?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({at, dy = 100, s0 = 0.85, style, children}) => {
  const f = useCurrentFrame();
  const p = useHit(at);
  return (
    <div style={{opacity: f >= at ? 1 : 0, transform: `translateY(${(1 - p) * dy}px) scale(${s0 + (1 - s0) * p})`, ...style}}>
      {children}
    </div>
  );
};

/** حبر يُطبع من اليمين إلى اليسار */
const Wipe: React.FC<{at: number; dur?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({at, dur = 14, style, children}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + dur], [0, 1], {easing: outCubic, ...clamp});
  return (
    <div style={{clipPath: `inset(0 0 0 ${(1 - p) * 100}%)`, opacity: f >= at ? 1 : 0, ...style}}>{children}</div>
  );
};

const Panel: React.FC<{id: string; n?: number; children?: React.ReactNode}> = ({id, n, children}) => {
  const o = origin(id);
  return (
    <div style={{position: 'absolute', left: o.x, top: o.y, width: PW, height: PH, background: C.paper, overflow: 'hidden',
      direction: 'rtl', fontFamily: FONT, color: C.k, boxShadow: '0 0 0 2px rgba(0,0,0,0.10)'}}>
      {n !== undefined && (
        <div style={{position: 'absolute', top: 150, left: 80, right: 80, display: 'flex', justifyContent: 'space-between', direction: 'ltr'}}>
          <LTR style={{fontSize: 28, letterSpacing: 8, fontWeight: 700}}>MATBAAT RAQAM</LTR>
          <LTR style={{fontSize: 28, fontWeight: 700}}>{`0${n} / 05`}</LTR>
        </div>
      )}
      <div style={{position: 'absolute', top: 230, bottom: 240, left: 80, right: 80, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
        {children}
      </div>
    </div>
  );
};

/* ============ خلفية الفرخ: علامات القص والتسجيل وشرائط الألوان ============ */
const Reg: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g stroke={C.k} strokeWidth={3} fill="none">
    <circle cx={x} cy={y} r={34} />
    <circle cx={x} cy={y} r={14} />
    <line x1={x - 58} y1={y} x2={x + 58} y2={y} />
    <line x1={x} y1={y - 58} x2={x} y2={y + 58} />
  </g>
);

const Backdrop: React.FC = () => {
  const ids = Object.keys(GRID);
  const bars: {c: string; o: number}[] = [];
  INKS.forEach((c) => [1, 0.75, 0.5, 0.25].forEach((o) => bars.push({c, o})));
  return (
    <svg width={WW} height={WH} style={{position: 'absolute', left: 0, top: 0}}>
      <rect width={WW} height={WH} fill={C.sheet} />
      {ids.map((id) => {
        const o = origin(id);
        const x1 = o.x, y1 = o.y, x2 = o.x + PW, y2 = o.y + PH, off = 18, len = 70;
        return (
          <g key={id} stroke={C.k} strokeWidth={2.5}>
            {[[x1, y1, -1, -1], [x2, y1, 1, -1], [x1, y2, -1, 1], [x2, y2, 1, 1]].map(([cx, cy, sx, sy], k) => (
              <g key={k}>
                <line x1={cx + sx * off} y1={cy} x2={cx + sx * (off + len)} y2={cy} />
                <line x1={cx} y1={cy + sy * off} x2={cx} y2={cy + sy * (off + len)} />
              </g>
            ))}
          </g>
        );
      })}
      <Reg x={M + PW + G / 2} y={M + PH + G / 2} />
      <Reg x={M + 2 * PW + 1.5 * G} y={M + PH + G / 2} />
      <Reg x={WW / 2} y={M / 2} />
      <Reg x={WW / 2} y={WH - M / 2} />
      <Reg x={M / 2} y={WH / 2} />
      <Reg x={WW - M / 2} y={WH / 2} />
      {bars.map((b, i) => (
        <rect key={`t${i}`} x={M + i * 110} y={M / 2 - 30} width={110} height={60} fill={b.c} opacity={b.o} />
      ))}
      {bars.map((b, i) => (
        <rect key={`b${i}`} x={WW - M - (i + 1) * 110} y={WH - M / 2 - 30} width={110} height={60} fill={b.c} opacity={b.o} />
      ))}
    </svg>
  );
};

/* ============ 1) الافتتاح: تسجيل الألوان (misregistration → registration) ============ */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const snap = T.hook.snap;
  const conv = (s: number) => 1 - interpolate(f, [s, snap], [0, 1], {easing: outCubic, ...clamp});
  const cmyFade = 1 - interpolate(f, [snap + 2, snap + 12], [0, 1], clamp);
  const kHit = useHit(snap);
  const big: React.CSSProperties = {fontSize: 290, fontWeight: 900, lineHeight: 1.25, textAlign: 'center', whiteSpace: 'nowrap'};
  const Title = () => (<><div>مطبعة</div><div>رقم</div></>);
  const layer = (color: string, start: number, dx: number, dy: number) => (
    <div style={{...big, position: 'absolute', inset: 0, color, mixBlendMode: 'multiply',
      opacity: f >= start ? cmyFade : 0, transform: `translate(${dx * conv(start)}px, ${dy * conv(start)}px)`}}>
      <Title />
    </div>
  );
  return (
    <Panel id="hook" n={1}>
      <div style={{position: 'relative', isolation: 'isolate', background: C.paper}}>
        <div style={{...big, visibility: 'hidden'}}><Title /></div>
        {layer(C.c, 6, -110, -60)}
        {layer(C.m, 12, 100, -40)}
        {layer(C.y, 18, 0, 90)}
        <div style={{...big, position: 'absolute', inset: 0, opacity: f >= snap ? 1 : 0, transform: `scale(${1.08 - 0.08 * kHit})`}}>
          <Title />
        </div>
      </div>
      <div style={{display: 'flex', justifyContent: 'center', gap: 22, marginTop: 40}}>
        {INKS.map((c, i) => (
          <Slam key={i} at={snap + 8 + i * 3} dy={30}>
            <div style={{width: 46, height: 46, borderRadius: '50%', background: c}} />
          </Slam>
        ))}
      </div>
      <Slam at={snap + 24} dy={40} style={{textAlign: 'center', marginTop: 40}}>
        <LTR style={{fontSize: 58, letterSpacing: 12, fontWeight: 700}}>MATBAAT RAQAM</LTR>
      </Slam>
      <Slam at={snap + 34} dy={40} style={{textAlign: 'center', fontSize: 46, marginTop: 14, color: C.mute}}>
        الخرطوم بحري · <LTR>2026</LTR>
      </Slam>
    </Panel>
  );
};

/* ============ 2) المسار ============ */
const CARDS = [
  {y: '2001', col: C.c, title: 'التأسيس في الخرطوم', sub: 'السوق العربي — «طارق لخدمات الطباعة»', extra: ''},
  {y: '2023', col: C.mute, title: 'توقّف مؤقت', sub: 'لظروف استثنائية', extra: '2023-04-15'},
  {y: '2026', col: C.m, title: 'عودة بانطلاقة جديدة', sub: 'الخرطوم بحري — «مطبعة رقم / MATBAAT RAQAM»', extra: ''},
];
const Path: React.FC = () => (
  <Panel id="path" n={2}>
    <Wipe at={T.path.cards[0] - 12} style={{fontSize: 40, fontWeight: 700, color: C.m, marginBottom: 14}}>المسار</Wipe>
    {CARDS.map((o, i) => (
      <Wipe key={i} at={T.path.cards[i]} dur={16} style={{borderTop: `14px solid ${o.col}`, padding: '14px 0 26px', marginBottom: 26}}>
        <LTR style={{fontSize: 160, fontWeight: 900, lineHeight: 1.15, color: o.col}}>{o.y}</LTR>
        <div style={{fontSize: 58, fontWeight: 800, lineHeight: 1.44}}>{o.title}</div>
        <div style={{fontSize: 34, lineHeight: 1.5, color: C.mute}}>
          {o.sub}
          {o.extra && <>{' · '}<LTR style={{color: o.col, fontWeight: 800}}>{o.extra}</LTR></>}
        </div>
      </Wipe>
    ))}
  </Panel>
);

/* ============ 3) الخدمات ============ */
const SERV: {t: string; s?: string}[] = [
  {t: 'طباعة تجارية ومؤسسية'},
  {t: 'كتب ومجلات ودفاتر'},
  {t: 'فواتير وترقيم'},
  {t: 'مطبوعات رسمية'},
  {t: 'تصميم جرافيكي', s: 'بروشورات · كتالوجات · بوسترات · بطاقات · ملصقات'},
  {t: 'قص وتجليد وتغليف'},
  {t: 'طباعة وترقيم أطقم رياضية'},
  {t: 'تصميم وتنفيذ الأختام وأدواتها'},
];
const Services: React.FC = () => {
  const f = useCurrentFrame();
  const sv = T.services;
  return (
    <Panel id="services" n={3}>
      <Wipe at={sv.firstLine - 14} style={{fontSize: 120, fontWeight: 900, lineHeight: 1.3, marginBottom: 16}}>خدماتنا</Wipe>
      {SERV.map((o, i) => {
        const at = sv.firstLine + i * sv.every;
        const ink = INKS[i % 4];
        const hot = f >= at && f < at + sv.every;
        return (
          <Wipe key={i} at={at} dur={10}
            style={{display: 'flex', alignItems: 'center', gap: 26, padding: '8px 14px', borderTop: `3px solid ${C.k}`,
              background: hot ? `${ink}2E` : 'transparent'}}>
            <div style={{width: 64, height: 64, background: ink, color: ink === C.y ? C.k : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${hot ? 1.12 : 1})`}}>
              <LTR style={{fontSize: 34, fontWeight: 900}}>{`0${i + 1}`}</LTR>
            </div>
            <div style={{flex: 1}}>
              <div style={{fontSize: 62, fontWeight: 800, lineHeight: 1.44}}>{o.t}</div>
              {o.s && <div style={{fontSize: 32, lineHeight: 1.5, color: C.mute}}>{o.s}</div>}
            </div>
          </Wipe>
        );
      })}
    </Panel>
  );
};

/* ============ 4) الإثبات ============ */
const SECTORS = ['حكومي', 'بنوك', 'صحة', 'تعليم', 'صناعة وتجارة', 'منظمات', 'رياضة'];
const Proof: React.FC = () => {
  const f = useCurrentFrame();
  const p = T.proof;
  const n = Math.round(25 * interpolate(f, [p.countFrom, p.countTo], [0, 1], {easing: outCubic, ...clamp}));
  const num: React.CSSProperties = {fontSize: 420, fontWeight: 900, lineHeight: 1.15};
  return (
    <Panel id="proof" n={4}>
      <Wipe at={p.countFrom - 10} style={{fontSize: 44, fontWeight: 700, color: C.c}}>الإثبات</Wipe>
      <Wipe at={p.countFrom - 6} style={{fontSize: 62, fontWeight: 600}}>أكثر من</Wipe>
      <div style={{position: 'relative', textAlign: 'center', transform: `scale(${pulse(f, 0.03)})`, opacity: f >= p.countFrom ? 1 : 0, isolation: 'isolate'}}>
        <LTR style={{...num, position: 'absolute', left: 0, right: 0, color: C.c, mixBlendMode: 'multiply', transform: 'translate(-16px,10px)'}}>{`+${n}`}</LTR>
        <LTR style={{...num, color: C.m, mixBlendMode: 'multiply'}}>{`+${n}`}</LTR>
      </div>
      <Slam at={p.countTo} dy={60} style={{fontSize: 104, fontWeight: 900, lineHeight: 1.44}}>جهة ومؤسسة</Slam>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 40}}>
        {SECTORS.map((s, i) => (
          <Slam key={i} at={p.chips + i * 5} dy={30} style={{border: `4px solid ${INKS[i % 4] === C.y ? C.k : INKS[i % 4]}`, background: INKS[i % 4] === C.y ? C.y : 'transparent', padding: '6px 28px', fontSize: 42, lineHeight: 1.5}}>{s}</Slam>
        ))}
      </div>
    </Panel>
  );
};

/* ============ لوحة الزينة: اختبار الأحبار (تظهر في اللقطة الواسعة) ============ */
const Bars: React.FC = () => {
  const f = useCurrentFrame();
  const R = 330;
  const dot = (color: string, x: number, y: number) => (
    <div style={{position: 'absolute', left: PW / 2 + x - R, top: PH / 2 + y - R, width: R * 2, height: R * 2, borderRadius: '50%', background: color, mixBlendMode: 'multiply'}} />
  );
  return (
    <div style={{position: 'absolute', left: origin('bars').x, top: origin('bars').y, width: PW, height: PH, background: C.paper, overflow: 'hidden', boxShadow: '0 0 0 2px rgba(0,0,0,0.10)'}}>
      <div style={{position: 'absolute', inset: 0, opacity: 0.16, backgroundImage: `radial-gradient(circle, ${C.k} 4px, transparent 4.6px)`, backgroundSize: '38px 38px'}} />
      <div style={{position: 'absolute', inset: 0, isolation: 'isolate', transform: `rotate(${f * 0.15}deg)`}}>
        {dot(C.c, -150, -110)}
        {dot(C.m, 150, -110)}
        {dot(C.y, 0, 130)}
      </div>
    </div>
  );
};

/* ============ 5) التواصل ============ */
const QR: React.FC<{src: string; label: string; at: number}> = ({src, label, at}) => (
  <Slam at={at} dy={80} style={{width: 430, textAlign: 'center'}}>
    <div style={{background: '#FFFFFF', padding: 20, border: `4px solid ${C.k}`}}>
      <Img src={staticFile(src)} style={{width: 382, height: 382, display: 'block'}} />
    </div>
    <div style={{fontSize: 38, fontWeight: 700, marginTop: 16, lineHeight: 1.5}}>{label}</div>
  </Slam>
);
const Phone: React.FC<{at: number; num: string; label: string; ink: string}> = ({at, num, label, ink}) => (
  <Wipe at={at} dur={12} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `10px solid ${ink}`, padding: '16px 0'}}>
    <div style={{fontSize: 42, lineHeight: 1.5, color: C.mute}}>{label}</div>
    <LTR style={{fontSize: 76, fontWeight: 900}}>{num}</LTR>
  </Wipe>
);
const Contact: React.FC = () => {
  const ct = T.contact;
  return (
    <Panel id="contact" n={5}>
      <div style={{display: 'flex', flexDirection: 'column', gap: 44}}>
        <Slam at={ct.title} dy={60} style={{fontSize: 120, fontWeight: 900, lineHeight: 1.44}}>تواصل معنا</Slam>
        <div style={{display: 'flex', justifyContent: 'space-between'}}>
          <QR src="rve-press/qr_whatsapp.png" label="واتساب" at={ct.qr[0]} />
          <QR src="rve-press/qr_location.png" label="الموقع — الخرطوم بحري" at={ct.qr[1]} />
        </div>
        <div>
          <Phone at={ct.phones[0]} num="0912431693" label="واتساب واتصال" ink={C.m} />
          <Phone at={ct.phones[1]} num="0121212414" label="اتصال فقط" ink={C.c} />
        </div>
      </div>
    </Panel>
  );
};

/* ============ المونتاج: كاميرا واحدة تتحرك على الفرخ ============ */
const Film: React.FC = () => {
  const f = useCurrentFrame();
  const [h] = useState(() => delayRender('alexandria-font'));
  useEffect(() => {
    const ff = new FontFace('AlexandriaRQ', `url(${staticFile('rve-press/Alexandria.ttf')})`, {weight: '100 900'});
    ff.load().then((x) => { document.fonts.add(x); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);

  const cam = camAt(f);
  const prev = camAt(Math.max(0, f - 1));
  const speed = Math.hypot(cam.x - prev.x, cam.y - prev.y) * cam.s + Math.abs(cam.s - prev.s) * 900;
  const blur = Math.min(7, speed * 0.07);
  const s = cam.s * pulse(f, 0.012);
  const jx = ((f * 53) % 17) - 8;
  const jy = ((f * 29) % 13) - 6;

  return (
    <AbsoluteFill style={{background: C.sheet}}>
      <AbsoluteFill style={{overflow: 'hidden', filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: WW, height: WH, transformOrigin: '0 0', willChange: 'transform',
          transform: `translate(540px, 960px) rotate(${cam.r}deg) scale(${s}) translate(${-cam.x}px, ${-cam.y}px)`}}>
          <Backdrop />
          <Hook />
          <Path />
          <Services />
          <Proof />
          <Bars />
          <Contact />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'multiply', opacity: 0.22}}>
        <Img src={staticFile('rve-press/grain.png')} style={{position: 'absolute', left: -20, top: -20, width: 1120, height: 1960, transform: `translate(${jx}px,${jy}px)`}} />
      </AbsoluteFill>
      <Audio src={staticFile('rve-press/music.wav')} />
    </AbsoluteFill>
  );
};

const Root: React.FC = () => (
  <Composition id="RaqamPress" component={Film} durationInFrames={T.duration} fps={T.fps} width={1080} height={1920} />
);
registerRoot(Root);
