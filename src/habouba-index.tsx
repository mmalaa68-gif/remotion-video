import React from "react";
import { Composition, registerRoot } from "remotion";
import { HaboubaAd } from "./habouba/HaboubaAd";
import { HABOUBA } from "./habouba/tokens";

const HaboubaRoot: React.FC = () => {
  return (
    <Composition
      id="HaboubaRoasteryAd"
      component={HaboubaAd}
      durationInFrames={HABOUBA.durationInFrames}
      fps={HABOUBA.fps}
      width={HABOUBA.width}
      height={HABOUBA.height}
    />
  );
};

registerRoot(HaboubaRoot);
