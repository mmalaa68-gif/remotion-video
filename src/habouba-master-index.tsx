import React from "react";
import { Composition, registerRoot } from "remotion";
import { HaboubaMaster, MASTER_DURATION } from "./habouba-master/HaboubaMaster";

const RootMaster: React.FC = () => (
  <Composition
    id="HaboubaMaster"
    component={HaboubaMaster}
    durationInFrames={MASTER_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(RootMaster);
