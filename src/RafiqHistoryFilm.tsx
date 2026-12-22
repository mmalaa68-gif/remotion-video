import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const C = {
  ink: "#17191d",
  muted: "#777b84",
  blue: "#1677d2",
  gold: "#b18a4a",
  paper: "#f5f5f7",
  white: "#ffffff",
  navy: "#15243a",
};

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const FadeUp: React.FC<{
  children: React.ReactNode;
  delay?: number;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, style }) => {
  const f = useCurrentFrame();
  const opacity = interpolate(f, [delay, delay + 18], [0, 1], clamp);
  const y = interpolate(f, [delay, delay + 22], [26, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return <div style={{ opacity, transform: `translateY(${y}px)`, ...style }}>{children}</div>;
};

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{
    color: C.blue, fontSize: 20, fontWeight: 700, letterSpacing: 2.2,
    marginBottom: 18,
  }}>{children}</div>
);

const Headline: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 64 }) => (
  <div style={{
    color: C.ink, fontSize: size, fontWeight: 800, lineHeight: 1.22,
    letterSpacing: -1.8, textShadow: "0 2px 0 rgba(255,255,255,.35)",
  }}>{children}</div>
);

const Glass: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{
    background: "rgba(255,255,255,.74)", border: "1px solid rgba(255,255,255,.9)",
    boxShadow: "0 22px 70px rgba(23,32,48,.12)", backdropFilter: "blur(18px)",
    borderRadius: 28, padding: "24px 30px", ...style,
  }}>{children}</div>
);

const MapScene: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = interpolate(f % 60, [0, 30, 60], [0.72, 1, 0.72]);
  const route = interpolate(f, [0, 90], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(145deg,#e9f1f8,#f7f7f9 55%,#e9e5dc)" }}>
      <div style={{ position: "absolute", inset: 0, opacity: .23,
        backgroundImage: "radial-gradient(#8194a8 1px,transparent 1px)", backgroundSize: "24px 24px" }} />
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", width: "100%", height: "100%" }}>
        <path d="M0 120 C340 60 410 270 690 260 S1110 110 1350 250 S1680 400 1920 280 L1920 1080 L0 1080Z" fill="#d7e6ee"/>
        <path d="M0 760 C350 690 480 870 760 800 S1220 700 1450 820 S1730 900 1920 790 L1920 1080 L0 1080Z" fill="#d7e6ee"/>
        <path d="M240 0 C370 160 430 280 580 430 S790 700 900 1080" stroke="#fff" strokeWidth="18" fill="none" opacity=".6"/>
        <path d="M0 540 C390 490 560 540 820 510 S1350 440 1920 520" stroke="#fff" strokeWidth="13" fill="none" opacity=".65"/>
        <path d={`M360 820 Q710 700 960 530 T1510 260`} stroke={C.blue} strokeWidth="5" fill="none" strokeDasharray="14 14" strokeDashoffset={500 - route * 500}/>
        <circle cx="960" cy="530" r={18 * pulse} fill={C.blue} opacity=".16"/>
        <circle cx="960" cy="530" r="9" fill={C.blue}/>
        <circle cx="360" cy="820" r="8" fill={C.gold}/>
        <circle cx="1510" cy="260" r="8" fill={C.gold}/>
      </svg>
      <div style={{ position: "absolute", top: 105, right: 120, width: 700 }}>
        <Label>الموقع الاستراتيجي</Label>
        <Headline size={66}>مدينة تتحكم في طريقين</Headline>
        <div style={{ color: C.muted, fontSize: 27, marginTop: 24, lineHeight: 1.7 }}>
          القسطنطينية ربطت أملاك الدولة العثمانية في أوروبا وآسيا، وكان موقعها محورياً للمواصلات.
        </div>
      </div>
      <Glass style={{ position: "absolute", bottom: 90, left: 120, minWidth: 360 }}>
        <div style={{ color: C.muted, fontSize: 18 }}>مفتاح فهم الدرس</div>
        <div style={{ fontSize: 30, fontWeight: 750, color: C.ink }}>أوروبا ↔ آسيا</div>
      </Glass>
    </AbsoluteFill>
  );
};

const CityScene: React.FC = () => {
  const f = useCurrentFrame();
  const drift = interpolate(f, [0, 150], [0, -24], clamp);
  const shipX = interpolate(f, [0, 150], [-240, 1550], clamp);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#dbe8f0 0%,#f1e9db 65%,#c8d7df 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 80, right: 120 }}>
        <Label>الاستعداد للفتح</Label>
        <Headline size={62}>محمد الثاني</Headline>
        <div style={{ fontSize: 28, color: C.muted, marginTop: 12 }}>أتم بناء قلعته عند أضيق موضع على البسفور</div>
      </div>
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <path d="M0 700 Q480 620 960 710 T1920 680 L1920 1080 L0 1080Z" fill="#8eb4c4"/>
        <g transform={`translate(0 ${drift})`}>
          <path d="M100 650 L100 510 L180 510 L180 450 L260 450 L260 530 L340 530 L340 470 L430 470 L430 650Z" fill="#a9a39a" stroke="#827b73" strokeWidth="8"/>
          <path d="M80 650 H470" stroke="#756f69" strokeWidth="18"/>
          {[130,220,300,390].map((x) => <rect key={x} x={x} y="560" width="26" height="72" rx="12" fill="#6d7378"/>)}
          <path d="M500 650 L500 420 L570 420 L570 365 L650 365 L650 430 L720 430 L720 650Z" fill="#c0b8a9" stroke="#81796d" strokeWidth="8"/>
          <path d="M495 420 L610 340 L730 420" fill="#9b8c79" stroke="#81796d" strokeWidth="8"/>
          <path d="M760 650 L760 500 L850 500 L850 440 L940 440 L940 650Z" fill="#b6ad9f" stroke="#827b73" strokeWidth="8"/>
          <path d="M750 500 L895 400 L950 500" fill="#9c8e7b" stroke="#827b73" strokeWidth="8"/>
          <path d="M980 650 L980 470 L1060 470 L1060 420 L1150 420 L1150 650Z" fill="#c5bcad" stroke="#827b73" strokeWidth="8"/>
        </g>
        <g transform={`translate(${shipX} 0)`}>
          <path d="M0 740 L230 740 L190 790 L55 790Z" fill="#6c5140"/>
          <path d="M112 735 L112 550 L118 550 L118 735" stroke="#554638" strokeWidth="8"/>
          <path d="M120 560 L120 710 L230 710Z" fill="#f7f3e9" stroke="#9c8e7b" strokeWidth="5"/>
          <path d="M105 575 L105 700 L20 700Z" fill="#fff" stroke="#9c8e7b" strokeWidth="5"/>
        </g>
      </svg>
      <Glass style={{ position: "absolute", bottom: 85, right: 120, maxWidth: 600 }}>
        <div style={{ fontSize: 22, color: C.ink, fontWeight: 700 }}>السيطرة على المواصلات</div>
        <div style={{ color: C.muted, fontSize: 19 }}>من أبرز أعمال محمد الفاتح التي مهدت للاستيلاء على القسطنطينية.</div>
      </Glass>
    </AbsoluteFill>
  );
};

const FallScene: React.FC = () => {
  const f = useCurrentFrame();
  const glow = interpolate(f % 90, [0, 45, 90], [.35, .8, .35]);
  const scale = interpolate(f, [0, 150], [1.08, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(135deg,#111c2b,#23384b 55%,#111b29)", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${scale})` }}>
        <div style={{ position: "absolute", width: 800, height: 800, borderRadius: "50%", top: 100, left: 80,
          background: `radial-gradient(circle,rgba(194,151,82,${glow}) 0%,rgba(194,151,82,0) 68%)` }} />
        <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
          <path d="M0 780 L0 650 L190 650 L190 570 L330 570 L330 650 L480 650 L480 560 L630 560 L630 650 L780 650 L780 580 L950 580 L950 650 L1120 650 L1120 570 L1290 570 L1290 650 L1460 650 L1460 560 L1620 560 L1620 650 L1920 650 L1920 1080 L0 1080Z" fill="#34404a" stroke="#9e8d70" strokeWidth="9"/>
          {Array.from({length:9},(_,i)=><rect key={i} x={70+i*205} y="700" width="42" height="80" rx="18" fill="#192532"/>)}
          <path d="M0 880 Q480 830 960 880 T1920 870" stroke="#597b8d" strokeWidth="6" fill="none"/>
        </svg>
      </div>
      <div style={{ position: "absolute", top: 120, right: 130, width: 760 }}>
        <Label>الحدث المفصلي · 1453م</Label>
        <div style={{ color: C.white, fontSize: 76, fontWeight: 850, lineHeight: 1.2, letterSpacing: -2 }}>
          فتح<br/>القسطنطينية
        </div>
        <div style={{ color: "#d6dce3", fontSize: 28, marginTop: 22 }}>انتهى بفتحها ما بقي من بيزنطة.</div>
      </div>
      <Glass style={{ position: "absolute", bottom: 100, left: 130, width: 470, background: "rgba(255,255,255,.9)" }}>
        <div style={{ fontSize: 17, color: C.muted }}>التاريخ الذي يجب حفظه</div>
        <div style={{ fontSize: 54, color: C.ink, fontWeight: 850, lineHeight: 1.2 }}>1453م</div>
      </Glass>
    </AbsoluteFill>
  );
};

const ResultsScene: React.FC = () => {
  const f = useCurrentFrame();
  const items = [
    ["01", "مقتل الإمبراطور", "قُتل الإمبراطور في المعركة."],
    ["02", "آيا صوفيا", "أمر محمد الفاتح أن يؤذن فيها إعلاناً بجعلها جامعاً للمسلمين."],
    ["03", "العاصمة", "أصبحت القسطنطينية عاصمة الإمبراطورية العثمانية، وسميت استانبول."],
  ];
  return (
    <AbsoluteFill style={{ background: C.paper, padding: "92px 120px" }}>
      <FadeUp>
        <Label>ماذا ترتب على الفتح؟</Label>
        <Headline size={61}>ثلاث نتائج رئيسية</Headline>
      </FadeUp>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 22, marginTop: 58 }}>
        {items.map((it,i)=>{
          const op = interpolate(f,[12+i*12,32+i*12],[0,1],clamp);
          const y = interpolate(f,[12+i*12,38+i*12],[35,0],clamp);
          return <div key={it[0]} style={{ opacity:op, transform:`translateY(${y}px)`, background:"#fff", borderRadius:28, padding:"34px 27px", minHeight:300, boxShadow:"0 16px 50px rgba(0,0,0,.06)", border:"1px solid #fff" }}>
            <div style={{ color:C.blue, fontSize:20, fontWeight:800 }}>{it[0]}</div>
            <div style={{ fontSize:29, fontWeight:800, marginTop:28, lineHeight:1.4 }}>{it[1]}</div>
            <div style={{ color:C.muted, fontSize:20, lineHeight:1.7, marginTop:18 }}>{it[2]}</div>
          </div>;
        })}
      </div>
      <div style={{ position:"absolute", bottom:52, left:120, color:C.muted, fontSize:16 }}>رفيق التاريخ · مراجعة الصف الثالث الثانوي</div>
    </AbsoluteFill>
  );
};

const Closing: React.FC = () => {
  const f = useCurrentFrame();
  const opacity = interpolate(f,[0,20,85,110],[0,1,1,0],clamp);
  return <AbsoluteFill style={{ background:"#f5f5f7", justifyContent:"center", alignItems:"center", textAlign:"center", opacity }}>
    <Label>خلاصة الدرس</Label>
    <Headline size={68}>الموقع، ثم السيطرة،<br/>ثم الفتح.</Headline>
    <div style={{ color:C.muted, fontSize:24, marginTop:26 }}>القسطنطينية · 1453م</div>
    <div style={{ width:80, height:4, background:C.gold, borderRadius:8, marginTop:34 }}/>
  </AbsoluteFill>;
};

export const RafiqHistoryFilm: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background:C.paper, fontFamily:'"Noto Naskh Arabic","Amiri","Tahoma",sans-serif', direction:"rtl" }}>
      <Sequence from={0} durationInFrames={90}><MapScene/></Sequence>
      <Sequence from={90} durationInFrames={150}><CityScene/></Sequence>
      <Sequence from={240} durationInFrames={150}><FallScene/></Sequence>
      <Sequence from={390} durationInFrames={120}><ResultsScene/></Sequence>
      <Sequence from={510} durationInFrames={110}><Closing/></Sequence>
    </AbsoluteFill>
  );
};
