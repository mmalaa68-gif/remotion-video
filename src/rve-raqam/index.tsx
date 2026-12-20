import React from "react";
import { Composition, registerRoot } from "remotion";
import { RaqamRve30 } from "./RaqamRve30";

const RveRoot: React.FC = () => (
  <Composition
    id="RaqamRve30"
    component={RaqamRve30}
    durationInFrames={900}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(RveRoot);
