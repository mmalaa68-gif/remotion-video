import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CameraMode,
  EASE_CINEMATIC,
  EASE_ENTER,
  SPRING_CRISP,
  TransitionMode,
} from "./tokens";

export const FilmGrain: React.FC<{ opacity?: number; color?: string }> = ({
  opacity = 0.04,
  color = "rgba(10,12,16,0.9)",
}) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      opacity,
      backgroundImage: `radial-gradient(${color} 0.75px, transparent 0.75px)`,
      backgroundSize: "5px 5px",
    }}
  />
);

export const MaskReveal: React.FC<{
  delay?: number;
  duration?: number;
  yFrom?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ delay = 0, duration = 18, yFrom = 72, style, children }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame - delay, [0, duration], [0, 1], {
    easing: EASE_ENTER,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ overflow: "hidden", ...style }}>
      <div
        style={{
          transform: `translateY(${interpolate(p, [0, 1], [yFrom, 0])}px)`,
          opacity: interpolate(p, [0, 0.35, 1], [0, 1, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const BlurRise: React.FC<{
  delay?: number;
  distance?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ delay = 0, distance = 44, style, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = Math.max(0, frame - delay);
  const p = interpolate(t, [0, 18], [0, 1], {
    easing: EASE_ENTER,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pop = spring({ frame: t, fps, config: SPRING_CRISP });
  const blur = interpolate(p, [0, 1], [10, 0]);
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [distance, 0])}px) scale(${interpolate(pop, [0, 1], [0.95, 1])})`,
        filter: blur > 0.2 ? `blur(${blur}px)` : "none",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const CameraRig: React.FC<{
  mode?: CameraMode;
  durationFrames: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ mode = "dolly-in", durationFrames, style, children }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, durationFrames], [0, 1], {
    easing: EASE_CINEMATIC,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  let transform = "none";
  if (mode === "dolly-in") {
    transform = `scale(${interpolate(p, [0, 1], [1.0, 1.14])})`;
  } else if (mode === "dolly-out") {
    transform = `scale(${interpolate(p, [0, 1], [1.18, 1.02])})`;
  } else if (mode === "pan-left") {
    transform = `scale(1.12) translateX(${interpolate(p, [0, 1], [28, -28])}px)`;
  } else if (mode === "pan-right") {
    transform = `scale(1.12) translateX(${interpolate(p, [0, 1], [-28, 28])}px)`;
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden", ...style }}>
      <div style={{ width: "100%", height: "100%", transform }}>{children}</div>
    </AbsoluteFill>
  );
};

export const ClipTransition: React.FC<{
  mode?: TransitionMode;
  flashColor?: string;
  children: React.ReactNode;
}> = ({ mode = "none", flashColor = "#FFFFFF", children }) => {
  const frame = useCurrentFrame();

  if (mode === "guillotine") {
    const inset = interpolate(frame, [0, 16], [50, 0], {
      easing: EASE_ENTER,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <AbsoluteFill style={{ clipPath: `inset(${inset}% 0% ${inset}% 0%)` }}>
        {children}
      </AbsoluteFill>
    );
  }

  if (mode === "ink-wipe") {
    const left = interpolate(frame, [0, 15], [100, 0], {
      easing: EASE_ENTER,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <AbsoluteFill style={{ clipPath: `inset(0% 0% 0% ${left}%)` }}>
        {children}
      </AbsoluteFill>
    );
  }

  if (mode === "flash") {
    const op = interpolate(frame, [0, 3, 12], [0.85, 0.28, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <AbsoluteFill>
        {children}
        <AbsoluteFill style={{ backgroundColor: flashColor, opacity: op, pointerEvents: "none" }} />
      </AbsoluteFill>
    );
  }

  return <AbsoluteFill>{children}</AbsoluteFill>;
};

export const LightSweep: React.FC<{ triggerAt?: number; color?: string }> = ({
  triggerAt = 10,
  color = "rgba(255,255,255,0.28)",
}) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame - triggerAt, [0, 28], [-120, 180], {
    easing: EASE_ENTER,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: "-20%",
          bottom: "-20%",
          width: "34%",
          left: `${x}%`,
          transform: "skewX(-24deg)",
          background: `linear-gradient(90deg, transparent 0%, ${color} 50%, transparent 100%)`,
        }}
      />
    </div>
  );
};

export const KineticCounter: React.FC<{
  target: number;
  prefix?: string;
  duration?: number;
  style?: React.CSSProperties;
}> = ({ target, prefix = "+", duration = 42, style }) => {
  const frame = useCurrentFrame();
  const val = Math.round(
    interpolate(frame, [6, 6 + duration], [0, target], {
      easing: EASE_ENTER,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );
  return (
    <span style={{ direction: "ltr", display: "inline-block", ...style }}>
      {prefix}
      {val}
    </span>
  );
};
