import React from "react";
import { Composition, registerRoot } from "remotion";
import { HaboubaPremium, PREMIUM_DURATION } from "./habouba-premium/HaboubaPremium";

const RootPremium: React.FC = () => (
  <Composition
    id="HaboubaPremium"
    component={HaboubaPremium}
    durationInFrames={PREMIUM_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(RootPremium);
