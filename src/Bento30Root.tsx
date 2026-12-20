import React from "react";
import { Composition } from "remotion";
import { Bento30 } from "./bento30/Bento30";
import { DURATION_FRAMES, FPS, HEIGHT, WIDTH } from "./bento30/tokens";

export const Bento30Root: React.FC = () => (
  <Composition
    id="RaqamBento30"
    component={Bento30}
    durationInFrames={DURATION_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
