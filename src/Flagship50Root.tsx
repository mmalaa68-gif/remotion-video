import React from "react";
import { Composition } from "remotion";
import { Flagship50 } from "./flagship50/Flagship50";
import { DURATION_FRAMES, FPS, HEIGHT, WIDTH } from "./flagship50/tokens";

export const Flagship50Root: React.FC = () => (
  <Composition
    id="RaqamFlagship50"
    component={Flagship50}
    durationInFrames={DURATION_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
