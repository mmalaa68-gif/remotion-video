import React from "react";
import { Composition, registerRoot } from "remotion";
import { MathUnit7 } from "./math-unit7/MathUnit7";

export const MathUnit7Root: React.FC = () => (
  <Composition
    id="MathUnit7"
    component={MathUnit7}
    durationInFrames={2400}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(MathUnit7Root);
