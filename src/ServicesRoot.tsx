import React from "react";
import { Composition } from "remotion";
import { ServicesReel } from "./ServicesReel";

export const ServicesRoot: React.FC = () => {
  return (
    <Composition
      id="RaqamServicesReel"
      component={ServicesReel}
      durationInFrames={1140}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
