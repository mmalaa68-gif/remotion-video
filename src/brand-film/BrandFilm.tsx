import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { FILM } from "./types";
import { Scene01Beginning } from "./scenes/Scene01Beginning";
import { Scene02FirstIdentity } from "./scenes/Scene02FirstIdentity";
import { Scene03Evolution } from "./scenes/Scene03Evolution";
import { Scene04NewIdentity } from "./scenes/Scene04NewIdentity";
import { Scene05WhatWeCreate } from "./scenes/Scene05WhatWeCreate";
import { Scene06Signature } from "./scenes/Scene06Signature";

export const BrandFilm: React.FC = () => {
  const { scenes } = FILM;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: FILM.palette.void,
        fontFamily: "'Cairo', 'Noto Naskh Arabic UI', sans-serif",
      }}
    >
      <style>{`
        @font-face {
          font-family: 'Cairo';
          src: url('${staticFile("Cairo.ttf")}') format('truetype');
          font-weight: 200 900;
          font-style: normal;
          font-display: block;
        }
      `}</style>
      <Sequence from={scenes.s1.from} durationInFrames={scenes.s1.dur}><Scene01Beginning /></Sequence>
      <Sequence from={scenes.s2.from} durationInFrames={scenes.s2.dur}><Scene02FirstIdentity /></Sequence>
      <Sequence from={scenes.s3.from} durationInFrames={scenes.s3.dur}><Scene03Evolution /></Sequence>
      <Sequence from={scenes.s4.from} durationInFrames={scenes.s4.dur}><Scene04NewIdentity /></Sequence>
      <Sequence from={scenes.s5.from} durationInFrames={scenes.s5.dur}><Scene05WhatWeCreate /></Sequence>
      <Sequence from={scenes.s6.from} durationInFrames={scenes.s6.dur}><Scene06Signature /></Sequence>

      {/* Subtle cinematic vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: "radial-gradient(circle at center, transparent 58%, rgba(0,0,0,0.52) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
