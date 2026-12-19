import React from "react";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FILM } from "./types";
import { Scene01Beginning } from "./scenes/Scene01Beginning";
import { Scene02FirstIdentity } from "./scenes/Scene02FirstIdentity";
import { Scene03Evolution } from "./scenes/Scene03Evolution";
import { Scene04NewIdentity } from "./scenes/Scene04NewIdentity";
import { Scene05WhatWeCreate } from "./scenes/Scene05WhatWeCreate";
import { Scene06Signature } from "./scenes/Scene06Signature";
import { RtlCaptions } from "./RtlCaptions";

const SoftSceneWrap: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [0, 10, dur - 10, dur], [0, 1, 1, 0], {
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
        * { box-sizing: border-box; }
      `}</style>
      <Sequence from={scenes.s1.from} durationInFrames={scenes.s1.dur}><SoftSceneWrap dur={scenes.s1.dur}><Scene01Beginning /></SoftSceneWrap></Sequence>
      <Sequence from={scenes.s2.from} durationInFrames={scenes.s2.dur}><SoftSceneWrap dur={scenes.s2.dur}><Scene02FirstIdentity /></SoftSceneWrap></Sequence>
      <Sequence from={scenes.s3.from} durationInFrames={scenes.s3.dur}><SoftSceneWrap dur={scenes.s3.dur}><Scene03Evolution /></SoftSceneWrap></Sequence>
      <Sequence from={scenes.s4.from} durationInFrames={scenes.s4.dur}><SoftSceneWrap dur={scenes.s4.dur}><Scene04NewIdentity /></SoftSceneWrap></Sequence>
      <Sequence from={scenes.s5.from} durationInFrames={scenes.s5.dur}><SoftSceneWrap dur={scenes.s5.dur}><Scene05WhatWeCreate /></SoftSceneWrap></Sequence>
      <Sequence from={scenes.s6.from} durationInFrames={scenes.s6.dur}><Scene06Signature /></Sequence>

      <RtlCaptions />
    </AbsoluteFill>
  );
};
