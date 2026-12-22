import React from "react";
import { registerRoot, Composition } from "remotion";
import { DepthParallaxTest } from "./DepthParallaxTest";

const Root: React.FC = () => (
  <Composition
    id="DepthParallaxTest"
    component={DepthParallaxTest}
    durationInFrames={450}
    fps={30}
    width={480}
    height={854}
  />
);

registerRoot(Root);
