import React from "react";
import { Composition } from "remotion";
import { RaqamInkEditorial } from "./RaqamInkEditorial";

export const Root: React.FC = () => (
  <Composition
    id="RaqamInkEditorial"
    component={RaqamInkEditorial}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={990}
  />
);
