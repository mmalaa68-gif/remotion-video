import React from "react";
import { Composition, registerRoot } from "remotion";
import { HaboubaAdV4 } from "./habouba-v4/HaboubaAdV4";
import { V4_DURATION } from "./habouba-v4/tokens";

const RootV4: React.FC = () => (
  <Composition
    id="HaboubaRoasteryV4"
    component={HaboubaAdV4}
    durationInFrames={V4_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(RootV4);
