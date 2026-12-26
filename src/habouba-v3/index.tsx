import React from "react";
import { Composition, registerRoot } from "remotion";
import { HaboubaV3 } from "./HaboubaV3";

const HaboubaV3Root: React.FC = () => (
  <Composition
    id="HaboubaV3"
    component={HaboubaV3}
    durationInFrames={660}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(HaboubaV3Root);
