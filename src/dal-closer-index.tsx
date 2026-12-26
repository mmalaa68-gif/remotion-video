import React from "react";
import { Composition, registerRoot } from "remotion";
import { DalCloserFilm } from "./dal-closer/DalCloserFilm";

const DalCloserRoot: React.FC = () => (
  <Composition
    id="DalCloserFilm"
    component={DalCloserFilm}
    durationInFrames={3150}
    fps={30}
    width={1920}
    height={1080}
  />
);

registerRoot(DalCloserRoot);
