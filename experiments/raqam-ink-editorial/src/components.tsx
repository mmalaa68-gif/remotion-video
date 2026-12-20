import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Easing } from "remotion";

export const C = {
  paper: "#EDE7DC",
  paper2: "#F7F3EB",
  ink: "#0F0F0F",
  red: "#E03E2D",
  redDark: "#C03426",
  yellow: "#E8B84A",
  grey: "#D6D0C4",
  greyDeep: "#7A7468",
  codeBg: "#1A1A18",
};

export const SC = "'Alexandria', 'Noto Sans Arabic', sans-serif";
export const SERIF = "Georgia, 'Noto Naskh Arabic', serif";
export const MONO = "Menlo, 'SF Mono', monospace";

export const typed = (text: string, frame: number, start: number, cps = 18) => {
  const n = Math.max(0, Math.floor(((frame - start) / 30) * cps));
  return text.slice(0, Math.min(n, text.length));
};

export const Caret: React.FC<{ frame: number; color?: string }> = ({ frame, color = C.ink }) => (
  <span style={{
    display: "inline-block", width: 3, height: "1em", background: color,
    marginLeft: 2, verticalAlign: "-0.12em",
    opacity: frame % 30 < 15 ? 1 : 0,
  }} />
);

export const FakeWindow: React.FC<{
  title: string; x: number; y: number; w: number; h: number; delay: number; children?: React.ReactNode;
}> = ({ title, x, y, w, h, delay, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 15, stiffness: 120 } });
  return (
    <div style={{
      position: "absolute", left: x, top: y, width: w, height: h,
      background: "#fff", borderRadius: 14, overflow: "hidden",
      boxShadow: "0 16px 40px rgba(15,15,15,0.13)",
      transform: `translateY(\( {(1 - s) * 40}px) scale( \){0.97 + s * 0.03})`, opacity: s,
      direction: "rtl",
    }}>
      <div style={{
        height: 46, borderBottom: `1px solid ${C.grey}`,
        display: "flex", alignItems: "center", padding: "0 18px", gap: 8,
        flexDirection: "row-reverse",
      }}>
        {["#E5695E", "#E8B04B", "#7FB069"].map((c) => (
          <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c, opacity: 0.75 }} />
        ))}
        <div style={{ marginRight: 10, fontFamily: MONO, fontSize: 18, color: C.greyDeep, direction: "ltr", unicodeBidi: "isolate" }}>
          {title}
        </div>
      </div>
      <div style={{ padding: 26 }}>{children}</div>
    </div>
  );
};

export const ServiceCard: React.FC<{
  label: string; delay: number; x: number; y: number; w?: number;
}> = ({ label, delay, x, y, w = 280 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 16, stiffness: 140 } });
  return (
    <div style={{
      position: "absolute", left: x, top: y, width: w, padding: "22px 20px",
      background: C.paper2, borderRadius: 12, border: `1.5px solid ${C.grey}`,
      opacity: s, transform: `translateY(${(1 - s) * 28}px)`,
      fontFamily: SC, fontSize: 26, fontWeight: 600, color: C.ink,
      textAlign: "center", lineHeight: 1.45, direction: "rtl",
    }}>
      {label}
    </div>
  );
};

export const RoughCircle: React.FC<{
  cx: number; cy: number; rx: number; ry: number; delay: number; color?: string;
}> = ({ cx, cy, rx, ry, delay, color = C.red }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 22], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
  });
  const len = 2 * Math.PI * ((rx + ry) / 2) * 1.06;
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, pointerEvents: "none" }}>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={color} strokeWidth={5}
        strokeLinecap="round" transform={`rotate(-2 ${cx} ${cy})`}
        strokeDasharray={len} strokeDashoffset={len * (1 - p)} opacity={0.9} />
    </svg>
  );
};

export const RoughUnderline: React.FC<{
  x: number; y: number; w: number; delay: number; color?: string;
}> = ({ x, y, w, delay, color = C.red }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, 18], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
  });
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, pointerEvents: "none" }}>
      <path d={`M ${x} ${y} C ${x + w * 0.25} ${y - 6}, ${x + w * 0.6} ${y + 7}, ${x + w} ${y - 2}`}
        fill="none" stroke={color} strokeWidth={6} strokeLinecap="round"
        strokeDasharray={w * 1.1} strokeDashoffset={w * 1.1 * (1 - p)} opacity={0.85} />
    </svg>
  );
};

export const CountUp: React.FC<{
  target: number; startFrame: number; duration?: number; suffix?: string; size?: number;
}> = ({ target, startFrame, duration = 40, suffix = "", size = 110 }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame - startFrame, [0, duration], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
  });
  const value = Math.round(target * progress);
  return (
    <span style={{
      fontFamily: SC, fontSize: size, fontWeight: 800, color: C.red,
      fontVariantNumeric: "tabular-nums", direction: "ltr", unicodeBidi: "isolate",
    }}>
      +{value}{suffix}
    </span>
  );
};
