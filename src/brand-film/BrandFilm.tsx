import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FILM } from "./types";
import { Scene01Beginning } from "./scenes/Scene01Beginning";
import { Scene02FirstIdentity } from "./scenes/Scene02FirstIdentity";
import { Scene03Evolution } from "./scenes/Scene03Evolution";
import { Scene04NewIdentity } from "./scenes/Scene04NewIdentity";
import { Scene05WhatWeCreate } from "./scenes/Scene05WhatWeCreate";
import { Scene06Signature } from "./scenes/Scene06Signature";

const Wrap: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [0, 8, dur - 8, dur], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return <AbsoluteFill style={{ opacity: op }}>{children}</AbsoluteFill>;
};

export const BrandFilm: React.FC = () => {
  const { scenes } = FILM;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: FILM.palette.cobalt,
        fontFamily: "'Alexandria', 'Noto Naskh Arabic UI', sans-serif",
      }}
    >
      <style>{`
        @font-face {
          font-family: 'Alexandria';
          src: url('${staticFile("Alexandria.ttf")}') format('truetype');
          font-weight: 100 900;
          font-style: normal;
          font-display: block;
        }
        * { box-sizing: border-box; }
      `}</style>
      <Sequence from={scenes.s1.from} durationInFrames={scenes.s1.dur}><Wrap dur={scenes.s1.dur}><Scene01Beginning /></Wrap></Sequence>
      <Sequence from={scenes.s2.from} durationInFrames={scenes.s2.dur}><Wrap dur={scenes.s2.dur}><Scene02FirstIdentity /></Wrap></Sequence>
      <Sequence from={scenes.s3.from} durationInFrames={scenes.s3.dur}><Wrap dur={scenes.s3.dur}><Scene03Evolution /></Wrap></Sequence>
      <Sequence from={scenes.s4.from} durationInFrames={scenes.s4.dur}><Wrap dur={scenes.s4.dur}><Scene04NewIdentity /></Wrap></Sequence>
      <Sequence from={scenes.s5.from} durationInFrames={scenes.s5.dur}><Wrap dur={scenes.s5.dur}><Scene05WhatWeCreate /></Wrap></Sequence>
      <Sequence from={scenes.s6.from} durationInFrames={scenes.s6.dur}><Scene06Signature /></Sequence>
    </AbsoluteFill>
  );
};
