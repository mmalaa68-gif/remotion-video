/**
 * Adapted selective motion primitives inspired by GovinduSasanka/opus-motion-library (MIT License)
 * Tailored for Remotion 4.0.290, 9:16 mobile commercial pacing, and Arabic RTL typography.
 */
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

// 1) autofocus-hunt — realistic camera lens breathing before locking razor-sharp
export const AutofocusHunt: React.FC<{
  dur: number;
  baseScale?: number;
  children: React.ReactNode;
}> = ({ dur, baseScale = 1.05, children }) => {
  const frame = useCurrentFrame();
  const blur = interpolate(frame, [0, 8, 16, 26, 36], [14, 4, 8, 0.5, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const huntScale = interpolate(frame, [0, 12, 24, dur], [1.14, 1.04, 1.09, baseScale], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        transform: `scale(${huntScale})`,
        filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// 2) press-lift — fast weighted arrival easing curve (0.55s settle)
export const PressLiftEnter: React.FC<{
  delay?: number;
  children: React.ReactNode;
}> = ({ delay = 0, children }) => {
  const frame = useCurrentFrame();
  const f = Math.max(0, frame - delay);
  const scale = interpolate(f, [0, 16], [1.12, 1.0], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const blur = interpolate(f, [0, 12], [12, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(f, [0, 10], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: `scale(${scale})`,
        filter: blur > 0.1 ? `blur(${blur}px)` : undefined,
        overflow: "hidden",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// 3) iris reveal transition — smooth expanding radial aperture
export const IrisReveal: React.FC<{
  duration?: number;
  cx?: string;
  cy?: string;
  children: React.ReactNode;
}> = ({ duration = 18, cx = "50%", cy = "48%", children }) => {
  const frame = useCurrentFrame();
  const r = interpolate(frame, [0, duration], [0, 115], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        clipPath: `circle(${r}% at ${cx} ${cy})`,
        overflow: "hidden",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// 4) tilt-shift-diorama — moving selective sharp focus band across wide interior shot
export const TiltShiftFocusBand: React.FC<{
  dur: number;
  children: React.ReactNode;
}> = ({ dur, children }) => {
  const frame = useCurrentFrame();
  const bandY = interpolate(frame, [0, dur], [32, 62], {
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {children}
      {/* Upper soft optical falloff */}
      <AbsoluteFill
        style={{
          backdropFilter: "blur(5px)",
          WebkitMaskImage: `linear-gradient(180deg, rgba(0,0,0,0.85) 0%, transparent ${bandY - 12}%)`,
          maskImage: `linear-gradient(180deg, rgba(0,0,0,0.85) 0%, transparent ${bandY - 12}%)`,
          pointerEvents: "none",
        }}
      />
      {/* Lower soft optical falloff */}
      <AbsoluteFill
        style={{
          backdropFilter: "blur(5px)",
          WebkitMaskImage: `linear-gradient(0deg, rgba(0,0,0,0.85) 0%, transparent ${100 - (bandY + 18)}%)`,
          maskImage: `linear-gradient(0deg, rgba(0,0,0,0.85) 0%, transparent ${100 - (bandY + 18)}%)`,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

// 5) film-finishing-stack — subtle warm copper halation & calibrated cinema edge
export const FilmFinishingStack: React.FC<{ intensity?: number }> = ({ intensity = 0.16 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {/* Warm halation glow */}
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 50% 38%, rgba(235,172,96,0.28) 0%, transparent 58%)",
        mixBlendMode: "screen",
        opacity: intensity,
      }}
    />
    {/* Ultra-light optical vignette */}
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 50% 48%, transparent 56%, rgba(20,9,4,0.42) 100%)",
      }}
    />
  </AbsoluteFill>
);

// 6) blur-in-title — bold Arabic kinetic entrance out of optical blur
export const BlurInArabicTitle: React.FC<{
  text: string;
  size: number;
  fontFamily: string;
  color: string;
  align: "right" | "left" | "center";
  top?: number;
  bottom?: number;
  delay?: number;
  dur: number;
  shadow: string;
}> = ({ text, size, fontFamily, color, align, top, bottom, delay = 6, dur, shadow }) => {
  const frame = useCurrentFrame();
  const inP = interpolate(frame, [delay, delay + 14], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const outP = interpolate(frame, [dur - 11, dur], [1, 0], {
    easing: Easing.in(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const blur = interpolate(frame, [delay, delay + 14], [14, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const liftY = interpolate(frame, [delay, delay + 16], [28, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top,
        bottom,
        left: 44,
        right: 44,
        textAlign: align,
        direction: "rtl",
        opacity: Math.min(inP, outP),
        transform: `translateY(${liftY}px)`,
        filter: blur > 0.1 ? `blur(${blur}px)` : undefined,
      }}
    >
      <span
        style={{
          fontFamily,
          fontSize: size,
          fontWeight: 700,
          lineHeight: 1.18,
          color,
          textShadow: shadow,
        }}
      >
        {text}
      </span>
    </div>
  );
};
