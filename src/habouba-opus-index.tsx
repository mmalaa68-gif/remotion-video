import React from "react";
import { Composition, registerRoot } from "remotion";
import { HaboubaOpus, OPUS_DURATION } from "./habouba-opus/HaboubaOpus";

const RootOpus: React.FC = () => (
  <Composition
    id="HaboubaOpus"
    component={HaboubaOpus}
    durationInFrames={OPUS_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(RootOpus);
