import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { StudioDemoTest, STUDIO_DEMO_DURATION } from './StudioDemoTest';

const DemoRoot: React.FC = () => (
  <Composition
    id="StudioDemoTest"
    component={StudioDemoTest}
    durationInFrames={STUDIO_DEMO_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(DemoRoot);
