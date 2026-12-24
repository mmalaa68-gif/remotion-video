import React from "react";
import { Composition, registerRoot } from "remotion";
import { HaboubaAdV3 } from "./habouba-v3/HaboubaAdV3";
import { V3_DURATION } from "./habouba-v3/palette";

const RootV3: React.FC = () => (
  <Composition
    id="HaboubaRoasteryV3"
    component={HaboubaAdV3}
    durationInFrames={V3_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(RootV3);
