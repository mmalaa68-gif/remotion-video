import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { ShambatCinema, SHAMBAT_CINEMA_DURATION } from './ShambatCinema';

const ShambatCinemaRoot: React.FC = () => (
  <Composition
    id="ShambatCinema"
    component={ShambatCinema}
    durationInFrames={SHAMBAT_CINEMA_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(ShambatCinemaRoot);
