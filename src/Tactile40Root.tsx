import React from "react";
import { Composition } from "remotion";
import { Tactile40 } from "./tactile40/Tactile40";
import { DURATION_FRAMES, FPS, HEIGHT, WIDTH } from "./tactile40/tokens";

export const Tactile40Root: React.FC = () => (
  <Composition
    id="RaqamTactile40"
    component={Tactile40}
    durationInFrames={DURATION_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
