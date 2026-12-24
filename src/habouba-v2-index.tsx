import React from "react";
import { Composition, registerRoot } from "remotion";
import { HaboubaAdV2, V2_DURATION } from "./habouba-v2/HaboubaAdV2";

const RootV2: React.FC = () => (
  <Composition
    id="HaboubaRoasteryV2"
    component={HaboubaAdV2}
    durationInFrames={V2_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(RootV2);
