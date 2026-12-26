import React from "react";
import { Composition, registerRoot } from "remotion";
import { HaboubaV2 } from "./HaboubaV2";

const HaboubaV2Root: React.FC = () => (
  <Composition
    id="HaboubaV2"
    component={HaboubaV2}
    durationInFrames={900}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(HaboubaV2Root);
