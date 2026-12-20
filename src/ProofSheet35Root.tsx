import React from "react";
import { Composition } from "remotion";
import { ProofSheet35 } from "./proofsheet35/ProofSheet35";
import { DURATION_FRAMES, FPS, HEIGHT, WIDTH } from "./proofsheet35/tokens";

export const ProofSheet35Root: React.FC = () => (
  <Composition
    id="RaqamProofSheet35"
    component={ProofSheet35}
    durationInFrames={DURATION_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
