import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  Easing,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
} from "remotion";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export const DepthParallaxTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const t = frame / (durationInFrames - 1);

  const camera = interpolate(
    frame,
    [0, durationInFrames - 1],
    [1.04, 1.14],
    { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) }
  );

  const bgX = interpolate(t, [0, 1], [1, -1]);

  const lightX = interpolate(
    frame,
    [0, durationInFrames - 1],
    [-80, 160],
    { ...clamp, easing: Easing.inOut(Easing.cubic) }
  );

  const fade = interpolate(frame, [0, 24], [0, 1], clamp) *
    interpolate(
      frame,
      [durationInFrames - 24, durationInFrames - 1],
      [1, 0],
      clamp
    );

  const source = staticFile("production-assets/depth-parallax-source.webp");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#050706",
        overflow: "hidden",
      }}
    >
      {/* Full-screen cinematic background */}
      <AbsoluteFill style={{ opacity: fade }}>
        <Img
          src={source}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "72% center",
            transform: `scale(${camera}) translateX(${bgX}%)`,
            filter: "blur(25px) brightness(0.38) saturate(0.75)",
          }}
        />
      </AbsoluteFill>

      {/* Original image - NEVER CROP */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          opacity: fade,
        }}
      >
        <Img
          src={source}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            objectPosition: "center",
            filter: "contrast(1.06) saturate(0.92) brightness(0.96)",
            transform: "scale(1)",
          }}
        />
      </AbsoluteFill>

      {/* Cinematic color grade */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(145deg, rgba(5,18,16,0.12), transparent 45%, rgba(0,0,0,0.25))",
          pointerEvents: "none",
        }}
      />

      {/* Moving light sweep */}
      <AbsoluteFill
        style={{
          overflow: "hidden",
          opacity: 0.18,
          mixBlendMode: "screen",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-20%",
            left: `${lightX}%`,
            width: "42%",
            height: "145%",
            transform: "rotate(18deg)",
            background:
              "linear-gradient(90deg, transparent, rgba(211,190,137,0.45), transparent)",
            filter: "blur(32px)",
          }}
        />
      </AbsoluteFill>

      {/* Film texture */}
      <AbsoluteFill
        style={{
          opacity: 0.09,
          backgroundImage:
            "repeating-radial-gradient(circle at 20% 30%, rgba(255,255,255,0.16) 0px, transparent 1px, transparent 3px)",
          backgroundSize: "7px 7px",
          mixBlendMode: "soft-light",
        }}
      />

      {/* Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.25) 100%)",
        }}
      />

      {/* Cinematic frame */}
      <AbsoluteFill
        style={{
          border: "1px solid rgba(220,195,135,0.32)",
          inset: 18,
          width: "auto",
          height: "auto",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 42,
            height: 2,
            backgroundColor: "#D8C18B",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 0,
            right: 0,
            width: 42,
            height: 2,
            backgroundColor: "#D8C18B",
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
