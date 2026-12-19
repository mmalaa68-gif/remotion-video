import React from "react";
import { Composition } from "remotion";
import { DynamicProject } from "./DynamicProject";
import { activeProject } from "./activeProject";

const totalFrames = activeProject.scenes.reduce((s, sc) => s + sc.durationFrames, 0);

export const DynamicRoot: React.FC = () => (
  <Composition
    id="DynamicProject"
    component={() => <DynamicProject project={activeProject} />}
    durationInFrames={totalFrames}
    fps={activeProject.fps}
    width={activeProject.width}
    height={activeProject.height}
  />
);
