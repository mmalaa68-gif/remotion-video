import React, {useState, useEffect} from 'react';
import {
  AbsoluteFill, Audio, Composition, Easing, Img, Sequence, continueRender,
  delayRender, interpolate, registerRoot, staticFile, useCurrentFrame,
} from 'remotion';

const C = {bg: '#15110E', cream: '#F2EADB', copper: '#C9822B', dim: '#9A8B72', line: 'rgba(242,234,219,0.22)'};
const FONT = "'AlexandriaRQ','Alexandria','Noto Sans Arabic',sans-serif";
const ease = Easing.out(Easing.cubic);
const rise = (f: number, start: number, dur = 24) =>
  interpolate(f, [start, start + dur], [0, 1], {easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const LTR: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <span style={{direction: 'ltr', unicodeBidi: 'isolate', display: 'inline-block', ...style}}>{children}</span>
);

const Reveal: React.FC<{at: number; y?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({at, y = 50, style, children}) => {
  const p = rise(useCurrentFrame(), at);
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * y}px)`, ...style}}>{children}</div>;
};

const Scene: React.FC<{dur: number; wipe?: boolean; children: React.ReactNode}> = ({dur, wipe = true, children}) => {
  const f = useCurrentFrame();
  const out = interpolate(f, [dur - 10, dur], [1, 0], {easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const w = 1 - rise(f, 0, 16);
  return (
    <AbsoluteFill style={{padding: '270px 80px 220px', opacity: out, direction: 'rtl', textAlign: 'right'}}>
      {children}
      {wipe && w > 0.001 && (
        <div style={{position: 'absolute', inset: 0, background: C.copper, transform: `scaleX(${w})`, transformOrigin: 'left center', zIndex: 10}} />
      )}
    </AbsoluteFill>
  );
};

const S1: React.FC = () => {
  const f = useCurrentFrame();
  const big: React.CSSProperties = {fontSize: 330, fontWeight: 800, lineHeight: 1.2};
  return (
    <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      <Reveal at={6}><LTR style={{fontSize: 32, letterSpacing: 10, color: C.copper, fontWeight: 600}}>EST. 2001</LTR></Reveal>
      <Reveal at={12} y={80}><div style={big}>مطبعة</div></Reveal>
      <Reveal at={22} y={80}><div style={{...big, color: C.copper}}>رقم</div></Reveal>
      <div style={{height: 8, background: C.copper, width: `${rise(f, 40, 30) * 100}%`, margin: '30px 0'}} />
      <Reveal at={55}><LTR style={{fontSize: 64, letterSpacing: 14, fontWeight: 700}}>MATBAAT RAQAM</LTR></Reveal>
      <Reveal at={70}><div style={{fontSize: 48, color: C.dim, marginTop: 24}}>الخرطوم بحري · <LTR>2026</LTR></div></Reveal>
    </div>
  );
};

const Row: React.FC<{at: number; year: string; title: React.ReactNode; sub: React.ReactNode; note?: React.ReactNode}> = ({at, year, title, sub, note}) => (
  <Reveal at={at} y={60} style={{display: 'flex', alignItems: 'center', gap: 48, padding: '44px 0', borderTop: `2px solid ${C.line}`}}>
    <LTR style={{fontSize: 130, fontWeight: 800, color: C.copper, lineHeight: 1, minWidth: 320}}>{year}</LTR>
    <div style={{flex: 1}}>
      <div style={{fontSize: 54, fontWeight: 700, lineHeight: 1.44}}>{title}</div>
      <div style={{fontSize: 36, color: C.dim, lineHeight: 1.5}}>{sub}</div>
      {note}
    </div>
  </Reveal>
);

const S2: React.FC = () => (
  <div style={{flex: 1}}>
    <Reveal at={2}><div style={{fontSize: 34, color: C.copper, fontWeight: 600}}>المسار</div></Reveal>
    <Reveal at={6}><div style={{fontSize: 84, fontWeight: 800, lineHeight: 1.44, marginBottom: 30}}>رحلة مطبعة رقم</div></Reveal>
    <Row at={22} year="2001" title="التأسيس في الخرطوم" sub="السوق العربي — باسم «طارق لخدمات الطباعة»" />
    <Row at={62} year="2023" title="توقّف مؤقت" sub="لظروف استثنائية"
      note={<LTR style={{fontSize: 32, color: C.copper, marginTop: 6}}>2023-04-15</LTR>} />
    <Row at={102} year="2026" title="عودة بانطلاقة جديدة"
      sub={<>الخرطوم بحري — «مطبعة رقم / <LTR>MATBAAT RAQAM</LTR>»</>} />
  </div>
);

const SERVICES: [string, string][] = [
  ['طباعة تجارية ومؤسسية', 'أوفست ورقمي'],
  ['كتب ومجلات ودفاتر', 'إخراج وطباعة'],
  ['فواتير وترقيم', 'مطبوعات رسمية'],
  ['تصميم جرافيكي', 'بروشورات · كتالوجات · بوسترات · بطاقات · ملصقات'],
  ['قص وتجليد وتغليف', 'تشطيب كامل'],
  ['طباعة وترقيم أطقم رياضية', 'للفرق والأندية'],
  ['تصميم وتنفيذ الأختام', 'وأدواتها'],
];

const S3: React.FC = () => {
  const f = useCurrentFrame();
  const a = Math.floor((f - 140) / 16);
  const active = a >= 0 ? a % SERVICES.length : -1;
  return (
    <div style={{flex: 1}}>
      <Reveal at={2}><div style={{fontSize: 34, color: C.copper, fontWeight: 600}}>ماذا نقدّم</div></Reveal>
      <Reveal at={6}><div style={{fontSize: 84, fontWeight: 800, lineHeight: 1.44, marginBottom: 20}}>خدماتنا</div></Reveal>
      {SERVICES.map(([t, s], i) => (
        <Reveal key={i} at={20 + i * 14} y={40} style={{display: 'flex', alignItems: 'center', gap: 36, padding: '20px 0', borderTop: `2px solid ${C.line}`}}>
          <LTR style={{fontSize: 52, fontWeight: 800, color: C.copper, minWidth: 90}}>{`0${i + 1}`}</LTR>
          <div style={{flex: 1, color: active === i ? C.copper : C.cream}}>
            <div style={{fontSize: 52, fontWeight: 700, lineHeight: 1.44}}>{t}</div>
            <div style={{fontSize: 32, color: C.dim, lineHeight: 1.5}}>{s}</div>
          </div>
        </Reveal>
      ))}
    </div>
  );
};

const SECTORS = ['حكومي', 'بنوك', 'صحة', 'تعليم', 'صناعة وتجارة', 'منظمات', 'رياضة'];

const S4: React.FC = () => {
  const n = Math.round(25 * rise(useCurrentFrame(), 6, 45));
  return (
    <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      <Reveal at={2}><div style={{fontSize: 44, color: C.dim}}>الإثبات</div></Reveal>
      <Reveal at={4}><div style={{fontSize: 56, fontWeight: 600, marginTop: 10}}>أكثر من</div></Reveal>
      <div style={{fontSize: 440, fontWeight: 800, color: C.copper, lineHeight: 1.1}}><LTR>{`+${n}`}</LTR></div>
      <Reveal at={30}><div style={{fontSize: 96, fontWeight: 800, lineHeight: 1.44}}>جهة ومؤسسة</div></Reveal>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 18, marginTop: 50}}>
        {SECTORS.map((s, i) => (
          <Reveal key={i} at={40 + i * 6} y={24} style={{border: `2px solid ${C.copper}`, padding: '8px 28px', fontSize: 40, lineHeight: 1.5}}>{s}</Reveal>
        ))}
      </div>
    </div>
  );
};

const QR: React.FC<{src: string; label: string; at: number}> = ({src, label, at}) => (
  <Reveal at={at} style={{width: 430, textAlign: 'center'}}>
    <div style={{background: '#FFFFFF', padding: 20}}><Img src={staticFile(src)} style={{width: 390, height: 390, display: 'block'}} /></div>
    <div style={{fontSize: 38, marginTop: 18, fontWeight: 600, lineHeight: 1.5}}>{label}</div>
  </Reveal>
);

const Phone: React.FC<{at: number; num: string; label: string}> = ({at, num, label}) => (
  <Reveal at={at} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `2px solid ${C.line}`, padding: '22px 0'}}>
    <div style={{fontSize: 42, color: C.dim, lineHeight: 1.5}}>{label}</div>
    <LTR style={{fontSize: 72, fontWeight: 800, color: C.copper}}>{num}</LTR>
  </Reveal>
);

const S5: React.FC = () => (
  <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 40}}>
    <Reveal at={4}><div style={{fontSize: 110, fontWeight: 800, lineHeight: 1.44}}>تواصل معنا</div></Reveal>
    <div style={{display: 'flex', justifyContent: 'space-between'}}>
      <QR src="rve-editorial/qr_whatsapp.png" label="واتساب" at={18} />
      <QR src="rve-editorial/qr_location.png" label="الموقع — الخرطوم بحري" at={28} />
    </div>
    <div>
      <Phone at={44} num="0912431693" label="واتساب واتصال" />
      <Phone at={54} num="0121212414" label="اتصال فقط" />
    </div>
  </div>
);

const DURS = [150, 180, 270, 120, 180];
const STARTS = [0, 150, 330, 600, 720];

const Film: React.FC = () => {
  const f = useCurrentFrame();
  const [h] = useState(() => delayRender('font'));
  useEffect(() => {
    const ff = new FontFace('AlexandriaRQ', `url(${staticFile('rve-editorial/Alexandria.ttf')})`, {weight: '100 900'});
    ff.load().then((x) => { document.fonts.add(x); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
  const idx = STARTS.reduce((acc, s, i) => (f >= s ? i : acc), 0);
  const scenes = [<S1 />, <S2 />, <S3 />, <S4 />, <S5 />];
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 80% 10%, #251C14 0%, ${C.bg} 60%)`, color: C.cream, fontFamily: FONT}}>
      <div style={{position: 'absolute', top: 150, left: 80, right: 80, display: 'flex', justifyContent: 'space-between', alignItems: 'center', direction: 'ltr'}}>
        <LTR style={{fontSize: 28, letterSpacing: 8, color: C.copper, fontWeight: 700}}>MATBAAT RAQAM</LTR>
        <LTR style={{fontSize: 28, color: C.dim}}>{`0${idx + 1} / 05`}</LTR>
      </div>
      <div style={{position: 'absolute', top: 208, left: 80, right: 80, height: 2, background: C.line}}>
        <div style={{width: `${f / 9}%`, height: '100%', background: C.copper}} />
      </div>
      {scenes.map((s, i) => (
        <Sequence key={i} from={STARTS[i]} durationInFrames={DURS[i]}>
          <Scene dur={DURS[i]} wipe={i > 0}>{s}</Scene>
        </Sequence>
      ))}
      <Audio src={staticFile('rve-editorial/music.wav')} />
    </AbsoluteFill>
  );
};

const Root: React.FC = () => (
  <Composition id="RaqamEditorial" component={Film} durationInFrames={900} fps={30} width={1080} height={1920} />
);
registerRoot(Root);
