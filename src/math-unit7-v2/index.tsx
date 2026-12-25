import React from "react";
import {Composition, registerRoot} from "remotion";
import {Video, total} from "./Video";

registerRoot(() => (
  <Composition id="MathUnit7V2" component={Video} durationInFrames={total} fps={30} width={1080} height={1920} />
));
