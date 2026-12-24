import React from "react";
import { Composition, registerRoot } from "remotion";
import { TheatreProductStage } from "./habouba-theatre/TheatreProductStage";
import { THEATRE_DURATION } from "./habouba-theatre/rigTimeline";

const RootTheatre: React.FC = () => (
  <Composition
    id="HaboubaTheatreStage"
    component={TheatreProductStage}
    durationInFrames={THEATRE_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(RootTheatre);
