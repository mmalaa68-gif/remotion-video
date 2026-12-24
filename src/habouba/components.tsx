import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { HABOUBA } from "./tokens";

export const DiamondBorder: React.FC<{ progress: number; opacity?: number; y?: number }> = ({
  progress,
  opacity = 0.85,
  y = 0,
}) => {
  const count = 16;
  const w = 1080;
  const step = w / count;
  return (
    <svg
      width={w}
      height={26}
      viewBox={`0 0 ${w} 26`}
      style={{
        position: "absolute",
        top: y,
        left: 0,
        opacity,
        overflow: "visible",
      }}
    >
      <line
        x1={0}
        y1={2}
        x2={w * progress}
        y2={2}
        stroke={HABOUBA.colors.gold}
        strokeWidth={1.6}
      />
      <line
        x1={w * (1 - progress)}
        y1={24}
        x2={w}
        y2={24}
        stroke={HABOUBA.colors.gold}
        strokeWidth={1.6}
      />
      {Array.from({ length: count }).map((_, i) => {
        const cx = i * step + step / 2;
        const local = Math.max(0, Math.min(1, progress * count - i + 0.5));
        return (
          <g key={i} transform={`translate(${cx}, 13) scale(${local})`}>
            <polygon
              points="0,-8 10,0 0,8 -10,0"
              fill={i % 2 === 0 ? HABOUBA.colors.gold : "none"}
              stroke={HABOUBA.colors.cream}
              strokeWidth={1.3}
            />
          </g>
        );
      })}
    </svg>
  );
};

export const SteamWisps: React.FC<{ intensity?: number }> = ({ intensity = 0.35 }) => {
  const frame = useCurrentFrame();
  const wisps = [
    { x: 260, phase: 0, scale: 1.0 },
    { x: 540, phase: 22, scale: 1.25 },
    { x: 780, phase: 45, scale: 0.9 },
  ];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {wisps.map((w, i) => {
          const drift = Math.sin((frame + w.phase) * 0.045) * 32;
          const rise = ((frame * 2.2 + w.phase * 14) % 520);
          const alpha =
            Math.sin((rise / 520) * Math.PI) * intensity;
          return (
            <path
              key={i}
              d={`M ${w.x} ${1380 - rise} C ${w.x - 45 + drift} ${1240 - rise}, ${
                w.x + 55 - drift
              } ${1080 - rise}, ${w.x + drift * 0.6} ${940 - rise}`}
              stroke={HABOUBA.colors.cream}
              strokeWidth={18 * w.scale}
              strokeLinecap="round"
              fill="none"
              opacity={alpha * 0.55}
              style={{ filter: "blur(18px)" }}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const GoldEmbers: React.FC = () => {
  const frame = useCurrentFrame();
  const pts = Array.from({ length: 18 }).map((_, i) => ({
    x: (i * 173 + 90) % 1020 + 30,
    speed: 0.7 + (i % 5) * 0.35,
    size: 3 + (i % 4) * 2.2,
    offset: i * 97,
  }));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {pts.map((p, i) => {
        const y = 1920 - ((frame * p.speed * 1.9 + p.offset) % 2100);
        const x = p.x + Math.sin((frame + p.offset) * 0.03) * 18;
        const o = Math.max(0, Math.min(0.75, Math.sin(((1920 - y) / 1920) * Math.PI)));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: p.size,
              height: p.size,
              borderRadius: "50%",
              background: HABOUBA.colors.goldBright,
              boxShadow: `0 0 ${p.size * 3}px ${HABOUBA.colors.gold}`,
              opacity: o * 0.65,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const ActCounter: React.FC<{ index: string; total?: string }> = ({
  index,
  total = "06",
}) => (
  <div
    style={{
      position: "absolute",
      top: HABOUBA.safe.top,
      left: HABOUBA.safe.side,
      display: "flex",
      alignItems: "center",
      gap: 10,
      padding: "8px 18px",
      borderRadius: 999,
      background: "rgba(30, 12, 7, 0.58)",
      border: `1px solid rgba(217, 164, 58, 0.5)`,
      direction: "ltr",
      unicodeBidi: "isolate",
      color: HABOUBA.colors.goldBright,
      fontSize: 22,
      fontWeight: 700,
      letterSpacing: 2,
    }}
  >
    <span>{index}</span>
    <span style={{ opacity: 0.45 }}>/</span>
    <span style={{ color: HABOUBA.colors.cream, opacity: 0.8 }}>{total}</span>
  </div>
);

export const BrandChip: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: HABOUBA.safe.top,
      right: HABOUBA.safe.side,
      padding: "8px 20px",
      borderRadius: 999,
      background: "rgba(61, 10, 14, 0.72)",
      border: `1px solid rgba(217, 164, 58, 0.45)`,
      color: HABOUBA.colors.cream,
      fontSize: 22,
      fontWeight: 700,
      direction: "rtl",
    }}
  >
    {HABOUBA.copy.brandAr}
  </div>
);

export const WarmFade: React.FC<{ dur: number; fadeIn?: number; fadeOut?: number; children: React.ReactNode }> = ({
  dur,
  fadeIn = 15,
  fadeOut = 15,
  children,
}) => {
  const frame = useCurrentFrame();
  const inO =
    fadeIn > 0
      ? interpolate(frame, [0, fadeIn], [0, 1], {
          easing: Easing.out(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  const outO =
    fadeOut > 0
      ? interpolate(frame, [dur - fadeOut, dur], [1, 0], {
          easing: Easing.inOut(Easing.cubic),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  return <AbsoluteFill style={{ opacity: Math.min(inO, outO) }}>{children}</AbsoluteFill>;
};
