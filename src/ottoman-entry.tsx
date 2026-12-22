import React from "react";
import { Composition, registerRoot } from "remotion";
import {
  SevresVsLausanne,
  SEVRES_VS_LAUSANNE_DURATION,
} from "./SevresVsLausanne";

const OttomanRoot: React.FC = () => (
  <Composition
    id="SevresVsLausanne"
    component={SevresVsLausanne}
    durationInFrames={SEVRES_VS_LAUSANNE_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(OttomanRoot);
