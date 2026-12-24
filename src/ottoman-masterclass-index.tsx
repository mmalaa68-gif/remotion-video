import React from "react";
import { Composition, registerRoot } from "remotion";
import { OttomanMasterclass } from "./ottoman-masterclass/OttomanMasterclass";

export const OttomanRoot: React.FC = () => (
  <Composition
    id="OttomanMasterclass"
    component={OttomanMasterclass}
    durationInFrames={2700}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(OttomanRoot);
