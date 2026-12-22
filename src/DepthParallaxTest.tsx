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
  const { fps, durationInFrames } = useVideoConfig();

  const t = frame / durationInFrames;

  const camera = interpolate(
    frame,
    [0, durationInFrames - 1],
    [1.0, 1.19],
    { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) }
  );

  const x = interpolate(t, [0, 1], [1.2, -1.4]);
  const y = interpolate(t, [0, 1], [0.8, -1.0]);

  const lightX = interpolate(
    frame,
    [0, durationInFrames - 1],
    [-80, 160],
    { ...clamp, easing: Easing.inOut(Easing.cubic) }
  );

  const fadeIn = interpolate(frame, [0, 24], [0, 1], clamp);
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 24, durationInFrames - 1],
    [1, 0],
    clamp
  );

  const vignette = `radial-gradient(ellipse at center,
    transparent 35%, rgba(0,0,0,0.22) 72%, rgba(0,0,0,0.78) 120%)`;

  return (
    <AbsoluteFill style={{ backgroundColor: "#050706", overflow: "hidden" }}>
      {/* Cinematic camera */}
      <AbsoluteFill
        style={{
          perspective: 1100,
          transformStyle: "preserve-3d",
          opacity: fadeIn * fadeOut,
        }}
      >
        <Img
          src={staticFile("production-assets/depth-parallax-source.webp")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center",
            transform: `
              translate3d(${x}%, ${y}%, 0)
              scale(${camera})
              rotateY(${interpolate(t, [0, 1], [-1.2, 1.2])}deg)
            `,
            filter: "contrast(1.08) saturate(0.88) brightness(0.88)",
          }}
        />
      </AbsoluteFill>

      {/* Cinematic color grade */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(145deg, rgba(5,18,16,0.34), transparent 45%, rgba(0,0,0,0.38))",
          mixBlendMode: "multiply",
        }}
      />

      {/* Moving light sweep */}
      <AbsoluteFill
        style={{
          overflow: "hidden",
          opacity: 0.25,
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

      {/* Fine film texture */}
      <AbsoluteFill
        style={{
          opacity: 0.11,
          backgroundImage:
            "repeating-radial-gradient(circle at 20% 30%, rgba(255,255,255,0.16) 0px, transparent 1px, transparent 3px)",
          backgroundSize: "7px 7px",
          mixBlendMode: "soft-light",
        }}
      />

      {/* Vignette */}
      <AbsoluteFill style={{ background: vignette }} />

      {/* Subtle cinematic frame */}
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
