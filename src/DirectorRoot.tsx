import React from "react";
import { Composition } from "remotion";
import { DirectorReel } from "./DirectorReel";

export const DirectorRoot: React.FC = () => (
  <Composition
    id="RaqamDirectorReel"
    component={DirectorReel}
    durationInFrames={1020}
    fps={30}
    width={1080}
    height={1920}
  />
);
